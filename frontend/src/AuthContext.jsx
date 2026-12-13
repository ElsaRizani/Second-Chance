import { useEffect, useMemo, useState } from "react";
import { AuthContext } from "./useAuth";
import { getCurrentUser, logout as logoutRequest } from "./services/authService";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let active = true;

        getCurrentUser()
            .then((currentUser) => {
                if (active) {
                    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

                    const safeUser = {
                        ...currentUser,
                        jobTitle: currentUser.jobTitle || savedUser.jobTitle
                    };

                    setUser(safeUser);
                }
            })
            .catch((loadError) => {
                if (active) setError(loadError);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    async function signOut() {
        await logoutRequest();
        setUser(null);
        setError(null);
    }

    const value = useMemo(
        () => ({ user, setUser, loading, error, signOut }),
        [user, loading, error],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}