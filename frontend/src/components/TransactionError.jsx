import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import "./TransactionError.css";

const TransactionError = ({ message, onRetry }) => {
    return (
        <div className="transaction-error">
            <div className="transaction-error-card">

                <div className="transaction-error-icon">
                    <FiAlertTriangle size={30} />
                </div>

                <h2>Unable to load transactions</h2>

                <p className="transaction-error-description">
                    We couldn't load your transactions right now.
                    Please check your connection and try again.
                </p>

                {message && (
                    <p className="transaction-error-message">
                        {message}
                    </p>
                )}

                <button
                    className="transaction-error-button"
                    onClick={onRetry}
                >
                    <FiRefreshCw size={16} />
                    Try Again
                </button>
            </div>
        </div>
    );
};

export default TransactionError;
