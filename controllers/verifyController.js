const verifyService = require('../services/verifyService');

/**
 * Controller to handle Verification requests.
 */
class VerifyController {
    /**
     * Send OTP to email.
     */
    async sendEmailOtp(req, res) {
        try {
            const { email, profile, name, eventName } = req.body;
            if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                return res.status(400).json({ success: false, message: 'Valid email is required' });
            }

            const result = await verifyService.sendEmailOtp(email.trim(), profile, name, eventName);

            if (result.success) {
                res.json({ success: true, message: 'OTP sent to email' });
            } else {
                res.status(500).json({ success: false, message: 'Failed to send email' });
            }
        } catch (err) {
            console.error('Send Email OTP Error:', err.message);
            res.status(500).json({ success: false, message: 'Server Error' });
        }
    }

    /**
     * Verify OTP for email.
     */
    async verifyEmailOtp(req, res) {
        try {
            const { email, otp } = req.body;
            const success = await verifyService.verifyEmailOtp(email, otp);

            if (success) {
                res.json({ success: true, message: 'Email verified successfully' });
            } else {
                res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
            }
        } catch (err) {
            console.error('Verify Email OTP Error:', err);
            res.status(500).json({ success: false, message: 'Server Error' });
        }
    }

    /**
     * Send OTP to phone via WhatsApp.
     */
    async sendPhoneOtp(req, res) {
        try {
            const { phone, profile, name, eventName } = req.body;
            if (!phone || typeof phone !== 'string') {
                return res.status(400).json({ success: false, message: 'Valid phone number is required' });
            }

            const result = await verifyService.sendPhoneOtp(phone, profile, name, eventName);

            if (result.success) {
                res.json({ success: true, message: 'OTP sent to WhatsApp' });
            } else {
                const status = result.statusCode === 400 ? 400 : 502;
                res.status(status).json({
                    success: false,
                    message: status === 400 ? (result.error || 'Invalid phone number') : 'Failed to send WhatsApp message'
                });
            }
        } catch (err) {
            console.error('Send Phone OTP Error:', err.message);
            res.status(500).json({
                success: false,
                message: 'Server Error: Failed to process WhatsApp request'
            });
        }
    }

    /**
     * Verify OTP for phone.
     */
    async verifyPhoneOtp(req, res) {
        try {
            const { phone, otp } = req.body;
            const success = await verifyService.verifyPhoneOtp(phone, otp);

            if (success) {
                res.json({ success: true, message: 'Phone verified successfully' });
            } else {
                res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
            }
        } catch (err) {
            console.error('Verify Phone OTP Error:', err);
            res.status(500).json({ success: false, message: 'Server Error' });
        }
    }
}

module.exports = new VerifyController();
