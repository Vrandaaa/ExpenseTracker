const {TransactionData} = require("../models/TransactionData");
const validateTransaction = require("../utils/validateTransaction");
const mongoose = require("mongoose");
const createTransaction = async (req, res) => {
    try {
        const errorMessage = validateTransaction(req.body);

        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage,
            });
        }
        const { title, category, amount, type, date, emoji } = req.body;

        const newTransaction = await TransactionData.create({
            userId: req.user.id,
            title,
            category,
            amount,
            type: type.toLowerCase(),
            date: date,
            emoji: emoji,
        });

        return res.status(201).json({
            success: true,
            message: "Transaction created successfully",
            data: newTransaction,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Create transaction error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create transaction.",
        });
    }
};

const getTransaction = async (req, res) => {
    try {
        const transactions = await TransactionData.find({ userId: req.user.id });
        return res.status(200).json({
            success: true,
            transaction: transactions,
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch transactions.",
        });
    }
};

const deleteTransaction = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID.",
            });
        }
        const deletedtransaction = await TransactionData.findOneAndDelete({
            userId: req.user.id,
            _id: req.params.id,
        });
        if (!deletedtransaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            })
        }
        return res.status(200).json({
            success: true,
            message: "Transaction deleted",
            "deletedTransaction": deletedtransaction,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to delete transaction.",
        });
    }
}

const updateTransaction = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID.",
            });
        }

        const transaction = await TransactionData.findOne({
            _id: id,
            userId: req.user.id,
        });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found.",
            });
        }

        // Merge existing values with the new values
        const updatedData = {
            title: req.body.title ?? transaction.title,
            category: req.body.category ?? transaction.category,
            amount: req.body.amount ?? transaction.amount,
            type: req.body.type ?? transaction.type,
            date: req.body.date
                ?? transaction.date.toISOString().slice(0, 10),
            emoji: req.body.emoji ?? transaction.emoji,
        };

        const errorMessage = validateTransaction(updatedData);

        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage,
            });
        }

        transaction.title = updatedData.title.trim();
        transaction.category = updatedData.category.trim();
        transaction.amount = Number(updatedData.amount);
        transaction.type = updatedData.type.toLowerCase();
        transaction.date = updatedData.date;
        transaction.emoji = updatedData.emoji.trim();
        transaction.updatedAt = new Date();

        const updatedTransaction = await transaction.save();

        return res.status(200).json({
            success: true,
            message: "Transaction updated successfully.",
            updatedTransaction,
        });

    } catch (error) {
        console.error("Update transaction error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update transaction.",
        });
    }
}

module.exports = { createTransaction, getTransaction, deleteTransaction, updateTransaction }