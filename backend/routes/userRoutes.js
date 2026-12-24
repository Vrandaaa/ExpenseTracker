const express = require("express");
const router = express.Router();

const {forgotPasswordHandler , resetPasswordHandler} = require ("../controllers/passwordReset")
const {signUpHandler , loginHandler , logoutHandler , verifyEmailHandler , resendOTPHandler } = require("../controllers/Auth");
const{auth , getMe} = require("../middleware/authMiddleware");
const {signupLimiter , loginLimiter , verifyEmailLimiter, resendOTPLimiter , forgotPasswordLimiter, resetPasswordLimiter} = require("../middleware/rateLimiter");

router.post("/signup" , signupLimiter , signUpHandler );
router.post("/verify-email", verifyEmailLimiter, verifyEmailHandler);
router.post("/resend-otp", resendOTPLimiter, resendOTPHandler);
router.post("/login" ,loginLimiter, loginHandler , );
router.post("/logout" , logoutHandler);
router.get("/me",auth , getMe);
router.post("/forgot-password" , forgotPasswordLimiter, forgotPasswordHandler);
router.post("/reset-password" , resetPasswordLimiter, resetPasswordHandler);


module.exports = router;