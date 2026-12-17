import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import "./ErrorState.css";

const ErrorState = ({
    title = "Something went wrong",
    description = "We couldn't load the page right now. Please check your connection and try again.",
    message,
    onRetry,
}) => {
    return (
        <div className="error">
            <div className="error-card">
                <div className="error-icon">
                    <FiAlertTriangle size={30} />
                </div>

                <h2>{title}</h2>

                <p className="error-description">
                    {description}
                </p>

                {message && (
                    <p className="error-message">
                        {message}
                    </p>
                )}

                <button
                    type="button"
                    className="error-button"
                    onClick={onRetry}
                    disabled={!onRetry}
                >
                    <FiRefreshCw size={16} />
                    Try Again
                </button>
            </div>
        </div>
    );
};

export default ErrorState;
