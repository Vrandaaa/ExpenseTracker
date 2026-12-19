const express = require("express");
const router = express.Router();

const {signUpHandler , loginHandler , logoutHandler , verifyEmailHandler , resendOTPHandler} = require("../controllers/Auth");
const{auth , getMe} = require("../middleware/authMiddleware");
const {signupLimiter , loginLimiter , verifyEmailLimiter, resendOTPLimiter} = require("../middleware/rateLimiter");

router.post("/signup" , signupLimiter , signUpHandler );
router.post("/verify-email", verifyEmailLimiter, verifyEmailHandler);
router.post("/resend-otp", resendOTPLimiter, resendOTPHandler);
router.post("/login" ,loginLimiter, loginHandler , );
router.post("/logout" , logoutHandler);
router.get("/me",auth , getMe);


module.exports = router;