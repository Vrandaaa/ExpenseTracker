const mongoose =  require("mongoose");
const UserData = require("./UserData");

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
    },
    amount:{
        type:Number,
        required:true,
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

module.exports = mongoose.model("transactionData" , transactionSchema);