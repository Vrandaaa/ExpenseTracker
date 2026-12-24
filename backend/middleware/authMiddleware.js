const jwt = require("jsonwebtoken");
const UserData = require("../models/UserData");

const auth = async(req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token not found."
            })
        }
        let payload;
        try {
            payload = jwt.verify(token, process.env.JWT_SECRET);
            // req.user = payload;
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Session Expired.",
                // error: error,
            });
        }
        const user = await UserData.findById(payload.id)
            .select("tokenVersion");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Session is no longer valid. Please log in again."
            });
        }

        const tokenVersion = payload.tokenVersion ?? 0;
        const currentVersion = user.tokenVersion ?? 0;

        if (tokenVersion !== currentVersion) {
            return res.status(401).json({
                success: false,
                message: "Your session is no longer valid. Please log in again."
            });
        }

        req.user = payload;
        next();
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Something went worng , please try again later.",
        })
    }
}
const getMe = async (req, res) => {
    try {
        const user = await UserData.findById(req.user.id).select("_id name email isEmailVerified");
        //keeps password excluded
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Session is no longer valid. Please log in again."
            });
        }

        return res.status(200).json({
            success: true,
            user: user,
            message: "Welcome back user"
        });
    } catch (error) {
        console.error("Authentication middleware error:", err);

        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later.",
        });
    }
};

module.exports = { getMe, auth }
