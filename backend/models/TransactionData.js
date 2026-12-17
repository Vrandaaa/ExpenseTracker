const mongoose =  require("mongoose");
const UserData = require("./UserData");
const allowedCategories = [
    "Food", "Shopping", "Transport", "Bills",
    "Entertainment", "Health", "Education",
    "Salary", "Investment", "Other"
];
const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "UserData",
    },
    title:{
        type:String,
        required:true,
        trim:true,
        maxlength: [100, "Title cannot exceed 100 characters."],
    },
    category:{
        type:String,
        required:true,
        trim:true,
        enum: allowedCategories,
    },
    amount:{
        type:Number,
        required:true,
        min: [0.01, "Amount must be greater than zero."],
    },
    type:{
        type:String,
        required: true,
        enum: ["expense" , "income"],
    }, 
    date:{
        type: Date,
        default: Date.now,
    },
    createdAt:{
        type: Date,
        default: Date.now,
    },
    updatedAt:{
        type: Date,
        default: Date.now,
    },
    emoji : {
        type : String,
        default : "💰"
    }
})

const TransactionData = mongoose.model("transactionData", transactionSchema);

module.exports = {
    TransactionData,
    allowedCategories
};