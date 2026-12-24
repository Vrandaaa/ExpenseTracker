import { createContext, useState } from "react";
export const AuthContext = createContext(null);
import { useEffect } from 'react';


export default function AuthContextProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(null);
    useEffect(() => {
        checkAuth();
    }, []);


    async function checkAuth() {
        setLoading(true);
        try {
            setAuthError(null);
            const response = await fetch(`${import.meta.env.VITE_APP_BASE_URL}/auth/me`,
                {
                    credentials: "include"
                }
            );
            const data = await response.json();
            if (response.status === 401) {
                setUser(null);
                return { success: false, authenticated: false };
            }
            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to verify your session."
                );
            }
            if (!data.success) {
                setUser(null);
                return { success: false, authenticated: false };
            }
            setUser(data.user);
            return { success: true, authenticated: true };
        } catch (error) {
            console.error("Authentication check failed:", error);

            setAuthError(
                "Unable to connect to the server. Check your internet connection and try again."
            );

            // Preserve the current user state on network/server failure.
            return { success: false, networkError: true };
        } finally {
            setLoading(false);
        }
    }

    async function verifyEmail(obj) {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_APP_BASE_URL}/auth/verify-email`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(obj)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    message: data.message || "Email verification failed."
                };
            }

            return {
                success: true,
                data
            };

        } catch (error) {
            return {
                success: false,
                message: "Unable to connect to the server."
            };
        }
    }

    async function resendOTP(email) {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_APP_BASE_URL}/auth/resend-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({ email })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    message: data.message || "Unable to resend OTP."
                };
            }

            return {
                success: true,
                data
            };

        } catch (error) {
            return {
                success: false,
                message: "Unable to connect to the server."
            };
        }
    }

    async function login(obj) {
        try {
            const response = await fetch(`${import.meta.env.VITE_APP_BASE_URL}/auth/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(obj)
                }
            );
            const data = await response.json();
            if (!response.ok) {
                return {
                    success: false,
                    message: data.message || "Login failed",
                }
            }

            await checkAuth();
            return {
                success: true,
                data
            };
        } catch (error) {
            // console.log("login error ->", error)
            return {
                success: false,
                message: "Server error is there."
            };
        }

    }

    async function signup(obj) {
        try {
            const response = await fetch(`${import.meta.env.VITE_APP_BASE_URL}/auth/signup`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(obj)
                }
            );
            const data = await response.json();
            if (!response.ok) {
                return {
                    success: false,
                    message: data.message || "SignUp failed",
                }
            }
            return {
                success: true,
                data
            };
            // return response;
        } catch (error) {
            // console.log("SignUp error ->", error)
            return {
                success: false,
                message: "Server error is there."
            };
        }

    }

    async function forgotPassword(email) {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_APP_BASE_URL}/auth/forgot-password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({ email })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    message: data.message || "Unable to process password reset request."
                };
            }

            return {
                success: true,
                data
            };

        } catch (error) {
            return {
                success: false,
                message: "Unable to connect to the server."
            };
        }
    }

    async function resetPassword(obj) {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_APP_BASE_URL}/auth/reset-password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(obj)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    message: data.message || "Password reset failed."
                };
            }

            return {
                success: true,
                data
            };

        } catch (error) {
            return {
                success: false,
                message: "Unable to connect to the server."
            };
        }
    }

    async function logout() {
        try {
            const response = await fetch(`${import.meta.env.VITE_APP_BASE_URL}/auth/logout`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );
            const data = await response.json();
            // console.log(data);
            if (!response.ok) {
                return {
                    success: false,
                    message: data.message || "Logout failed",
                };
            }

            setUser(null);
            return {
                success: true,
                data,
            };

        } catch (error) {
            // console.log("Logout error ->", error);

            return {
                success: false,
                message: "Server error is there.",
            };
        }
    }



    const value = {
        loading,
        user,
        login,
        verifyEmail,
        resendOTP,
        forgotPassword,
        resetPassword,
        logout,
        signup,
        authError,
        checkAuth,
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}
