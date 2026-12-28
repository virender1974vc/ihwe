const mongoose = require('mongoose');

const otpRateLimitSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    windowStart: {
        type: Date,
        default: Date.now
    },
    blockedUntil: {
        type: Date,
        default: null
    },
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 60 * 60 * 1000),
        index: { expires: 0 }
    }
}, { timestamps: true });

module.exports = mongoose.model('OtpRateLimit', otpRateLimitSchema);
