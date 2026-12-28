const OtpRateLimit = require('../models/OtpRateLimit');
const OtpBlockLog = require('../models/OtpBlockLog');
const settingsService = require('../services/settingsService');

const ONE_HOUR_MS = 60 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = Math.max(15, parseInt(process.env.OTP_COOLDOWN_SECONDS || '60', 10) || 60) * 1000;
const OTP_GLOBAL_PER_MIN = Math.max(5, parseInt(process.env.OTP_GLOBAL_PER_MINUTE || '30', 10) || 30);

const otpCooldownStore = new Map();
let globalOtpWindowStart = Date.now();
let globalOtpCount = 0;

const otpCooldownCleanup = setInterval(() => {
    const now = Date.now();
    for (const [k, expiresAt] of otpCooldownStore.entries()) {
        if (now >= expiresAt) otpCooldownStore.delete(k);
    }
}, 60 * 1000);
if (otpCooldownCleanup.unref) otpCooldownCleanup.unref();

function parseRateLimitKey(key) {
    const idx = String(key).indexOf(':');
    if (idx === -1) return { targetType: 'phone', target: String(key) };
    return {
        targetType: key.slice(0, idx),
        target: key.slice(idx + 1)
    };
}

function normalizeRateLimitTarget(target, targetType) {
    const raw = String(target || '').trim();
    if (!raw) return '';
    if (targetType === 'email') return raw.toLowerCase();
    if (targetType === 'ip') return raw.startsWith('::ffff:') ? raw.slice(7) : raw;
    let digits = raw.replace(/\D/g, '');
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
    if (digits.length === 10 && !digits.startsWith('0')) digits = '91' + digits;
    return digits;
}

/**
 * Extract and normalize the client IP address from the Express request.
 */
function getClientIp(req) {
    const forwarded = req.headers['x-forwarded-for'];
    let ip = '';
    if (typeof forwarded === 'string' && forwarded.length > 0) {
        ip = forwarded.split(',')[0].trim();
    } else if (Array.isArray(forwarded) && forwarded.length > 0) {
        ip = String(forwarded[0]).trim();
    } else {
        ip = req.headers['x-real-ip'] || req.ip || req.socket?.remoteAddress || '';
    }
    // Normalize IPv6-mapped IPv4 addresses (e.g. ::ffff:127.0.0.1 -> 127.0.0.1)
    if (ip.startsWith('::ffff:')) {
        ip = ip.slice(7);
    }
    return ip.trim();
}

/**
 * Normalize phone number or email identifier for consistent rate-limit keys.
 */
function extractOtpKeys(req) {
    const keys = [];
    const ip = getClientIp(req);
    if (ip) {
        keys.push(`ip:${ip}`);
    }

    const body = req.body || {};
    const rawPhone = body.phone || body.mobile || (body.type === 'phone' ? body.identifier : null);
    const rawEmail = body.email || (body.type === 'email' ? body.identifier : null);
    const rawCredentials = body.credentials;

    if (rawPhone && typeof rawPhone === 'string') {
        const normalizedPhone = normalizeRateLimitTarget(rawPhone, 'phone');
        if (normalizedPhone) {
            keys.push(`phone:${normalizedPhone}`);
        }
    }

    if (rawEmail && typeof rawEmail === 'string') {
        const normalizedEmail = normalizeRateLimitTarget(rawEmail, 'email');
        if (normalizedEmail) {
            keys.push(`email:${normalizedEmail}`);
        }
    }

    if (rawCredentials && typeof rawCredentials === 'string') {
        const cred = rawCredentials.trim();
        if (cred.includes('@')) {
            keys.push(`email:${normalizeRateLimitTarget(cred, 'email')}`);
        } else {
            const normalizedCred = normalizeRateLimitTarget(cred, 'phone');
            if (normalizedCred) {
                keys.push(`phone:${normalizedCred}`);
            }
        }
    }

    return [...new Set(keys)];
}

/**
 * General in-memory API rate limiter middleware.
 */
function createApiRateLimiter({
    windowMs = 60 * 1000,
    max = 200,
    message = 'Too many requests, please try again later.'
} = {}) {
    const store = new Map();

    // Periodically clean up expired entries to prevent memory growth
    const cleanupTimer = setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of store.entries()) {
            if (now >= entry.resetAt) {
                store.delete(key);
            }
        }
    }, Math.max(windowMs, 60 * 1000));
    if (cleanupTimer.unref) cleanupTimer.unref();

    return (req, res, next) => {
        const ip = getClientIp(req) || 'unknown';
        const now = Date.now();
        let entry = store.get(ip);

        if (!entry || now >= entry.resetAt) {
            entry = { count: 1, resetAt: now + windowMs };
            store.set(ip, entry);
        } else {
            entry.count += 1;
        }

        const remaining = Math.max(0, max - entry.count);
        res.setHeader('RateLimit-Limit', String(max));
        res.setHeader('RateLimit-Remaining', String(remaining));
        res.setHeader('RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)));

        if (entry.count > max) {
            const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
            res.setHeader('Retry-After', String(retryAfter));
            return res.status(429).json({
                success: false,
                message,
                retryAfterSeconds: retryAfter
            });
        }

        next();
    };
}

/**
 * OTP registration rate limiter middleware.
 * Blocks OTP sending for 1 hour after `otpMaxAttempts` (configured in Admin Settings, default 5)
 * attempts from the same IP, same phone/identifier, or both.
 */
