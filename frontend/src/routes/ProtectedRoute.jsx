import { Navigate } from "react-router-dom";
import { useAuth } from "../useAuth";
import { getRoleKey, getStoredUser } from "../services/authService";

// roles pranon edhe jobTitle (psh SHELTER_MANAGER)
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

    const stored = getStoredUser();
    const jobTitle = user.jobTitle ?? (stored?.id === user.id ? stored?.jobTitle : null);
    const roleKey = getRoleKey({ ...user, jobTitle });

    if (roles && !roles.includes(user.role) && !roles.includes(roleKey)) {
        return <Navigate to="/Home" replace />;
    }

    return children;
}
