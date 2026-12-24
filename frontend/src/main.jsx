import { createRoot } from 'react-dom/client'
import './index.css'
// import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import TransactionContextProvider from './Context/TransactionContext.jsx'
import AuthContextProvider from './Context/AuthContext.jsx'
createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <AuthContextProvider>
            <TransactionContextProvider>
                <App />
                {/* <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    newestOnTop
                /> */}
            </TransactionContextProvider>
        </AuthContextProvider>
    </BrowserRouter>
)