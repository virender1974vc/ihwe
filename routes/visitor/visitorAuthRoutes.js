const express = require("express");
const { sendVisitorOtp, verifyVisitorOtp } = require("../../controllers/visitor/visitorAuthController");
const { otpRateLimiter, otpVerifyRateLimiter } = require("../../middleware/rateLimiter");

const router = express.Router();

router.post("/send-otp", otpRateLimiter, sendVisitorOtp);
router.post("/verify-otp", otpVerifyRateLimiter, verifyVisitorOtp);

module.exports = router;
