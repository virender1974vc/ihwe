const express = require("express");
const { sendVisitorOtp, verifyVisitorOtp } = require("../../controllers/visitor/visitorAuthController");
const { otpRateLimiter } = require("../../middleware/rateLimiter");

const router = express.Router();

router.post("/send-otp", otpRateLimiter, sendVisitorOtp);
router.post("/verify-otp", verifyVisitorOtp);

module.exports = router;
