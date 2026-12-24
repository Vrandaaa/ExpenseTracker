import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaEye, FaEyeSlash, FaArrowAltCircleLeft } from "react-icons/fa";
import { AuthContext } from "../../Context/AuthContext";
import "./PasswordReset.css";

const ForgotPassword = () => {
    const navigate = useNavigate();

    const { forgotPassword, resetPassword } = useContext(AuthContext);

    const [step, setStep] = useState("email");

    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleForgotPassword = async (e) => {
        e.preventDefault();

        if (!email.trim()) {
            toast.error("Please enter your email address.");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            toast.error("Please enter a valid email address.");
            return;
        }

        setIsSubmitting(true);

        const result = await forgotPassword(email.trim());

        setIsSubmitting(false);

        if (!result.success) {
            toast.error(result.message);
            return;
        }

        toast.success(result.data.message);
        setStep("reset");
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        if (!/^\d{6}$/.test(otp)) {
            toast.error("Please enter a valid 6-digit code.");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        if (newPassword.length < 8) {
            toast.error("Password must contain at least 8 characters.");
            return;
        }

        if (!/[A-Z]/.test(newPassword)) {
            toast.error("Password must contain an uppercase letter.");
            return;
        }

        if (!/[a-z]/.test(newPassword)) {
            toast.error("Password must contain a lowercase letter.");
            return;
        }

        if (!/[0-9]/.test(newPassword)) {
            toast.error("Password must contain a number.");
            return;
        }

        if (!/[^A-Za-z0-9]/.test(newPassword)) {
            toast.error("Password must contain a special character.");
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            toast.error("Password cannot exceed 72 bytes.");
            return;
        }
        setIsSubmitting(true);

        const result = await resetPassword({
            email: email.trim(),
            otp,
            newPassword
        });

        setIsSubmitting(false);

        if (!result.success) {
            toast.error(result.message);
            return;
        }

        toast.success(result.data.message);

        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setStep("success");
    };

    return (
        <div className="passwordResetWrapper">
            <button
                type="button"
                className="backBtn"
                onClick={() => navigate("/")}
            >
                <FaArrowAltCircleLeft />
            </button>
            <div className="passwordResetContainer">
                <h2>
                    {step === "email"
                        ? "Forgot Password?"
                        : step === "reset"
                            ? "Reset Your Password"
                            : "Password Updated!"}
                </h2>

                <p>
                    {step === "email"
                        ? "Enter your registered email address to receive a reset code."
                        : step === "reset"
                            ? "Enter the code sent to your email and choose a new password."
                            : "Your password has been updated. You can now log in."}
                </p>

                {step === "email" && (
                    <form onSubmit={handleForgotPassword}>
                        <input
                            type="email"
                            placeholder="Enter your registered email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Sending..." : "Send Reset Code"}
                        </button>
                    </form>
                )}

                {step === "reset" && (
                    <form onSubmit={handleResetPassword}>
                        <input
                            type="text"
                            placeholder="Enter 6-digit reset code"
                            value={otp}
                            onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, "");
                                if (value.length <= 6) setOtp(value);
                            }}
                            maxLength={6}
                            required
                        />

                        <div className="passwordField">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="New password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="eyeIcon"
                                onClick={() => setShowPassword(!showConfirmPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>

                        <div className="passwordField">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="eyeIcon"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>

                        <button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Resetting..." : "Reset Password"}
                        </button>
                    </form>
                )}

                {step === "success" && (
                    <div className="passwordResetSuccess">
                        <h3>Password Reset Successful!</h3>

                        <p>
                            Your password has been updated successfully.
                            You can now log in using your new password.
                        </p>

                        <button type="button" onClick={() => navigate("/")}>
                            Back to Login
                        </button>
                    </div>
                )}

            </div>
            {/* <ToastContainer position="top-right" /> */}
        </div>
    );
};

export default ForgotPassword;
