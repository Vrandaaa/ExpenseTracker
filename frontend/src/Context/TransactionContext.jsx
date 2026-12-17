import { createContext, useState, useEffect, useContext } from "react";
export const TransactionContext = createContext();
import { AuthContext } from "./AuthContext";

export default function TransactionContextProvider({ children }) {
    // console.log("context loaded")
    const { user, loading } = useContext(AuthContext);
    const [transactions, setTransactions] = useState([]);
    const [transactionsLoading, setTransactionsLoading] = useState(true);
    const [transactionError, setTransactionError] = useState(null);

    const addTransaction = async (transaction) => {
        try {
            // console.log(transaction , "inside add transaction");
            const response = await fetch(`${import.meta.env.VITE_APP_BASE_URL}/transaction/create`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(transaction)
                }
            );

            const data = await response.json();
            // console.log(data.data);
            if (!response.ok) {
                throw new Error(data.message || "There is some error sorry");
            }
            setTransactions(prev => [
                ...prev,
                data.data
            ]);
        } catch (error) {
            // console.log("Error adding transaction:", error);
            throw error;
        }
    }
    const getTransactions = async () => {
        try {
            setTransactionsLoading(true);
            setTransactionError(null);
            const response = await fetch(`${import.meta.env.VITE_APP_BASE_URL}/transaction/transactions`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                }
            );
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch transactions");
            }
            setTransactions(data.transaction || []);

        } catch (error) {
            // console.log("Error fetching transactions:", error);
            setTransactionError(
                error.message || "Something went wrong while loading transactions."
            );

        } finally {
            setTransactionsLoading(false);
        }
    }
    const deleteTransaction = async (id) => {
        try {
            // setTransactions()
            const response = await fetch(`${import.meta.env.VITE_APP_BASE_URL}/transaction/delete/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                }
            );
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || "Failed to delete transactions");
            }
            setTransactions(prev =>
                prev.filter(transaction => transaction._id !== id)
            );

        } catch (error) {
            // console.log("Error deleteting transactions:", error);
            throw error;
        }
    }
    const updateTransaction = async (id, transactionData) => {
        try {
            // setTransactions()
            const response = await fetch(`${import.meta.env.VITE_APP_BASE_URL}/transaction/update/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify(transactionData)
                }
            );
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || "Failed to update transactions");
            }
            setTransactions(prev =>
                prev.map(transaction =>
                    transaction._id === id
                        ? data.updatedTransaction
                        : transaction
                )
            );

        } catch (error) {
            // console.log("Error updating transactions:", error);
            throw error;
        }
    }
    const value = {
        transactions,
        addTransaction,
        deleteTransaction,
        updateTransaction,
        transactionsLoading,
        transactionError,
        getTransactions,
    };

    useEffect(() => {
        if (!loading && user) { getTransactions(); }

        if (!loading && !user) {
            setTransactions([]);
            setTransactionError(null);
            setTransactionsLoading(false);
        }
    }, [user, loading]);


    return (<TransactionContext.Provider value={value}>
        {children}
    </TransactionContext.Provider>);
}