const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
    },
    password: {
        type: String,
        required: true
    },
    // Email verification status
    isEmailVerified: {
        type: Boolean,
        default: false
    },

    // Hashed email verification OTP
    emailVerificationOTP: {
        type: String,
        default: null
    },

    // OTP expiration time
    emailVerificationOTPExpiry: {
        type: Date,
        default: null
    },

    // Maximum incorrect attempts will be enforced in controller
    emailVerificationAttempts: {
        type: Number,
        default: 0
    },

    emailVerificationLastSentAt: {
        type: Date,
        default: null
    },

    // Password reset OTP (hashed)
    passwordResetOTP: {
        type: String,
        default: null
    },

    // Password reset OTP expiration
    passwordResetOTPExpiry: {
        type: Date,
        default: null
    },

    // Incorrect password reset OTP attempts
    passwordResetAttempts: {
        type: Number,
        default: 0
    },

    // Last password reset OTP sent time
    passwordResetLastSentAt: {
        type: Date,
        default: null
    },

    tokenVersion: {
        type: Number,
        default: 0
    },
})

module.exports = mongoose.model("userData", userSchema);