const express = require("express");
const router = express.Router();

const {signUpHandler , loginHandler , logoutHandler} = require("../controllers/Auth");
const{auth , getMe} = require("../middleware/authMiddleware");
const authLimiter = require("../middleware/rateLimiter");

router.post("/signup" , authLimiter , signUpHandler );
router.post("/login" ,authLimiter, loginHandler , );
router.post("/logout" , logoutHandler);
router.get("/me",auth , getMe);


module.exports = router;