async function otpRateLimiter(req, res, next) {
    try {
        // 0. Global burst protection against rotating-IP OTP pumping attacks
        const burstNow = Date.now();
        if (burstNow - globalOtpWindowStart >= 60 * 1000) {
            globalOtpWindowStart = burstNow;
            globalOtpCount = 1;
        } else {
            globalOtpCount += 1;
            if (globalOtpCount > OTP_GLOBAL_PER_MIN) {
                const retryAfter = Math.max(1, Math.ceil((globalOtpWindowStart + 60 * 1000 - burstNow) / 1000));
                res.setHeader('Retry-After', String(retryAfter));
                return res.status(429).json({
                    success: false,
                    message: 'OTP service is temporarily busy. Please try again in a moment.',
                    retryAfterSeconds: retryAfter
                });
            }
        }

        const keys = extractOtpKeys(req);
        if (keys.length === 0) {
            return next();
        }

        // 0b. Short per-phone / per-email resend cooldown (stops instant duplicate sends)
        const targetKeys = keys.filter(k => k.startsWith('phone:') || k.startsWith('email:'));
        for (const tk of targetKeys) {
            const until = otpCooldownStore.get(tk);
            if (until && until > burstNow) {
                const retryAfterSeconds = Math.ceil((until - burstNow) / 1000);
                res.setHeader('Retry-After', String(retryAfterSeconds));
                return res.status(429).json({
                    success: false,
                    message: `Please wait ${retryAfterSeconds} second(s) before requesting another OTP.`,
                    retryAfterSeconds
                });
            }
        }

        let maxAttempts = 5;
        try {
            const website = req.body?.website || req.query?.website || '9th IHWE';
            const settings = await settingsService.getSettings(website);
            if (settings && typeof settings.otpMaxAttempts === 'number' && settings.otpMaxAttempts >= 1) {
                maxAttempts = settings.otpMaxAttempts;
            }
        } catch (err) {
            console.error('Failed to load otpMaxAttempts from settings, using default 5:', err.message);
        }

        const now = new Date();
        const nowMs = now.getTime();
        const records = await OtpRateLimit.find({ key: { $in: keys } });
        const recordMap = new Map(records.map(r => [r.key, r]));

        // 1. Check if any key (IP or phone/email) is currently blocked or has reached the limit
        for (const key of keys) {
            const record = recordMap.get(key);
            if (!record) continue;

            if (record.blockedUntil && record.blockedUntil.getTime() > nowMs) {
                const retryAfterSeconds = Math.ceil((record.blockedUntil.getTime() - nowMs) / 1000);
                const minutesLeft = Math.ceil(retryAfterSeconds / 60);
                res.setHeader('Retry-After', String(retryAfterSeconds));
                return res.status(429).json({
                    success: false,
                    message: `Too many OTP requests. Please try again after ${minutesLeft} minute(s).`,
                    retryAfterSeconds
                });
            }

            const windowAge = nowMs - record.windowStart.getTime();
            if (windowAge < ONE_HOUR_MS && record.attempts >= maxAttempts) {
                const blockedUntil = new Date(nowMs + ONE_HOUR_MS);
                record.blockedUntil = blockedUntil;
                record.expiresAt = blockedUntil;
                await record.save();

                const { targetType, target } = parseRateLimitKey(key);
                await OtpBlockLog.create({
                    key,
                    target,
                    targetType,
                    action: 'AUTO_BLOCKED',
                    attempts: record.attempts,
                    reason: `Exceeded ${maxAttempts} OTP attempts within 1 hour`,
                    performedBy: 'System',
                    blockedUntil
                }).catch(err => console.error('Failed to log auto OTP block:', err.message));

                const retryAfterSeconds = Math.ceil(ONE_HOUR_MS / 1000);
                res.setHeader('Retry-After', String(retryAfterSeconds));
                return res.status(429).json({
                    success: false,
                    message: `Too many OTP requests (${maxAttempts} attempts reached). Blocked for 1 hour. Please try again later.`,
                    retryAfterSeconds
                });
            }
        }

        // 2. Record this attempt across all keys (IP and phone/email)
        const expiresAt = new Date(nowMs + ONE_HOUR_MS);
        await Promise.all(keys.map(async (key) => {
            const existing = recordMap.get(key);
            if (!existing || (nowMs - existing.windowStart.getTime()) >= ONE_HOUR_MS) {
                await OtpRateLimit.findOneAndUpdate(
                    { key },
                    {
                        $set: {
                            attempts: 1,
                            windowStart: now,
                            blockedUntil: null,
                            expiresAt
                        }
                    },
                    { upsert: true }
                );
            } else {
                await OtpRateLimit.findOneAndUpdate(
                    { key },
                    {
                        $inc: { attempts: 1 },
                        $set: { expiresAt }
                    }
                );
            }
        }));

        for (const tk of targetKeys) {
            otpCooldownStore.set(tk, nowMs + OTP_RESEND_COOLDOWN_MS);
        }

        next();
    } catch (error) {
        console.error('OTP rate limiter error:', error);
        next();
    }
}

const otpVerifyRateLimiter = createApiRateLimiter({
    windowMs: 5 * 60 * 1000,
    max: 15,
    message: 'Too many OTP verification attempts. Please try again in a few minutes.'
});

module.exports = {
    createApiRateLimiter,
    otpRateLimiter,
    otpVerifyRateLimiter,
    getClientIp,
    extractOtpKeys,
    parseRateLimitKey,
    normalizeRateLimitTarget
};
