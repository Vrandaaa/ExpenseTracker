const jwt = require("jsonwebtoken");
const UserData =  require("../models/UserData");
require("dotenv").config();

const auth = (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token not found."
            })
        }
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET);
            req.user = payload;
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Session Expired.",
                // error: error,
            });
        }
        next();
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Something went worng , please try again later.",
            error: err,
        })
    }
}
const getMe = async(req, res) => {
    // return res.status(200).json({
    //     success: true,
    //     user: req.user,
    //     message:"welcome back user"
    // });
    try {
        const user = await UserData.findById(req.user.id).select("-password");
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
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};

module.exports = {getMe , auth}
