import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Button from "../../common/Buttons/Button";
import ConfirmDialog from "../../common/Dialogs/ConfirmDialog";
import { useAuth } from "../../../useAuth";
import { getRoleKey, getStoredUser, clearStoredUser } from "../../../services/authService";

const guestLinks = [
  { name: "Ballina", path: "/Home" },
  { name: "Raporto", path: "/Raporto" },
  { name: "Qentë", path: "/Qente" },
];

const citizenLinks = [
  ...guestLinks,
  { name: "Raportimet e mia", path: "/raportimet-e-mia" },
  { name: "Donacionet", path: "/donacionet" },
  { name: "Profili im", path: "/profili" },
];

const linksByRole = {
  CITIZEN: [...citizenLinks, { name: "Dorëzo një qen", path: "/dorezo" }],
  SHELTER_MANAGER: [
    { name: "Strehimorja", path: "/menaxher/strehimorja" },
    { name: "Raportimet", path: "/menaxher/raportimet" },
    { name: "Qentë e kapur", path: "/menaxher/qente-e-kapur" },
    { name: "Qentë e dorëzuar", path: "/menaxher/qente-e-dorezuar" },
    { name: "Qentë", path: "/menaxher/qente" },
    { name: "Donacionet", path: "/menaxher/donacionet" },
    { name: "Mjetet", path: "/menaxher/mjetet" },
  ],
  ADMIN: [
    { name: "Paneli", path: "/admin/paneli" },
    { name: "Përdoruesit", path: "/admin/perdoruesit" },
    { name: "Strehimoret", path: "/admin/strehimoret" },
    { name: "Raportimet", path: "/admin/raportimet" },
    { name: "Qentë", path: "/admin/qente" },
    { name: "Donacionet", path: "/admin/donacionet" },
    { name: "Adoptimet", path: "/admin/adoptimet" },
  ],
};

// logo e qon secilin te faqja e vet kryesore
const homeByRole = {
  ADMIN: "/admin/paneli",
  SHELTER_MANAGER: "/menaxher/strehimorja",
};

export default function Navbar() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const stored = getStoredUser();
  const jobTitle = user?.jobTitle ?? (stored?.id === user?.id ? stored?.jobTitle : null);
  const roleKey = getRoleKey(user ? { ...user, jobTitle } : null);
  const links = linksByRole[roleKey] ?? guestLinks;
  const homePath = homeByRole[roleKey] ?? "/Home";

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