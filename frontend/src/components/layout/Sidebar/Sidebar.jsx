import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../useAuth";
import { INTERNAL_PAGES, INTERNAL_ROLES } from "../../../config/routes";
import { useState } from "react";
import { ArrowRightStartOnRectangleIcon } from "@heroicons/react/24/outline";
import ConfirmDialog from "../../common/Dialogs/ConfirmDialog";

const Sidebar = () => {
  const { user, signOut, clearStoredUser } = useAuth();
  const navigate = useNavigate();

  const [logoutError, setLogoutError] = useState("");
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  if (!user || !INTERNAL_ROLES.includes(user.role)) return null;

  const isManager = user.jobTitle === "SHELTER_MANAGER";

  const allowedPages = INTERNAL_PAGES.filter((page) => {
    if (!page.roles || !page.name) return false;

    if (isManager) {
      const managerPages = [
        "/dashboard",
        "/qente",
        "/raportimet",
        "/adoptimet",
        "/dorezimet",
        "/strehimoret",
        "/financat",
        "/veterinari",
      ];
      return managerPages.includes(page.path);
    }

    return page.roles.includes(user.role);
  });

  async function handleSignOut() {
    setLogoutError("");
    
    try {
      await signOut();
      clearStoredUser();
      setIsLogoutConfirmOpen(false);
      navigate("/Home", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-20 items-center px-6">
        <h1 className="text-2xl font-bold text-[#6B5738]">Second Chance</h1>
      </div>

      <nav className="flex-1 px-4 py-6 flex flex-col justify-between">
        <div className="space-y-2">
          {allowedPages.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${isActive ? "bg-[#F3ECDF] text-[#6B5738]" : "text-gray-600 hover:bg-[#F3ECDF] hover:text-[#6B5738]"}`}>
                {Icon && <Icon className="h-5 w-5 shrink-0" />}
                <span>
                  {link.path === "/strehimoret" && isManager
                    ? "Inventari"
                    : link.name}
                </span>
              </NavLink>
            );
          })}
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => setIsLogoutConfirmOpen(true)}
            className="cursor-pointer rounded-lg border border-[#C8AD7F] px-4 py-2 text-sm font-semibold text-[#6B5738] transition hover:bg-[#FAF7F1] w-full flex gap-2 items-center justify-center"
          >
            <span>Dil</span>
            <ArrowRightStartOnRectangleIcon className="h-6 w-6" />
          </button>

          {logoutError && (
            <p className="mt-2 text-sm text-red-500">{logoutError}</p>
          )}
        </div>
      </nav>

      <ConfirmDialog
        open={isLogoutConfirmOpen}
        title="Dil nga llogaria?"
        message="A je i sigurt që dëshiron të dalësh nga llogaria jote?"
        confirmLabel="Po, dil"
        cancelLabel="Anulo"
        danger={true}
        onConfirm={handleSignOut}
        onCancel={() => setIsLogoutConfirmOpen(false)}
      />
    </aside>
    
  );
};

export default Sidebar;