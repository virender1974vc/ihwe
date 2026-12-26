const Settings = require('../models/Settings');

/**
 * Service to handle Settings operations.
 */
class SettingsService {
    /**
     * Get settings, creates default if none exists.
     */
    async getSettings(website = '9th IHWE') {
        let settings = await Settings.findOne({ website });
        if (!settings) {
            settings = await new Settings({ website }).save();
        }
        return settings;
    }

    /**
     * Update settings.
     */
    async updateSettings(updateData, website = '9th IHWE') {
        let settings = await Settings.findOne({ website });
        if (!settings) settings = new Settings({ website });

        const { 
            logo, exhibitorBrochurePdf, emails, phones, addresses, mapIframe, 
            marqueeText, topbarDate, supportDeskText, 
            onlineAdvancePercentage, manualAdvancePercentage, 
            quickLinks, exhibitionLinks,
            companyName, companyAddress, companyGst, companyCin,
            contactPhone, contactEmail, contactWebsite,
            contactPerson, contactDesignation,
            fullPaymentDiscount, availableTdsRates,
            authorizedSignature, companyStamp
        } = updateData;

        if (logo) settings.logo = logo;
        if (updateData.emailLogo) settings.emailLogo = updateData.emailLogo;
        if (updateData.favicon) settings.favicon = updateData.favicon;
        if (exhibitorBrochurePdf) settings.exhibitorBrochurePdf = exhibitorBrochurePdf;
        if (updateData.domesticRegistrationFormPdf) settings.domesticRegistrationFormPdf = updateData.domesticRegistrationFormPdf;
        if (updateData.internationalRegistrationFormPdf) settings.internationalRegistrationFormPdf = updateData.internationalRegistrationFormPdf;
        if (updateData.sponsorshipDeckPdf) settings.sponsorshipDeckPdf = updateData.sponsorshipDeckPdf;
        if (emails) settings.emails = emails;
        if (phones) settings.phones = phones;
        if (addresses) settings.addresses = addresses;
        if (quickLinks) settings.quickLinks = quickLinks;
        if (exhibitionLinks) settings.exhibitionLinks = exhibitionLinks;
        if (mapIframe !== undefined) settings.mapIframe = mapIframe;
        if (marqueeText !== undefined) settings.marqueeText = marqueeText;
        if (topbarDate !== undefined) settings.topbarDate = topbarDate;
        if (supportDeskText !== undefined) settings.supportDeskText = supportDeskText;
        if (onlineAdvancePercentage !== undefined) settings.onlineAdvancePercentage = onlineAdvancePercentage;
        if (manualAdvancePercentage !== undefined) settings.manualAdvancePercentage = manualAdvancePercentage;
        
        // Financials
        if (companyName !== undefined) settings.companyName = companyName;
        if (companyAddress !== undefined) settings.companyAddress = companyAddress;
        if (companyGst !== undefined) settings.companyGst = companyGst;
        if (companyCin !== undefined) settings.companyCin = companyCin;
        if (contactPhone !== undefined) settings.contactPhone = contactPhone;
        if (contactEmail !== undefined) settings.contactEmail = contactEmail;
        if (contactWebsite !== undefined) settings.contactWebsite = contactWebsite;
        if (contactPerson !== undefined) settings.contactPerson = contactPerson;
        if (contactDesignation !== undefined) settings.contactDesignation = contactDesignation;
        if (fullPaymentDiscount !== undefined) settings.fullPaymentDiscount = fullPaymentDiscount;
        if (availableTdsRates !== undefined) settings.availableTdsRates = availableTdsRates;
        if (authorizedSignature) settings.authorizedSignature = authorizedSignature;
        if (companyStamp) settings.companyStamp = companyStamp;
        if (updateData.downloadBrochurePdf) settings.downloadBrochurePdf = updateData.downloadBrochurePdf;
        if (updateData.isMsmeLogoActive !== undefined) settings.isMsmeLogoActive = updateData.isMsmeLogoActive;
        if (updateData.msmeLogos !== undefined) settings.msmeLogos = updateData.msmeLogos;
        if (updateData.showBrochurePopUp !== undefined) settings.showBrochurePopUp = updateData.showBrochurePopUp;
        if (updateData.brochurePopUpDelay !== undefined) settings.brochurePopUpDelay = updateData.brochurePopUpDelay;
        if (updateData.showGovtPmsScheme !== undefined) settings.showGovtPmsScheme = updateData.showGovtPmsScheme;
        if (updateData.requireOtpForVisitorRegistration !== undefined) settings.requireOtpForVisitorRegistration = updateData.requireOtpForVisitorRegistration;
        if (updateData.otpMaxAttempts !== undefined) settings.otpMaxAttempts = updateData.otpMaxAttempts;

        return await settings.save();
    }
}

module.exports = new SettingsService();
