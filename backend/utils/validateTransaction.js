const { allowedCategories } = require("../models/TransactionData");
const validateTransaction = (data) => {
    const { title, amount, type, date, emoji, category } = data;

    if (typeof title !== "string" || !title.trim()) {
        return "Transaction title is required.";
    }

    if (title.trim().length > 100) {
        return "Title cannot exceed 100 characters.";
    }

    if (typeof category !== "string" || !category.trim()) {
        return "Transaction category is required.";
    }

    if (!allowedCategories.includes(data.category)) {
        return "Please select a valid transaction category.";
    }

    if (amount === undefined || amount == null || amount == "" || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return "Amount must be greater than 0."
    }

    if (typeof type !== "string" || !["income", "expense"].includes(type.toLowerCase())) {
        return "Transaction type must be income or expense.";
    }

    if (typeof emoji !== "string" || !emoji.trim()) {
        return "Transaction emoji is required.";
    }

    if (emoji.length > 20) {
        return "Emoji field is too long.";
    }

    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return "Please provide a valid transaction date.";
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
        return "Please provide a valid transaction date.";
    }

    // Compare calendar dates in UTC to avoid timezone shifts
    const today = new Date().toISOString().slice(0, 10);

    if (date > today) {
        return "Transaction date cannot be in the future.";
    }

    return null;
};

module.exports = validateTransaction;
