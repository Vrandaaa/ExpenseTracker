const mongoose =  require("mongoose");
const UserData = require("./UserData");

const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        reuired: true,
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
        trim:true,
    },
    type:{
        type:String,
        required: true,
        enum: ["expense" , "income"],
    },  
    createdAt:{
        type: Date,
        default: Date.now,
    },
    updateAt:{
        type: Date,
        default: Date.now,
    },
    emoji : {
        type : String,
        default : "💰"
    }
})

module.exports = mongoose.model("transactionData" , transactionSchema);