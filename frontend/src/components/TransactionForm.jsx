import './TransactionForm.css'
import { useState, useContext } from 'react';
import { TransactionContext } from '../Context/TransactionContext';
import EmojiPicker from "emoji-picker-react";
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

const TransactionForm = ({ fixedType = "" }) => {
    const today = new Date().toISOString().split("T")[0];
    const [showForm, setShowForm] = useState(true)
    const [emoji, setEmoji] = useState(null);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const { addTransaction } = useContext(TransactionContext);
    const categories = [
        "Food",
        "Shopping",
        "Transport",
        "Bills",
        "Entertainment",
        "Health",
        "Education",
        "Salary",
        "Investment",
        "Other"
    ];

    const [isSubmitting, setIsSubmitting] = useState(false);
    
    function closeBtnHandler() {
        setShowForm(prev => !prev);
    }

    const [formData, setFormData] = useState({
        emoji: "",
        title: "",
        amount: "",
        type: fixedType,
        category: "",
        date: ""
    });

    const isFormFilled =
    formData.emoji.trim() !== "" &&
    formData.title.trim() !== "" &&
    formData.category.trim() !== "" &&
    formData.amount.trim() !== "" &&
    formData.type.trim() !== "" &&
    formData.date !== "";

    function validateForm() {

        if (!formData.emoji) {
            toast.error("Select transaction emoji")
            return false;
        }

        if (!formData.title.trim()) {
            toast.error("Enter title")
            return false;
        }
        if (!formData.category.trim()) {
            toast.error("Enter category")
            return false;
        }
        if (!formData.amount) {
            toast.error("Enter amount");
            return false;
        }

        // only digits allowed
        const amountRegex = /^\d+$/;

        if (!amountRegex.test(formData.amount)) {
            toast.error("Amount must contain only digits")
            return false;
        }

        // cannot be 0 or negative
        if (Number(formData.amount) <= 0) {
            toast.error("Amount must be greater than 0")
            return false;
        }

        if (!formData.type.trim()) {
            toast.error("Select transaction type")
            return false;
        }

        if (!formData.date) {
            toast.error("Select date");
            return false;
        }

        return true;
    }

    function handleChange(event) {
        setFormData(prev => ({
            ...prev,
            [event.target.name]: event.target.value
        }));
    }

    function handleEmojiClick(emojiData) {
        setEmoji(emojiData.emoji);

        setFormData(prev => ({
            ...prev,
            emoji: emojiData.emoji
        }));

        setShowEmojiPicker(false);
    }

    async function formSubmitHandler(e) {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }
        try {
            setIsSubmitting(true);
            await addTransaction(formData);
            toast.success("Transaction added");
            // clear form
            setFormData({
                emoji: "",
                title: "",
                amount: "",
                type: fixedType,
                category: "",
                date: ""
            });
            setEmoji(null);
        }
        catch (error) {
            // console.log("Transaction error:", error);
            toast.error(error.message || "Failed to add transaction.");
        }

        finally {
            setIsSubmitting(false);
        }

    }


    return (

        <div className={showForm ? 'modalOverlay' : 'hide'}>

            <div className='transactionCard'>

                <button className='closeBtn' type='button' onClick={closeBtnHandler}>✕</button>

                <h2>Add Transaction</h2>

                <form className='transactionForm' onSubmit={formSubmitHandler}>

                    <label>Transaction emoji</label>
                    <div className='emojiSelector'>
                        <button type='button' name='emoji' className='emojiBtn' onClick={() => setShowEmojiPicker(prev => !prev)}>{emoji}</button>
                        {showEmojiPicker && (
                            <div className='pickerContainer'>
                                <EmojiPicker
                                    onEmojiClick={handleEmojiClick}
                                />
                            </div>
                        )}
                    </div>

                    <label>Title</label>
                    <input name='title' type='text' placeholder='Enter title' onChange={handleChange} value={formData.title} />

                    <label>Amount</label>
                    <input type='text' name='amount' placeholder='Enter amount' onChange={handleChange} value={formData.amount} />

                    {!fixedType && (

                        <>
                            <label>Type</label>

                            <select name='type' value={formData.type} onChange={handleChange}>
                                <option value="">Select Type</option>
                                <option value="Income">Income</option>
                                <option value="Expense">Expense</option>
                            </select>
                        </>

                    )}

                    <label>Category</label>

                    <select name="category" value={formData.category} onChange={handleChange}>
                        <option value="">Select Category</option>

                        {categories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <label>Date</label>
                    <input type='date' name='date' max={today} onChange={handleChange} value={formData.date} />

                    <button className='addBtn' type='submit' disabled={!isFormFilled || isSubmitting}>
                        {isSubmitting ? "Adding..." : "Add Transaction"}
                    </button>

                </form>

            </div>

        </div >
    )
}
export default TransactionForm