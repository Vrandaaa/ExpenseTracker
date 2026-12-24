const UserData = require("../models/UserData");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const generateOTP = require("../utils/generateOTP");
const sendEmail = require("../utils/sendEmail");
const { validatePassword } = require("../utils/validateAuth");


const forgotPasswordHandler = async (req, res) => {
    try {
        const { email } = req.body || {};

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (!process.env.OTP_SECRET) {
            throw new Error("OTP_SECRET is not configured.");
        }

        const normalizedEmail = email.trim().toLowerCase();

        const genericResponse = {
            success: true,
            message: "If an eligible account exists, password reset instructions will be sent."
        };

        const user = await UserData.findOne({
            email: normalizedEmail
        });

        // Do not reveal whether an account exists
        if (!user || !user.isEmailVerified) {
            return res.status(200).json(genericResponse);
        }

        // Enforce 60-second resend cooldown
        const cooldown = 60 * 1000;

        if (user.passwordResetLastSentAt) {
            const elapsed = Date.now() -
                new Date(user.passwordResetLastSentAt).getTime();

            if (elapsed < cooldown) {
                return res.status(200).json(genericResponse);
            }
        }

        // Generate a six-digit OTP
        const otp = generateOTP();

        // Hash OTP using HMAC-SHA256
        const hashedOTP = crypto
            .createHmac("sha256", process.env.OTP_SECRET)
            .update(otp)
            .digest("hex");

        // Preserve previous reset data
        const previousResetData = {
            otp: user.passwordResetOTP,
            expiry: user.passwordResetOTPExpiry,
            attempts: user.passwordResetAttempts,
            lastSentAt: user.passwordResetLastSentAt
        };

        // Store new reset data
        user.passwordResetOTP = hashedOTP;
        user.passwordResetOTPExpiry = new Date(
            Date.now() + 10 * 60 * 1000
        );
        user.passwordResetAttempts = 0;
        user.passwordResetLastSentAt = new Date();

        await user.save();

        // Send reset OTP
        try {
            await sendEmail(
                normalizedEmail,
                "Your Expense Tracker password reset code",
                `
                    <div style="font-family: Arial, sans-serif;">
                        <h2>Password Reset</h2>
                        <p>Your password reset code is:</p>
                        <h1 style="letter-spacing: 6px;">${otp}</h1>
                        <p>This code expires in 10 minutes.</p>
                        <p>If you did not request this, you can safely ignore this email.</p>
                    </div>
                `
            );
        } catch (emailError) {
            console.error("Password reset email failed:", emailError);

            // Restore previous reset data
            user.passwordResetOTP = previousResetData.otp;
            user.passwordResetOTPExpiry = previousResetData.expiry;
            user.passwordResetAttempts = previousResetData.attempts;
            user.passwordResetLastSentAt = previousResetData.lastSentAt;

            await user.save();

            // return res.status(503).json({
            //     success: false,
            //     message: "Unable to send password reset instructions. Please try again later."
            // });
            return res.status(200).json(genericResponse);
        }

        return res.status(200).json(genericResponse);

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
};


const resetPasswordHandler = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body || {};

        // 1. Validate input
        if (
            typeof email !== "string" ||
            typeof otp !== "string" ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email and six-digit OTP."
            });
        }

        // 2. Validate the new password
        const passwordError = validatePassword(newPassword);

        if (passwordError) {
            return res.status(400).json({
                success: false,
                message: passwordError
            });
        }

        if (!process.env.OTP_SECRET) {
            throw new Error("OTP_SECRET is not configured.");
        }

        const normalizedEmail = email.trim().toLowerCase();

        // 3. Find the account
        const user = await UserData.findOne({
            email: normalizedEmail
        });

        if (!user || !user.isEmailVerified) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired password reset request."
            });
        }

        // 4. Check OTP availability
        if (!user.passwordResetOTP || !user.passwordResetOTPExpiry) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired password reset request."
            });
        }

        // 5. Check expiry
        if (new Date(user.passwordResetOTPExpiry).getTime() <= Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Password reset code has expired. Please request a new one."
            });
        }

        // 6. Limit incorrect attempts
        if (user.passwordResetAttempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Please request a new code."
            });
        }

        // 7. Hash the submitted OTP
        const hashedOTP = crypto
            .createHmac("sha256", process.env.OTP_SECRET)
            .update(otp)
            .digest("hex");

        // 8. Compare hashes safely
        const storedOTP = user.passwordResetOTP;

        const isValidStoredHash = /^[a-f0-9]{64}$/i.test(storedOTP);

        const isOTPValid =
            isValidStoredHash &&
            crypto.timingSafeEqual(
                Buffer.from(hashedOTP, "hex"),
                Buffer.from(storedOTP, "hex")
            );

        if (!isOTPValid) {
            user.passwordResetAttempts += 1;
            await user.save();

            return res.status(400).json({
                success: false,
                message: "Incorrect password reset code."
            });
        }

        // 9. Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // 10. Update password and consume the OTP
        user.password = hashedPassword;
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        user.passwordResetOTP = null;
        user.passwordResetOTPExpiry = null;
        user.passwordResetAttempts = 0;
        user.passwordResetLastSentAt = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please log in with your new password."
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
};

module.exports = { resetPasswordHandler , forgotPasswordHandler};