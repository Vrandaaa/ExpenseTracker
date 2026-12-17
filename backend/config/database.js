const mongoose = require("mongoose");
const dbConnect = async () =>{
    try {
        if (!process.env.URL) {
            throw new Error("Database URL is not configured.");
        }
        await mongoose.connect(process.env.URL)
        console.log("db connection is successfull.")
    } catch (error) {
        console.log("Error in db connection.");
        console.error(error);
        throw error;
    }
}

module.exports = dbConnect;