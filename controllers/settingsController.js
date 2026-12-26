const settingsService = require('../services/settingsService');
const OtpRateLimit = require('../models/OtpRateLimit');
const OtpBlockLog = require('../models/OtpBlockLog');
const { parseRateLimitKey, normalizeRateLimitTarget } = require('../middleware/rateLimiter');

/**
 * Controller to handle Settings requests.
 */
class SettingsController {
    /**
     * Get system settings.
     */
    async getSettings(req, res) {
        try {
            const website = req.query.website || '9th IHWE';
            const data = await settingsService.getSettings(website);
            res.json({ success: true, data });
        } catch (error) {
            console.error('Fetch settings error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    /**
     * Update system settings.
     */
    async updateSettings(req, res) {
        try {
            const { 
                website,
                emails, phones, addresses, mapIframe, marqueeText, topbarDate, 
                supportDeskText, onlineAdvancePercentage, manualAdvancePercentage, 
                quickLinks, exhibitionLinks,
                companyName, companyAddress, companyGst, companyCin, 
                contactPhone, contactEmail, contactWebsite,
                contactPerson, contactDesignation,
                fullPaymentDiscount, availableTdsRates, msmeLogoTitle,
                msmeLogos, showBrochurePopUp, brochurePopUpDelay, showGovtPmsScheme
            } = req.body;
            
            const updateData = {
                emails: emails ? JSON.parse(emails) : undefined,
                phones: phones ? JSON.parse(phones) : undefined,
                addresses: addresses ? JSON.parse(addresses) : undefined,
                quickLinks: quickLinks ? JSON.parse(quickLinks) : undefined,
                exhibitionLinks: exhibitionLinks ? JSON.parse(exhibitionLinks) : undefined,
                availableTdsRates: availableTdsRates ? (typeof availableTdsRates === 'string' ? JSON.parse(availableTdsRates) : availableTdsRates) : undefined,
                msmeLogos: msmeLogos ? JSON.parse(msmeLogos) : undefined,
                isMsmeLogoActive: req.body.isMsmeLogoActive === 'true' || req.body.isMsmeLogoActive === true,
                mapIframe,
                marqueeText,
                topbarDate,
                supportDeskText,
                companyName,
                companyAddress,
                companyGst,
                companyCin,
                contactPhone,
                contactEmail,
                contactWebsite,
                contactPerson,
                contactDesignation,
                onlineAdvancePercentage: onlineAdvancePercentage ? Number(onlineAdvancePercentage) : undefined,
                manualAdvancePercentage: manualAdvancePercentage ? Number(manualAdvancePercentage) : undefined,
                fullPaymentDiscount: fullPaymentDiscount ? Number(fullPaymentDiscount) : undefined,
                msmeLogoTitle: msmeLogoTitle || undefined,
                showBrochurePopUp: showBrochurePopUp === 'true' || showBrochurePopUp === true,
                brochurePopUpDelay: brochurePopUpDelay ? Number(brochurePopUpDelay) : undefined,
                showGovtPmsScheme: showGovtPmsScheme === 'true' || showGovtPmsScheme === true,
                requireOtpForVisitorRegistration: req.body.requireOtpForVisitorRegistration !== undefined ? (req.body.requireOtpForVisitorRegistration === 'true' || req.body.requireOtpForVisitorRegistration === true) : true,
                otpMaxAttempts: req.body.otpMaxAttempts !== undefined && req.body.otpMaxAttempts !== ''
                    ? Math.max(1, parseInt(req.body.otpMaxAttempts, 10) || 5)
                    : undefined
            };

            // Handle file uploads
            if (req.files) {
                if (req.files.logo) {
                    updateData.logo = `/uploads/settings/${req.files.logo[0].filename}`;
                }
                if (req.files.emailLogo) {
                    updateData.emailLogo = `/uploads/settings/${req.files.emailLogo[0].filename}`;
                }
                if (req.files.favicon) {
                    updateData.favicon = `/uploads/settings/${req.files.favicon[0].filename}`;
                }
                if (req.files.exhibitorBrochurePdf) {
                    updateData.exhibitorBrochurePdf = `/uploads/settings/${req.files.exhibitorBrochurePdf[0].filename}`;
                }
                if (req.files.domesticRegistrationFormPdf) {
                    updateData.domesticRegistrationFormPdf = `/uploads/settings/${req.files.domesticRegistrationFormPdf[0].filename}`;
                }
                if (req.files.internationalRegistrationFormPdf) {
                    updateData.internationalRegistrationFormPdf = `/uploads/settings/${req.files.internationalRegistrationFormPdf[0].filename}`;
                }
                if (req.files.sponsorshipDeckPdf) {
                    updateData.sponsorshipDeckPdf = `/uploads/settings/${req.files.sponsorshipDeckPdf[0].filename}`;
                }
                if (req.files.authorizedSignature) {
                    updateData.authorizedSignature = `/uploads/settings/${req.files.authorizedSignature[0].filename}`;
                }
                if (req.files.companyStamp) {
                    updateData.companyStamp = `/uploads/settings/${req.files.companyStamp[0].filename}`;
                }
                if (req.files.downloadBrochurePdf) {
                    updateData.downloadBrochurePdf = `/uploads/settings/${req.files.downloadBrochurePdf[0].filename}`;
                }
                // Handle single MSME logo file upload
                if (req.files.msmeLogoFile && req.files.msmeLogoFile.length > 0) {
                    // Return the uploaded file path in a special field
                    updateData.uploadedMsmeLogoPath = `/uploads/settings/${req.files.msmeLogoFile[0].filename}`;
                }
            }

            const data = await settingsService.updateSettings(updateData, website || '9th IHWE');
            
            // If a file was uploaded, return the path in response
            const response = { success: true, data, message: 'Settings updated successfully' };
            if (updateData.uploadedMsmeLogoPath) {
                response.uploadedMsmeLogoPath = updateData.uploadedMsmeLogoPath;
            }
            
            res.json(response);
        } catch (error) {
            console.error('Update settings error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    /**
     * Get currently blocked OTP targets (IP / phone / email) and block/unblock activity logs.
     */
    async getOtpBlocks(req, res) {
        try {
            const now = new Date();
            const activeBlocks = await OtpRateLimit.find({
                blockedUntil: { $gt: now }
            }).sort({ blockedUntil: -1 }).lean();

            const blockedList = activeBlocks.map((doc) => {
                const { targetType, target } = parseRateLimitKey(doc.key);
                return {
                    _id: doc._id,
                    key: doc.key,
                    targetType,
                    target,
                    attempts: doc.attempts || 0,
                    blockedUntil: doc.blockedUntil,
                    windowStart: doc.windowStart
                };
            });

            const activityLogs = await OtpBlockLog.find()
                .sort({ createdAt: -1 })
                .limit(100)
                .lean();

            res.json({
                success: true,
                data: { blockedList, activityLogs }
            });
        } catch (error) {
            console.error('Fetch OTP blocks error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    /**
     * Manually block a mobile number, IP address, or email from sending OTPs.
     */
    async blockOtpTarget(req, res) {
        try {
            const { target, targetType = 'phone', durationHours = 1, reason = '' } = req.body;
            if (!['phone', 'ip', 'email'].includes(targetType)) {
                return res.status(400).json({ success: false, message: 'Invalid target type' });
            }

            const normalized = normalizeRateLimitTarget(target, targetType);
            if (!normalized) {
                return res.status(400).json({ success: false, message: 'Target number or IP is required' });
            }

            const hours = Math.max(1, Number(durationHours) || 1);
            const now = new Date();
            const blockedUntil = new Date(now.getTime() + hours * 60 * 60 * 1000);
            const key = `${targetType}:${normalized}`;

            await OtpRateLimit.findOneAndUpdate(
                { key },
                {
                    $set: {
                        blockedUntil,
                        expiresAt: blockedUntil,
                        windowStart: now
                    }
                },
                { upsert: true, new: true }
            );

            const performedBy = req.user?.name || req.user?.email || req.user?.username || 'Admin';
            await OtpBlockLog.create({
                key,
                target: normalized,
                targetType,
                action: 'MANUAL_BLOCKED',
                attempts: 0,
                reason: reason.trim() || `Manually blocked for ${hours} hour(s)`,
                performedBy,
                blockedUntil
            });

            res.json({ success: true, message: `${normalized} has been blocked` });
        } catch (error) {
            console.error('Manual OTP block error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    /**
     * Unblock a blocked mobile number, IP address, or email.
     */
    async unblockOtpTarget(req, res) {
        try {
            let { key, target, targetType = 'phone', reason = '' } = req.body;
            if (!key && target) {
                const normalized = normalizeRateLimitTarget(target, targetType);
                if (normalized) key = `${targetType}:${normalized}`;
            }

            if (!key) {
                return res.status(400).json({ success: false, message: 'Key or target is required' });
            }

            await OtpRateLimit.deleteOne({ key });

            const parsed = parseRateLimitKey(key);
            const performedBy = req.user?.name || req.user?.email || req.user?.username || 'Admin';
            await OtpBlockLog.create({
                key,
                target: parsed.target,
                targetType: parsed.targetType,
                action: 'UNBLOCKED',
                attempts: 0,
                reason: reason.trim() || 'Manually unblocked by admin',
                performedBy,
                blockedUntil: null
            });

            res.json({ success: true, message: `${parsed.target} has been unblocked` });
        } catch (error) {
            console.error('Unblock OTP target error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }
}

module.exports = new SettingsController();
