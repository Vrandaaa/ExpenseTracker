const express =  require("express");
const router = express.Router();

const {createTransaction , getTransaction , deleteTransaction , updateTransaction} = require("../controllers/Transaction");
const{auth} = require("../middleware/authMiddleware");

router.post("/create",auth , createTransaction);
router.get("/transactions",auth , getTransaction);
router.delete("/delete/:id",auth , deleteTransaction);
router.put("/update/:id",auth , updateTransaction);


module.exports = router;