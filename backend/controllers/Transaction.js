const TransactionData = require("../models/TransactionData");
const createTransaction = async (req, res) => {
    console.log("Create transaction called");
    try {
        const { title, amount, type, date, icon } = req.body;
        const newTransaction = await TransactionData.create({
            userId: req.user.id,
            title,
            amount,
            type : type.toLowerCase(),
            date: date,
            emoji : icon,
        });
        
        return res.status(200).json({
            success: true,
            messgae: "Transaction created successfully",
            data: newTransaction,
        });
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message,
            message: "there is some error"
        });
    }
};

const getTransaction = async (req, res) => {
    try {
        const transactions = await TransactionData.find({ userId: req.user.id });
        return res.status(200).json({
            success: true,
            transaction: transactions,
            extra_message: "I'm in here executing"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const deleteTransaction = async (req, res) => {
    try {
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
            message: error.message,
        });
    }
}

const updateTransaction = async (req, res) => {
    try {
        const { title, amount, type, emoji, date } = req.body;
        const updateData = {};

        if (title !== undefined) updateData.title = title;
        if (amount !== undefined) updateData.amount = amount;
        if (type !== undefined) updateData.type = type;
        if (emoji !== undefined) updateData.emoji = emoji;
        if (date !== undefined) updateData.date = date;
        updateData.updatedAt = Date.now();

        const updatedTransaction = await TransactionData.findOneAndUpdate({
            userId: req.user.id,
            _id: req.params.id,
        },
            updateData,
            {
                new: true
            }

        );
        if (!updatedTransaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            })
        }
        return res.status(200).json({
            success: true,
            message: "updated",
            updatedTransaction: updatedTransaction
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

module.exports = { createTransaction, getTransaction, deleteTransaction, updateTransaction }