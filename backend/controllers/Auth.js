const UserData = require("../models/UserData");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
// require("dotenv");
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

        const user = await UserData.create({
            name: name, email: email, password: hashedPassword
        })
        return res.status(201).json({
            success: true,
            message: "Account created successfully."
        })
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



module.exports = { signUpHandler, loginHandler, logoutHandler };