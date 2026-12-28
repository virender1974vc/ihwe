const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const settingsController = require('../controllers/settingsController');
const cacheControl = require('../middleware/cacheControl');

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
    try {
        req.user = jwt.verify(token, require('../utils/jwtSecret').getJwtSecret());
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Token expired or invalid' });
    }
};

// Multer storage for logo
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../uploads/settings');
        if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        let prefix = 'asset';
        if (file.fieldname === 'logo') prefix = 'logo';
        else if (file.fieldname === 'emailLogo') prefix = 'email-logo';
        else if (file.fieldname === 'favicon') prefix = 'favicon';
        else if (file.fieldname === 'exhibitorBrochurePdf') prefix = 'brochure';
        else if (file.fieldname === 'domesticRegistrationFormPdf') prefix = 'domestic-form';
        else if (file.fieldname === 'internationalRegistrationFormPdf') prefix = 'international-form';
        else if (file.fieldname === 'sponsorshipDeckPdf') prefix = 'sponsorship-deck';
        else if (file.fieldname === 'authorizedSignature') prefix = 'signature';
        else if (file.fieldname === 'companyStamp') prefix = 'stamp';
        else if (file.fieldname === 'msmeLogo') prefix = 'msme';
        else if (file.fieldname === 'msmeLogoFile') prefix = 'msme-logo';
        else if (file.fieldname === 'downloadBrochurePdf') prefix = 'download-brochure';
        cb(null, `${prefix}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({ storage });

// @route   GET /api/settings
// @desc    Get system settings
router.get('/', cacheControl(120), (req, res) => settingsController.getSettings(req, res));

// @route   GET /api/settings/otp-blocks
// @desc    Get blocked OTP numbers/IPs and activity logs
router.get('/otp-blocks', verifyToken, (req, res) => settingsController.getOtpBlocks(req, res));

// @route   POST /api/settings/otp-blocks/block
// @desc    Manually block a phone number, IP, or email
router.post('/otp-blocks/block', verifyToken, (req, res) => settingsController.blockOtpTarget(req, res));

// @route   POST /api/settings/otp-blocks/unblock
// @desc    Unblock a phone number, IP, or email
router.post('/otp-blocks/unblock', verifyToken, (req, res) => settingsController.unblockOtpTarget(req, res));

// @route   PUT /api/settings
// @desc    Update system settings
router.put('/', verifyToken, upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'emailLogo', maxCount: 1 },
    { name: 'favicon', maxCount: 1 },
    { name: 'msmeLogo', maxCount: 1 },
    { name: 'msmeLogoFile', maxCount: 1 },
    { name: 'exhibitorBrochurePdf', maxCount: 1 },
    { name: 'domesticRegistrationFormPdf', maxCount: 1 },
    { name: 'internationalRegistrationFormPdf', maxCount: 1 },
    { name: 'sponsorshipDeckPdf', maxCount: 1 },
    { name: 'authorizedSignature', maxCount: 1 },
    { name: 'companyStamp', maxCount: 1 },
    { name: 'downloadBrochurePdf', maxCount: 1 }
]), (req, res) => settingsController.updateSettings(req, res));

module.exports = router;
