const OtpRateLimit = require('../models/OtpRateLimit');
const OtpBlockLog = require('../models/OtpBlockLog');
const settingsService = require('../services/settingsService');

const ONE_HOUR_MS = 60 * 60 * 1000;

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
    return raw.replace(/[\s\-()]/g, '');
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

    if (rawPhone) {
        const normalizedPhone = String(rawPhone).trim().replace(/[\s\-()]/g, '');
        if (normalizedPhone) {
            keys.push(`phone:${normalizedPhone}`);
        }
    }

    if (rawEmail) {
        const normalizedEmail = String(rawEmail).trim().toLowerCase();
        if (normalizedEmail) {
            keys.push(`email:${normalizedEmail}`);
        }
    }

    if (rawCredentials) {
        const cred = String(rawCredentials).trim();
        if (cred.includes('@')) {
            keys.push(`email:${cred.toLowerCase()}`);
        } else {
            const normalizedCred = cred.replace(/[\s\-()]/g, '');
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
        const keys = extractOtpKeys(req);
        if (keys.length === 0) {
            return next();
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

        next();
    } catch (error) {
        console.error('OTP rate limiter error:', error);
        next();
    }
}

module.exports = {
    createApiRateLimiter,
    otpRateLimiter,
    getClientIp,
    extractOtpKeys,
    parseRateLimitKey,
    normalizeRateLimitTarget
};
