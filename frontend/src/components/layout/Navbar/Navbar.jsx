import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Button from "../../common/Buttons/Button";
import ConfirmDialog from "../../common/Dialogs/ConfirmDialog";
import { useAuth } from "../../../useAuth";
import { clearStoredUser } from "../../../services/authService";
import { getNavLinksForRole, getHomeRoute } from "../../../config/rbac";

export default function Navbar() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  //get links from rbac.js
  const links = getNavLinksForRole(user);
  const homePath = getHomeRoute(user);

  useEffect(() => {
    if (!loading && !user) clearStoredUser();
  }, [loading, user]);

  async function handleSignOut() {
    setConfirmOpen(false);
    setLogoutError("");

    try {
      await signOut();
      clearStoredUser();
      navigate("/Home", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <div className="w-full px-5">
      <nav className="flex min-h-16 items-center justify-between gap-4">
        <NavLink to={homePath} className="text-xl font-bold text-[#6B5738]">
          Second Chance
        </NavLink>

        <ul className="flex flex-wrap items-center gap-2">
          {links.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm ${isActive
                    ? "bg-[#F3ECDF] text-[#6B5738]"
                    : "text-gray-600 hover:bg-[#F3ECDF]"
                  }`
                }
              >
                {link.name}
              </NavLink>
            </li>
          ))}
        </ul>

        {loading ? (
          <span role="status">Duke kontrolluar sesionin...</span>
        ) : user ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-gray-600 md:block">
              {user.fullName}
            </span>
            <button type="button" onClick={() => setConfirmOpen(true)}>
              Dil
            </button>
          </div>
        ) : (
          <Button to="/Login">Kyçu</Button>
        )}
      </nav>

      {logoutError && <p role="alert">{logoutError}</p>}

      <ConfirmDialog
        open={confirmOpen}
        title="A je i sigurt që do të çkyçesh?"
        message="Do të duhet të kyçesh përsëri për të vazhduar."
        confirmLabel="Po, çkyçu"
        onConfirm={handleSignOut}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}