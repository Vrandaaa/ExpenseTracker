import "./UpdateTransaction.css";

const UpdateTransaction = ({
    isOpen,
    onClose,
    onConfirm,
    transaction
}) => {
    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);

        const updatedData = {
            type: formData.get("type"),
            amount: Number(formData.get("amount")),
            title: formData.get("title"),
            date: formData.get("date"),
            emoji: formData.get("emoji"),
        };

        onConfirm(transaction.id, updatedData);
    };

    return (
        <div className="updateOverlay">
            <div className="updateModal">

                <h2>Update Transaction</h2>

                <form onSubmit={handleSubmit}>

                    <div className="updateField">
                        <label>Transaction Type</label>

                        <select
                            name="type"
                            defaultValue={transaction?.type || "expense"}
                        >
                            <option value="expense">Expense</option>
                            <option value="income">Income</option>
                        </select>
                    </div>

                    <div className="updateField">
                        <label>Amount</label>

                        <input
                            name="amount"
                            type="number"
                            placeholder="Enter amount"
                            defaultValue={transaction?.amount || ""}
                        />
                    </div>

                    <div className="updateField">
                        <label>Title</label>

                        <input
                            name="title"
                            type="text"
                            placeholder="Enter title"
                            defaultValue={transaction?.title || ""}
                        />
                    </div>
                    <div className="updateField">
                        <label>Date</label>

                        <input
                            name="date"
                            type="date"
                            placeholder="Enter Date"
                            defaultValue={transaction?.date
                                ? new Date(transaction.date).toISOString().split("T")[0]
                                : ""}
                        />
                    </div>
                    <div className="updateField">
                        <label>Emoji</label>

                        <input
                            name="emoji"
                            type="text"
                            placeholder="Enter emoji"
                            defaultValue={transaction?.icon || ""}
                        />
                    </div>

                    <div className="updateActions">

                        <button
                            type="button"
                            onClick={onClose}
                            className="cancelBtn"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="updateBtn"
                        >
                            Update
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
};

export default UpdateTransaction;