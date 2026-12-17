import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../Context/AuthContext";
import Loading from "../components/Loading"
import ErrorState from "../components/ErrorState"


const ProtectedRoute = () => {

    const { loading, user, authError, checkAuth } = useContext(AuthContext);


    if (loading) {
        return <Loading />;
    }

    if (authError) {
        return (
            <ErrorState title="Unable to verify your session" description="We couldn't connect to the server to verify your login." message={authError} onRetry={checkAuth} />
        );
    }

    return user
        ? <Outlet />
        : <Navigate to="/" replace />;

}

export default ProtectedRoute;