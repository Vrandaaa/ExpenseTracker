import React from "react";
import "./Loading.css";

const Loading = ({ message = "Loading..." }) => {
    return (
        <div className="loading">
            <div className="loadingContent">
                <div className="loadingSpinner"></div>
                <p>{message}</p>
            </div>
        </div>
    );
};

export default Loading;