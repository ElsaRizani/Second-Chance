import { Navigate } from "react-router-dom";
import { useAuth } from "../useAuth";

export default function ProtectedRoute({ children, roles }) {
    const { user, loading, error } = useAuth();

    if (loading) {
        return <p role="status">Checking your session...</p>;
    }

    if (error) {
        return <p role="alert">Could not verify your session: {error.message}</p>;
    }

    if (!user) {
        return <Navigate to="/Login" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/Home" replace />;
    }

    return children;
}