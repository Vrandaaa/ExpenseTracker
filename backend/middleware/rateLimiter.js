const rateLimit = require("express-rate-limit");

const createLimiter = (limit, message) => {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit,
        message: {
            success: false,
            message
        },
        standardHeaders: true,
        legacyHeaders: false
    });
};

const signupLimiter = createLimiter(
    5,
    "Too many signup attempts. Please try again after 15 minutes."
);

const loginLimiter = createLimiter(
    10,
    "Too many login attempts. Please try again after 15 minutes."
);

const verifyEmailLimiter = createLimiter(
    5,
    "Too many verification attempts. Please try again after 15 minutes."
);

const resendOTPLimiter = createLimiter(
    3,
    "Too many OTP requests. Please try again after 15 minutes."
);

const forgotPasswordLimiter = createLimiter(
    3,
    "Too many password reset requests. Please try again after 15 minutes."
);

const resetPasswordLimiter = createLimiter(
    5,
    "Too many password reset attempts. Please try again after 15 minutes."
);

module.exports = {
    signupLimiter,
    loginLimiter,
    verifyEmailLimiter,
    resendOTPLimiter,
    forgotPasswordLimiter,
    resetPasswordLimiter,
};
