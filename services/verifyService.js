const crypto = require('crypto');
const Otp = require('../models/Otp');
const emailService = require('../utils/emailService');
const { sendWhatsAppOTP } = require('../utils/whatsapp');
const { getEventBranding } = require('../utils/eventBranding');

/**
 * Service to handle Verification (OTP) operations.
 */
class VerifyService {
    /**
     * Helper to generate cryptographically secure 6-digit OTP.
     */
    generateOTP() {
        return crypto.randomInt(100000, 1000000).toString();
    }

    /**
     * Validate and normalize phone number for OTP dispatch.
     */
    validatePhone(phone) {
        if (typeof phone !== 'string') return { valid: false, message: 'Invalid phone number' };
        const trimmed = phone.trim();
        const digits = trimmed.replace(/\D/g, '');
        if (!digits || digits.length < 10 || digits.length > 15) {
            return { valid: false, message: 'Please enter a valid phone number' };
        }
        // Reject malformed bare 10-digit numbers starting with 0 (e.g. 0811460109)
        if (!trimmed.startsWith('+') && digits.length === 10 && digits.startsWith('0')) {
            return { valid: false, message: 'Please include a valid country code for international numbers' };
        }
        // Reject obvious repeated-digit junk (e.g. 0000000000, 9999999999)
        if (/^(\d)\1{7,}$/.test(digits)) {
            return { valid: false, message: 'Please enter a valid phone number' };
        }
        return { valid: true, trimmed };
    }

    /**
     * Send OTP to email.
     */
    async sendEmailOtp(email, context = 'SPEAKER', name = null, eventName = null) {
        const otp = this.generateOTP();
        const branding = await getEventBranding();
        const resolvedEventName = eventName || branding.shortTitle;

        await Otp.findOneAndUpdate(
            { identifier: email, type: 'email' },
            { otp, createdAt: new Date() },
            { upsert: true, returnDocument: 'after' }
        );

        const isBOE = resolvedEventName && resolvedEventName.includes('BOE');
        const expoTitle = isBOE ? 'Bharat Organic Expo' : `${branding.edition} International Health & Wellness Expo`;
        const expoSubtitle = isBOE ? `Organic Expo | BOE ${branding.year}` : `Global Health Connect | ${branding.shortTitle}`;
        const teamName = isBOE ? 'Team BOE' : 'Team IHWE';
        const teamSubTitle = isBOE ? 'Bharat Organic Expo' : 'International Health & Wellness Expo';
        const teamSubSubTitle = isBOE ? '' : 'Global Health Connect';
        const shortName = isBOE ? 'BOE' : 'IHWE';
        const fullEventName = isBOE ? 'Bharat Organic Expo (BOE)' : 'International Health & Wellness Expo (IHWE)';

        // Determine context-specific text
        let contextTitle = 'Registration';
        let contextDescription = 'registering';
        let dashboardText = `${shortName} Portal`;
        let contextGreeting = 'User';

        if (context === 'BUYER' || context.includes('buyer')) {
            contextTitle = 'Buyer Registration';
            contextDescription = 'registering as a Buyer';
            dashboardText = `${shortName} Buyer Dashboard`;
            contextGreeting = 'Buyer';
        } else if (context === 'EXHIBITOR' || context.includes('exhibitor')) {
            contextTitle = 'Exhibitor Registration';
            contextDescription = 'registering as an Exhibitor';
            dashboardText = `${shortName} Exhibitor Dashboard`;
            contextGreeting = 'Exhibitor';
        } else if (context === 'VISITOR' || context.includes('visitor')) {
            contextTitle = 'Visitor Registration';
            contextDescription = 'registering as a Visitor';
            dashboardText = `${shortName} Visitor Portal`;
            contextGreeting = 'Visitor';
        } else if (context === 'CONTACT' || context.includes('contact')) {
            contextTitle = 'Contact Enquiry';
            contextDescription = 'submitting an enquiry';
            dashboardText = `${shortName} Contact Desk`;
            contextGreeting = 'Visitor';
        } else if (context === 'SPEAKER' || context.includes('speaker')) {
            contextTitle = 'Speaker Registration';
            contextDescription = 'registering as a Speaker';
            dashboardText = `${shortName} Speaker Portal`;
            contextGreeting = 'Speaker';
        }

        const subject = `${shortName} ${contextTitle} - Email Verification OTP`;

        const html = `
            <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
            <html xmlns="http://www.w3.org/1999/xhtml">
            <head>
                <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                <title>IHWE Notification</title>
                <style>
                    body { margin: 0; padding: 0; min-width: 100%; background-color: #ffffff; }
                    table { border-collapse: collapse; }
                    .content-td { padding: 30px 20px; background-color: #ffffff; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; line-height: 1.7; color: #333333; font-size: 16px; }
                    .btn { display: inline-block; padding: 12px 24px; background-color: #23471d; color: #ffffff !important; text-decoration: none; border-radius: 4px; font-weight: 600; margin-top: 15px; }
                    .qr-section { text-align: center; margin: 25px 0; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; }
                    @media only screen and (max-width: 600px) {
                        .container { width: 100% !important; }
                        .content-td { padding: 20px 15px !important; }
                    }
                </style>
            </head>
            <body style="margin: 0; padding: 0; background-color: #f4f4f4;">
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #f4f4f4;">
                    <tr>
                        <td align="center" style="padding: 20px 0;">
                            <table border="0" cellpadding="0" cellspacing="0" width="800" class="container" style="background-color: #ffffff; border: 1px solid #eeeeee; width: 100%; max-width: 800px;">
                                <tr>
                                    <td align="center" bgcolor="#23471d" style="background-color: #23471d; padding: 15px 10px;">
                                        <!--[if gte mso 9]>
                                        <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:800px;height:60px;">
                                        <v:fill type="solid" color="#23471d" />
                                        <v:textbox inset="0,0,0,0">
                                        <![endif]-->
                                        <div>
                                            <h1 style="margin:0; padding:0; font-size: 18px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #ffffff; font-weight: 600; text-align: center; line-height: 1.1;">${expoTitle}</h1>
                                            <p style="margin:3px 0 0; padding:0; font-size: 12px; color: #ffffff; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; text-align: center; line-height: 1.1; opacity: 0.9;">${expoSubtitle}</p>
                                        </div>
                                        <!--[if gte mso 9]>
                                        </v:textbox>
                                        </v:rect>
                                        <![endif]-->
                                    </td>
                                </tr>
                                <tr>
                                    <td class="content-td">
                                        <div style="text-align: left; max-width: 600px; margin: 0 auto; color: #333;">
                                            <p style="margin-bottom: 8px; font-size: 15px; line-height: 1.6; font-weight: 600;">Namo Gange Namaskar!</p>
                                            <p style="margin-bottom: 20px; font-size: 15px; line-height: 1.6;">Dear ${contextGreeting},</p>
                                            
                                            <p style="margin-bottom: 20px; font-size: 14px; line-height: 1.6;">
                                                Thank you for ${contextDescription} for the <strong>${fullEventName}</strong>.
                                            </p>
                                            
                                            <p style="margin-bottom: 25px; font-size: 14px; line-height: 1.6;">
                                                To proceed with your ${contextTitle} and activate your access to the <strong>${dashboardText}</strong>, please verify your email using the One-Time Password (OTP) below:
                                            </p>
                                            
                                            <div style="text-align: center; margin: 30px 0;">
                                                <div style="font-size: 42px; font-weight: 800; color: #d26019; letter-spacing: 10px; font-family: 'Courier New', monospace; line-height: 1.2;">${otp}</div>
                                            </div>
                                            
                                            <p style="margin-bottom: 20px; font-size: 14px; line-height: 1.6;">
                                                <strong>This OTP is valid for 10 minutes only</strong> and can be used once.
                                            </p>
                                            
                                            <p style="margin-bottom: 25px; font-size: 14px; line-height: 1.6;">
                                                For your security, please do not share this code with anyone. <strong>${shortName} or its representatives will never ask for your OTP.</strong>
                                            </p>
                                            
                                            <p style="margin-bottom: 25px; font-size: 14px; line-height: 1.6;">
                                                Once verified, our team will review your profile and connect with you shortly for further coordination.
                                            </p>
                                            
                                            <p style="margin-bottom: 35px; font-size: 13px; color: #6b7280; font-style: italic; line-height: 1.6;">
                                                If you did not initiate this request, please ignore this email.
                                            </p>
                                            
                                            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                                                <p style="margin: 0 0 5px 0; font-size: 14px; color: #333;">Warm Regards,</p>
                                                <p style="margin: 5px 0; font-size: 15px; color: #23471d; font-weight: 700;">${teamName}</p>
                                                <p style="margin: 5px 0; font-size: 13px; color: #6b7280;">${teamSubTitle}</p>
                                                <p style="margin: 5px 0 0 0; font-size: 12px; color: #9ca3af; font-style: italic;">${teamSubSubTitle}</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center" style="background: #f9fafb; padding: 20px; border-top: 1px solid #e5e7eb;">
                                        <p style="margin:0; font-size: 13px; color: #6b7280; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.4;">&copy; ${branding.year} ${shortName}. All Rights Reserved.</p>
                                        <p style="margin:3px 0 0; font-size: 12px; color: #9ca3af; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.4;">Powered by Namo Gange Wellness Pvt. Ltd.</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `;

        const logData = { message: `OTP for ${contextTitle}` };
        const sent = await emailService.sendEmail({ to: email, subject, html, profile: context, logData });
        return { success: sent };
    }

