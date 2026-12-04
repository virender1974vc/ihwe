const mongoose = require('mongoose');

const otpBlockLogSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        index: true
    },
    target: {
        type: String,
        required: true
    },
    targetType: {
        type: String,
        enum: ['phone', 'ip', 'email'],
        required: true
    },
    action: {
        type: String,
        enum: ['AUTO_BLOCKED', 'MANUAL_BLOCKED', 'UNBLOCKED'],
        required: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    reason: {
        type: String,
        default: ''
    },
    performedBy: {
        type: String,
        default: 'System'
    },
    blockedUntil: {
        type: Date,
        default: null
    }
}, { timestamps: true });

module.exports = mongoose.model('OtpBlockLog', otpBlockLogSchema);
