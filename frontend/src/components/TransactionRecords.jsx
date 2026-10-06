import React, { useState, useContext } from 'react'
import './TransactionRecords.css'
import { FaArrowTrendUp, FaArrowTrendDown, FaTrash, FaPen } from "react-icons/fa6";
import { TransactionContext } from '../Context/TransactionContext';
import DeleteConfirmation from './DeleteConfirmation';
import UpdateTransaction from './UpdateTransaction';

const TransactionRecords = (props) => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showUpdateModal, setShowUpdateModal] = useState(false);

    const { deleteTransaction, updateTransaction } = useContext(TransactionContext)

    function deleteHandler() {
        deleteTransaction(props.id);
        console.log("this is the id", props.id)
        setShowDeleteModal(false);
    }
    function updateHandler(id, updatedData) {
        updateTransaction(id, updatedData);
        setShowUpdateModal(false);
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
                <div><div className='icon'>{props.icon}</div></div>
                <div className='details'>
                    <div className='titleDate'>
                        <span>{props.title}</span>
                        <span>{formattedDate}</span>
                    </div>
                    <div className={`amount ${props.type === "income" ? "income" : "expense"}`}><span>{props.type === 'income' ? <FaArrowTrendUp /> : <FaArrowTrendDown />}</span><span>₹{props.amount}</span></div>
                    <div className='delete' onClick={() => setShowDeleteModal(true)}><FaTrash /></div>

                    <div className='update' onClick={() => setShowUpdateModal(true)}><FaPen /></div>
                </div>
            </div>
            <DeleteConfirmation
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={deleteHandler}
            />
            <UpdateTransaction
                isOpen={showUpdateModal}
                onClose={() => setShowUpdateModal(false)}
                onConfirm={updateHandler}
                transaction={props}
            />
        </div>
    )
}

export default TransactionRecords