    /**
     * Verify OTP for email.
     */
    async verifyEmailOtp(email, otp) {
        if (typeof email !== 'string' || (typeof otp !== 'string' && typeof otp !== 'number')) {
            return false;
        }
        const record = await Otp.findOne({ identifier: email.trim(), otp: String(otp).trim(), type: 'email' });
        if (record) {
            await record.deleteOne();
            return true;
        }
        return false;
    }

    /**
     * Send OTP to phone via WhatsApp.
     */
    async sendPhoneOtp(phone, context = 'CONTACT', name = null, eventName = null) {
        const check = this.validatePhone(phone);
        if (!check.valid) {
            return { success: false, statusCode: 400, error: check.message };
        }
        const cleanPhone = check.trimmed;
        const otp = this.generateOTP();
        const branding = await getEventBranding();
        const resolvedEventName = eventName || branding.shortTitle;

        await Otp.findOneAndUpdate(
            { identifier: cleanPhone, type: 'phone' },
            { otp, createdAt: new Date() },
            { upsert: true, returnDocument: 'after' }
        );

        const result = await sendWhatsAppOTP(cleanPhone, otp, context, name, resolvedEventName);
        if (!result || !result.success) {
            console.error(`[OTP] Failed to send WhatsApp OTP to ${cleanPhone}: ${result?.error || 'unknown error'}`);
            return { success: false, error: 'Failed to send WhatsApp OTP' };
        }
        return result;
    }

    /**
     * Verify OTP for phone.
     */
    async verifyPhoneOtp(phone, otp) {
        if (typeof phone !== 'string' || (typeof otp !== 'string' && typeof otp !== 'number')) {
            return false;
        }
        const record = await Otp.findOne({ identifier: phone.trim(), otp: String(otp).trim(), type: 'phone' });
        if (record) {
            await record.deleteOne();
            return true;
        }
        return false;
    }
}

module.exports = new VerifyService();
