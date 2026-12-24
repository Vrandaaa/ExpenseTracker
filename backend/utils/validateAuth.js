
const validateSignup = ({ name, email, password }) => {
    if (
        typeof name !== "string" ||
        !name.trim()
    ) {
        return "Name is required.";
    }

    if (name.trim().length < 2 || name.trim().length > 50) {
        return "Name must be between 2 and 50 characters.";
    }

    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return "Please enter a valid email address.";
    }

    // if (typeof password !== "string" || password.length < 8) {
    //     return "Password must contain at least 8 characters.";
    // }

    // if (!/[A-Z]/.test(password)) {
    //     return "Password must contain at least one uppercase letter.";
    // }

    // if (!/[a-z]/.test(password)) {
    //     return "Password must contain at least one lowercase letter.";
    // }

    // if (!/[0-9]/.test(password)) {
    //     return "Password must contain at least one number.";
    // }

    // if (!/[^A-Za-z0-9]/.test(password)) {
    //     return "Password must contain at least one special character.";
    // }

    // // bcrypt only processes a maximum of 72 UTF-8 bytes
    // if (Buffer.byteLength(password, "utf8") > 72) {
    //     return "Password cannot exceed 72 bytes.";
    // }

    const passwordError = validatePassword(password);

    if (passwordError) {
        return passwordError;
    }

    return null;
};

const validateLogin = ({ email, password }) => {
    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return "Please enter a valid email address.";
    }

    if (typeof password !== "string" || !password) {
        return "Password is required.";
    }

    return null;
};

const validatePassword = (password) => {
    if (typeof password !== "string" || password.length < 8) {
        return "Password must contain at least 8 characters.";
    }

    if (!/[A-Z]/.test(password)) {
        return "Password must contain at least one uppercase letter.";
    }

    if (!/[a-z]/.test(password)) {
        return "Password must contain at least one lowercase letter.";
    }

    if (!/[0-9]/.test(password)) {
        return "Password must contain at least one number.";
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
        return "Password must contain at least one special character.";
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        return "Password cannot exceed 72 bytes.";
    }

    return null;
};

module.exports = { validateSignup, validateLogin, validatePassword };
