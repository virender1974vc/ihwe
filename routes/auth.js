const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../utils/verifyToken');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// @route   POST /api/register (Admin only)
router.post('/register', authMiddleware, adminMiddleware, (req, res) => authController.register(req, res));

// @route   POST /api/login
router.post('/login', (req, res) => authController.login(req, res));

// @route   POST /api/logout
router.post('/logout', (req, res) => authController.logout(req, res));

// @route   GET /api/verify-token
router.get('/verify-token', (req, res) => authController.verifyToken(req, res));

// @route   PUT /api/admin/change-password
router.put('/admin/change-password', verifyToken, (req, res) => authController.changePassword(req, res));
router.post('/admin/change-password-send-otp', verifyToken, (req, res) => authController.sendChangePasswordOtp(req, res));
router.put('/admin/change-password-verify-otp', verifyToken, (req, res) => authController.changePasswordWithOtp(req, res));

module.exports = router;