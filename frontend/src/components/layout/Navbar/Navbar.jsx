import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Button from "../../common/Buttons/Button";
import { useAuth } from "../../../useAuth";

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

export default function Navbar() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const links = user?.role === "CITIZEN" ? citizenLinks : guestLinks;

  async function handleSignOut() {
    setLogoutError("");

    try {
      await signOut();
      navigate("/Home", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <div className="w-full px-5">
      <nav className="flex min-h-16 items-center justify-between gap-4">
        <NavLink to="/Home" className="text-xl font-bold text-[#6B5738]">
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
            <button type="button" onClick={handleSignOut}>
              Dil
            </button>
          </div>
        ) : (
          <Button to="/Login">Kyçu</Button>
        )}
      </nav>

      {logoutError && <p role="alert">{logoutError}</p>}
    </div>
  );
}