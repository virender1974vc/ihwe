'use strict';

const {
    getAccessoryOrderAdminAlertTemplate,
    getApprovalAdminAlertTemplate,
    getBookingConfirmedAdminAlertTemplate,
    getPaymentFailedAdminAlertTemplate,
    getPaymentReceiptAdminAlertTemplate,
    getRejectionAdminAlertTemplate
} = require('../emailTemplates/exhibitorLifecycleAdminAlerts');
const { getEventBrandingSync } = require('../eventBranding');

const sendAdmin = async function ({ registration, subject, html, message }) {
    const to = process.env.EXHIBITOR_ADMIN_EMAIL || process.env.ADMIN_EMAIL;
    if (!to) {
        console.warn(`[${message}] Skipped: EXHIBITOR_ADMIN_EMAIL/ADMIN_EMAIL is not configured.`);
        return false;
    }
    return this.sendEmail({
        to,
        subject,
        html,
        profile: 'EXHIBITOR',
        logData: {
            name: registration.exhibitorName,
            phone: registration.contact1?.mobile,
            message
        }
    });
};

async function sendAccessoryOrderAdminAlert(registration, order) {
    const branding = getEventBrandingSync();
    return sendAdmin.call(this, {
        registration,
        subject: `NEW EXHIBITOR ACCESSORY ORDER | ${branding.shortTitle} | Order: ${order.orderNo || 'N/A'}`,
        html: getAccessoryOrderAdminAlertTemplate(registration, order),
        message: 'Exhibitor Accessory Order Admin Alert'
    });
}

async function sendPaymentReceiptAdminAlert(registration) {
    const branding = getEventBrandingSync();
    return sendAdmin.call(this, {
        registration,
        subject: `EXHIBITOR PAYMENT RECEIPT | ${branding.shortTitle} | Reg ID: ${registration.registrationId || 'N/A'}`,
        html: getPaymentReceiptAdminAlertTemplate(registration),
        message: 'Exhibitor Payment Receipt Admin Alert'
    });
}

async function sendRegistrationApprovedAdminAlert(registration) {
    const branding = getEventBrandingSync();
    return sendAdmin.call(this, {
        registration,
        subject: `EXHIBITOR REGISTRATION APPROVED | ${branding.shortTitle} | Reg ID: ${registration.registrationId || 'N/A'}`,
        html: getApprovalAdminAlertTemplate(registration),
        message: 'Exhibitor Registration Approved Admin Alert'
    });
}

async function sendBookingConfirmedAdminAlert(registration) {
    const branding = getEventBrandingSync();
    return sendAdmin.call(this, {
        registration,
        subject: `EXHIBITOR BOOKING CONFIRMED | ${branding.shortTitle} | Reg ID: ${registration.registrationId || 'N/A'}`,
        html: getBookingConfirmedAdminAlertTemplate(registration),
        message: 'Exhibitor Booking Confirmed Admin Alert'
    });
}

async function sendRejectionAdminAlert(registration) {
    const branding = getEventBrandingSync();
    return sendAdmin.call(this, {
        registration,
        subject: `EXHIBITOR REGISTRATION REJECTED | ${branding.shortTitle} | Reg ID: ${registration.registrationId || 'N/A'}`,
        html: getRejectionAdminAlertTemplate(registration),
        message: 'Exhibitor Rejection Admin Alert'
    });
}

async function sendPaymentFailedAdminAlert(registration) {
    const branding = getEventBrandingSync();
    return sendAdmin.call(this, {
        registration,
        subject: `EXHIBITOR PAYMENT FAILED | ${branding.shortTitle} | Reg ID: ${registration.registrationId || 'N/A'}`,
        html: getPaymentFailedAdminAlertTemplate(registration),
        message: 'Exhibitor Payment Failed Admin Alert'
    });
}

module.exports = {
    sendAccessoryOrderAdminAlert,
    sendBookingConfirmedAdminAlert,
    sendPaymentFailedAdminAlert,
    sendPaymentReceiptAdminAlert,
    sendRegistrationApprovedAdminAlert,
    sendRejectionAdminAlert
};
