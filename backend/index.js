const express = require("express");
const app = express();
app.set("trust proxy", 1);
const cookieParser = require("cookie-parser");
require("dotenv").config();
const cors = require("cors");
const dbConnect = require("./config/database");
const routes = require("./routes/userRoutes");
const transactionRoutes = require("./routes/transactionRoutes")

const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json());
app.use(cookieParser())
app.use("/api/v1/auth", routes);
app.use("/api/v1/transaction", transactionRoutes);
const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET || !process.env.CLIENT_URL) {
            throw new Error("Missing required environment variables.");
        }
        await dbConnect();
        app.listen(PORT, () => {
            console.log("server is sucessfully running at port ", PORT);
        })
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}


app.get('/', (req, res) => {
    res.send("This is server page!");
});
startServer();
