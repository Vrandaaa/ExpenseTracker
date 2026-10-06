import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../Context/AuthContext";
import  Loading from "../components/Loading" 

const ProtectedRoute = () => {

    const { loading, user } = useContext(AuthContext);


    if (loading) {
        return <Loading/>;
    }

    return user
        ? <Outlet />
        : <Navigate to="/" replace />;

}

export default ProtectedRoute;