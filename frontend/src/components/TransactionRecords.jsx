import { useState, useContext } from 'react'
import './TransactionRecords.css'
import { FaArrowTrendUp, FaArrowTrendDown, FaTrash, FaPen } from "react-icons/fa6";
import { TransactionContext } from '../Context/TransactionContext';
import DeleteConfirmation from './DeleteConfirmation';
import UpdateTransaction from './UpdateTransaction';
import { toast } from 'react-toastify';
const TransactionRecords = (props) => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showUpdateModal, setShowUpdateModal] = useState(false);

    const { deleteTransaction, updateTransaction } = useContext(TransactionContext)
    const [isDeleting, setIsDeleting] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    async function deleteHandler() {
        try {
            setIsDeleting(true);
            await deleteTransaction(props.id);
            // console.log("this is the id", props.id)
            toast.success("Transaction deleted successfully");
            setShowDeleteModal(false);
        }
        catch (error) {
            toast.error(error.message || "Failed to delete transaction");
        }
        finally {
            setIsDeleting(false);
        }
    }
    async function updateHandler(id, updatedData) {
        try {
            setIsUpdating(true);
            await updateTransaction(id, updatedData);
            toast.success("Transaction updated successfully");
            setShowUpdateModal(false);
        } catch (error) {
            toast.error(error.message || "Failed to update transaction");
        } finally {
            setIsUpdating(false);
        }
    }
    function getSuffix(day) {
        if (day > 3 && day < 21) return "th";

        switch (day % 10) {
            case 1:
                return "st";
            case 2:
                return "nd";
            case 3:
                return "rd";
            default:
                return "th";
        }
    }
    const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec"
    ];
    const transactionDate = new Date(props.date);
    const day = transactionDate.getDate();
    const month = months[transactionDate.getMonth()];
    const year = transactionDate.getFullYear();
    const formattedDate = `${day}${getSuffix(day)} ${month}, ${year}`;
    return (
        <div>
            <div className='transactionData'>
                <div><div className='icon'>{props.emoji}</div></div>
                <div className='details'>
                    <div className='titleDate'>
                        <span>{props.title}</span>
                        <div className='dateCategory'>
                            <span>{formattedDate}</span>
                            <span className="categoryBadge">{props.category}</span>
                        </div>
                        
                    </div>
                    <div className={`amount ${props.type === "income" ? "income" : "expense"}`}><span>{props.type === 'income' ? <FaArrowTrendUp /> : <FaArrowTrendDown />}</span><span>₹{props.amount}</span></div>
                    <div className='delete' onClick={() => setShowDeleteModal(true)}><FaTrash /></div>

                    <div className='update' onClick={() => setShowUpdateModal(true)}><FaPen /></div>
                </div>
            </div>
            <DeleteConfirmation
                isDeleting={isDeleting}
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={deleteHandler}
            />
            <UpdateTransaction
                isUpdating={isUpdating}
                isOpen={showUpdateModal}
                onClose={() => setShowUpdateModal(false)}
                onConfirm={updateHandler}
                transaction={props}
            />
        </div>
    )
}

export default TransactionRecords