const Otp = require('../models/Otp');
const emailService = require('../utils/emailService');
const whatsapp = require('../utils/whatsapp');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { getJwtSecret } = require('../utils/jwtSecret');
class OtpController {
    /**
     * Request OTP for email or phone
     */
    async requestOtp(req, res) {
        try {
            const { identifier, type, name, source } = req.body; // identifier: email address or phone number
            const context = source || 'BUYER';

            if (!identifier || !type || typeof identifier !== 'string' || typeof type !== 'string') {
                return res.status(400).json({ success: false, message: 'Valid identifier and type are required' });
            }
            const cleanIdentifier = identifier.trim();
            if (type !== 'email' && type !== 'phone') {
                return res.status(400).json({ success: false, message: 'Type must be email or phone' });
            }
            if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanIdentifier)) {
                return res.status(400).json({ success: false, message: 'Invalid email address' });
            }
            if (type === 'phone') {
                const digits = cleanIdentifier.replace(/\D/g, '');
                if (digits.length < 10 || digits.length > 15 || (!cleanIdentifier.startsWith('+') && digits.length === 10 && digits.startsWith('0')) || /^(\d)\1{7,}$/.test(digits)) {
                    return res.status(400).json({ success: false, message: 'Invalid phone number' });
                }
            }

            // Generate 6-digit OTP
            const otpCode = crypto.randomInt(100000, 1000000).toString();

            // Save to DB (expires in 5 mins per schema)
            await Otp.findOneAndUpdate(
                { identifier: cleanIdentifier, type },
                { otp: otpCode, createdAt: new Date() },
                { upsert: true, returnDocument: 'after' }
            );

            // Send via appropriate channel
            let sent = false;
            if (type === 'email') {
                sent = Boolean(await emailService.sendOtpEmail(cleanIdentifier, otpCode, name || 'User', context));
            } else {
                const waResult = await whatsapp.sendWhatsAppOTP(cleanIdentifier, otpCode, context, name || 'User');
                sent = Boolean(waResult && waResult.success);
            }

            if (!sent) {
                return res.status(502).json({ success: false, message: 'Failed to send OTP' });
            }

            res.json({ success: true, message: `OTP sent to ${cleanIdentifier}` });
        } catch (error) {
            console.error('Error requesting OTP:', error);
            res.status(500).json({ success: false, message: 'Failed to send OTP' });
        }
    }

    /**
     * Verify OTP
     */
    async verifyOtp(req, res) {
        try {
            const { identifier, otp, type } = req.body;

            if (!identifier || !otp || !type || typeof identifier !== 'string' || typeof type !== 'string' || (typeof otp !== 'string' && typeof otp !== 'number')) {
                return res.status(400).json({ success: false, message: 'Missing or invalid fields' });
            }

            const otpRecord = await Otp.findOne({ identifier: String(identifier), type: String(type), otp: String(otp) });

            if (!otpRecord) {
                return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
            }

            // OTP is valid, delete it
            await Otp.deleteOne({ _id: otpRecord._id });

            const verificationToken = jwt.sign(
                { purpose: 'official-contact-verification', identifier, type },
                getJwtSecret(),
                { expiresIn: '10m' }
            );

            res.json({ success: true, message: 'OTP verified successfully', verificationToken });
        } catch (error) {
            console.error('Error verifying OTP:', error);
            res.status(500).json({ success: false, message: 'Verification failed' });
        }
    }
}

module.exports = new OtpController();
