const UserData = require("../models/UserData");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const generateOTP = require("../utils/generateOTP");
const sendEmail = require("../utils/sendEmail");
const { validateSignup, validateLogin } = require("../utils/validateAuth");
const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/"
};

const signUpHandler = async (req, res) => {
    try {
        const errorMessage = validateSignup(req.body || {});

        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage,
            });
        }
        const { password, name } = req.body || {};
        const email = req.body.email.trim().toLowerCase();

        const userExists = await UserData.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: "User already exists."
            })
        }
        let hashedPassword;
        try {
            hashedPassword = await bcrypt.hash(password, 10);
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Something went wrong during signup.",
            })
        }

        // const user = await UserData.create({
        //     name: name, email: email, password: hashedPassword
        // })
        // return res.status(201).json({
        //     success: true,
        //     message: "Account created successfully."
        // })

        //if secret not find stop and throw error
        if (!process.env.OTP_SECRET) {
            throw new Error("OTP_SECRET is not configured.");
        }

        // Generate a 6-digit OTP
        const otp = generateOTP();

        // Protect the OTP using HMAC-SHA256
        const hashedOTP = crypto
            .createHmac("sha256", process.env.OTP_SECRET)
            .update(otp)
            .digest("hex");

        // OTP expires after 10 minutes
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        // Create an unverified user
        const user = await UserData.create({
            name,
            email,
            password: hashedPassword,
            isEmailVerified: false,
            emailVerificationOTP: hashedOTP,
            emailVerificationOTPExpiry: otpExpiry,
            emailVerificationAttempts: 0,
            emailVerificationLastSentAt: new Date()
        });


        // Send OTP to user's email
        try {
            await sendEmail(
                email,
                "Verify your Expense Tracker account",
                `
                    <div style="font-family: Arial, sans-serif;">
                        <h2>Welcome to Expense Tracker!</h2>
                        <p>Your email verification code is:</p>
                        <h1 style="letter-spacing: 6px;">${otp}</h1>
                        <p>This code expires in 10 minutes.</p>
                        <p>If you did not create this account, please ignore this email.</p>
                    </div>
                `
            );

            return res.status(201).json({
                success: true,
                emailSent: true,
                message: "Account created. Please check your email for the verification code."
            });

        } catch (emailError) {
            console.error("Signup email delivery failed:", emailError);

            return res.status(201).json({
                success: true,
                emailSent: false,
                message: "Your account was created, but the verification email could not be sent. Please try resending the code."
            });
        }

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "User already exists."
            });
        }
        console.error("Signup error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong during signup."
        });
    }

}


const verifyEmailHandler = async (req, res) => {
    try {
        const { email, otp } = req.body || {};

        // Validate input
        if (
            typeof email !== "string" ||
            typeof otp !== "string" ||
            !email.trim() ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email and 6-digit verification code."
            });
        }

        // Check OTP secret
        if (!process.env.OTP_SECRET) {
            throw new Error("OTP_SECRET is not configured.");
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await UserData.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found."
            });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified."
            });
        }

        if (
            !user.emailVerificationOTP ||
            !user.emailVerificationOTPExpiry
        ) {
            return res.status(400).json({
                success: false,
                message: "No active verification code. Please request a new one."
            });
        }

        // Check OTP expiry
        if (user.emailVerificationOTPExpiry < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Verification code has expired. Please request a new one."
            });
        }

        // Limit incorrect attempts
        if (user.emailVerificationAttempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Please request a new code."
            });
        }

        // Generate HMAC hash of entered OTP
        const hashedOTP = crypto
            .createHmac("sha256", process.env.OTP_SECRET)
            .update(otp)
            .digest("hex");

        // Validate stored hash before timing-safe comparison
        if (!/^[a-f0-9]{64}$/i.test(user.emailVerificationOTP)) {
            throw new Error("Stored verification code hash is invalid.");
        }

        const enteredHashBuffer = Buffer.from(hashedOTP, "hex");
        const storedHashBuffer = Buffer.from(
            user.emailVerificationOTP,
            "hex"
        );

        const isMatch = crypto.timingSafeEqual(
            enteredHashBuffer,
            storedHashBuffer
        );

        if (!isMatch) {
            user.emailVerificationAttempts += 1;
            await user.save();

            return res.status(400).json({
                success: false,
                message: "Invalid verification code."
            });
        }

        // Mark email as verified
        user.isEmailVerified = true;
        user.emailVerificationOTP = null;
        user.emailVerificationOTPExpiry = null;
        user.emailVerificationAttempts = 0;
        user.emailVerificationLastSentAt = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully! You can now log in."
        });

    } catch (error) {
        console.error("Email verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong during email verification."
        });
    }
};



