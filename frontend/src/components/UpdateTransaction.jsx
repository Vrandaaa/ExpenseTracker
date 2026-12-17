import "./UpdateTransaction.css";
import { toast } from "react-toastify";

const UpdateTransaction = ({
    isUpdating = false,
    isOpen,
    onClose,
    onConfirm,
    transaction,
}) => {
    if (!isOpen || !transaction) return null;

    // Get today's date in local time (YYYY-MM-DD)
    const now = new Date();
    const today = `${now.getFullYear()}-${String(
        now.getMonth() + 1
    ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);

        const type = formData.get("type");
        const amountValue = formData.get("amount");
        const amount = Number(amountValue);
        const title = formData.get("title")?.trim() || "";
        const date = formData.get("date");
        const emoji = formData.get("emoji")?.trim() || "";
        const category = formData.get("category")?.trim() || "";
        // Validate emoji
        if (!emoji) {
            toast.error("Select transaction emoji");
            return;
        }
        if (!category) {
            toast.error("Select a category");
            return;
        }
        // Validate title
        if (!title) {
            toast.error("Enter title");
            return;
        }

        // Validate amount
        if (
            amountValue === null ||
            amountValue.trim() === "" ||
            !Number.isFinite(amount)
        ) {
            toast.error("Enter a valid amount");
            return;
        }

        if (amount <= 0) {
            toast.error("Amount must be greater than 0");
            return;
        }

        // Validate transaction type
        if (!type) {
            toast.error("Select transaction type");
            return;
        }

        // Validate date
        if (!date) {
            toast.error("Select date");
            return;
        }

        if (date > today) {
            toast.error("Date cannot be later than today");
            return;
        }

        const updatedData = {
            type,
            amount,
            category,
            title,
            date,
            emoji,
        };

        onConfirm(transaction.id, updatedData);
    };

    return (
        <div className="updateOverlay">
            <div className="updateModal">
                <h2>Update Transaction</h2>

                <form onSubmit={handleSubmit}>
                    <div className="updateField">
                        <label htmlFor="update-type">
                            Transaction Type
                        </label>

                        <select
                            id="update-type"
                            name="type"
                            defaultValue={transaction.type || "expense"}
                            required
                        >
                            <option value="expense">Expense</option>
                            <option value="income">Income</option>
                        </select>
                    </div>

                    <div className="updateField">
                        <label htmlFor="update-amount">Amount</label>

                        <input
                            id="update-amount"
                            name="amount"
                            placeholder="Enter amount"
                            defaultValue={transaction.amount ?? ""}
                            required
                        />
                    </div>

                    <div className="updateField">
                        <label htmlFor="update-title">Title</label>

                        <input
                            id="update-title"
                            name="title"
                            type="text"
                            maxLength={100}
                            placeholder="Enter title"
                            defaultValue={transaction.title || ""}
                            required
                        />
                    </div>

                    <div className="updateField">
                        <label htmlFor="update-date">Date</label>

                        <input
                            id="update-date"
                            name="date"
                            type="date"
                            max={today}
                            defaultValue={
                                transaction.date
                                    ? new Date(transaction.date)
                                        .toISOString()
                                        .split("T")[0]
                                    : ""
                            }
                            required
                        />
                    </div>
                    <div className="updateField">
                        <label htmlFor="update-category">Category</label>

                        <select
                            id="update-category"
                            name="category"
                            defaultValue={transaction.category || ""}
                            required
                        >
                            <option value="">Select Category</option>
                            <option value="Food">Food</option>
                            <option value="Shopping">Shopping</option>
                            <option value="Transport">Transport</option>
                            <option value="Bills">Bills</option>
                            <option value="Entertainment">Entertainment</option>
                            <option value="Health">Health</option>
                            <option value="Education">Education</option>
                            <option value="Salary">Salary</option>
                            <option value="Investment">Investment</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div className="updateField">
                        <label htmlFor="update-emoji">Emoji</label>

                        <input
                            id="update-emoji"
                            name="emoji"
                            type="text"
                            maxLength={10}
                            placeholder="Enter emoji"
                            defaultValue={
                                transaction.emoji || transaction.icon || ""
                            }
                            required
                        />
                    </div>

                    <div className="updateActions">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cancelBtn"
                            disabled={isUpdating}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="updateBtn"
                            disabled={isUpdating}
                        >
                            {isUpdating ? "Updating..." : "Update"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UpdateTransaction;