const resendOTPHandler = async (req, res) => {
    try {
        const { email } = req.body || {};

        // Validate email
        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Valid email is required."
            });
        }

        // Check OTP secret configuration
        if (!process.env.OTP_SECRET) {
            throw new Error("OTP_SECRET is not configured.");
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await UserData.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found."
            });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified."
            });
        }

        // Enforce 60-second resend cooldown
        const cooldown = 60 * 1000;

        if (user.emailVerificationLastSentAt) {
            const elapsed = Date.now() -
                new Date(user.emailVerificationLastSentAt).getTime();

            if (elapsed < cooldown) {
                const remainingSeconds = Math.ceil(
                    (cooldown - elapsed) / 1000
                );

                return res.status(429).json({
                    success: false,
                    message: `Please wait ${remainingSeconds} seconds before requesting another code.`
                });
            }
        }

        // Generate a new six-digit OTP
        const otp = generateOTP();

        // Hash OTP using HMAC-SHA256
        const hashedOTP = crypto
            .createHmac("sha256", process.env.OTP_SECRET)
            .update(otp)
            .digest("hex");

        // Preserve previous OTP data
        const previousOTP = {
            otp: user.emailVerificationOTP,
            expiry: user.emailVerificationOTPExpiry,
            attempts: user.emailVerificationAttempts,
            lastSentAt: user.emailVerificationLastSentAt
        };

        // Store new OTP data
        user.emailVerificationOTP = hashedOTP;
        user.emailVerificationOTPExpiry = new Date(
            Date.now() + 10 * 60 * 1000
        );
        user.emailVerificationAttempts = 0;
        user.emailVerificationLastSentAt = new Date();

        await user.save();

        // Send verification email
        try {
            await sendEmail(
                normalizedEmail,
                "Your new Expense Tracker verification code",
                `
                    <div style="font-family: Arial, sans-serif;">
                        <h2>Email Verification</h2>
                        <p>Your new verification code is:</p>
                        <h1 style="letter-spacing: 6px;">${otp}</h1>
                        <p>This code expires in 10 minutes.</p>
                    </div>
                `
            );

        } catch (emailError) {
            console.error("Resend email delivery failed:", emailError);

            // Restore previous OTP data
            user.emailVerificationOTP = previousOTP.otp;
            user.emailVerificationOTPExpiry = previousOTP.expiry;
            user.emailVerificationAttempts = previousOTP.attempts;
            user.emailVerificationLastSentAt = previousOTP.lastSentAt;

            await user.save();

            return res.status(503).json({
                success: false,
                message: "Unable to send the verification email. Please try again later."
            });
        }

        return res.status(200).json({
            success: true,
            message: "A new verification code has been sent."
        });

    } catch (error) {
        console.error("Resend OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to resend verification code."
        });
    }
};


const loginHandler = async (req, res) => {
    try {
        const errorMessage = validateLogin(req.body || {});
        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage,
            });
        }
        const { password } = req.body || {};
        const email = req.body.email.trim().toLowerCase();

        let user = await UserData.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            })
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch && !user.isEmailVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in."
            });
        }
        if (isMatch) {
            const payload = {
                // name : user.name,
                id: user._id,
            }
            const token = jwt.sign(payload,
                process.env.JWT_SECRET,
                {
                    expiresIn: "3d",
                }
            );

            // user = user.toObject();
            user.password = undefined;
            // user.token = token;

            const options = {
                ...cookieOptions,
                maxAge: 3 * 24 * 60 * 60 * 1000,
                // httpOnly: true,
                // secure: true,
            };

            //storing token inside cookie.
            return res.cookie("token", token, options).status(200).json({
                success: true,
                message: "login successfull!!",
                user: user,
            })

            // return res.status(200).json({
            //     success: true,
            //     user: user,
            //     message: "login Successfull."
            // })
        }
        return res.status(401).json({
            success: false,
            // user:user,
            message: "Invalid email or password."
        })
    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong during login."
        });
    }

}

const logoutHandler = (req, res) => {

    res.clearCookie("token", cookieOptions);
    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
}



module.exports = { signUpHandler, loginHandler, logoutHandler, verifyEmailHandler, resendOTPHandler };