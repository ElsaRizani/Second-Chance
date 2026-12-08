import logo from "../../../assets/react.svg";
import Button from "../../common/Buttons/Button";
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { getCurrentUser, logout, getRoleKey } from "../../../services/authService"; // ✏️ u shtua getRoleKey

// Opsionet qe sheh mysafiri (pa llogari)
const guestLinks = [
  { name: "Ballina", path: "/home" },
  { name: "Raporto", path: "/raporto" },
  { name: "Adopto", path: "/qente" },
];

// Opsionet sipas rolit.
// Celesat: CITIZEN / ADMIN (nga RoleEnum) ose SHELTER_MANAGER / VETERINARIAN (nga JobTitleEnum per stafin)
const linksByRole = {
  CITIZEN: [
    ...guestLinks,
    { name: "Raportimet e mia", path: "/raportimet-e-mia" },
        { name: "Dorëzo një qen", path: "/dorezo" },
    { name: "Donacionet", path: "/donacionet" },
    { name: "Profili im", path: "/profili" },
  ],

  SHELTER_MANAGER: [
    { name: "Strehimorja", path: "/menaxher/strehimorja" },
    { name: "Raportimet", path: "/menaxher/raportimet" },
    { name: "Qentë e kapur", path: "/menaxher/qente-e-kapur" },
        { name: "Qentë e dorëzuar", path: "/menaxher/qente-e-dorezuar" },
    { name: "Qentë", path: "/menaxher/qente" },
    { name: "Donacionet", path: "/menaxher/donacionet" },
    { name: "Mjetet", path: "/menaxher/mjetet" },
  ],

  // VETERINARIAN: [...],
  // ADMIN: [...],
};

const Navbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser());

  const links = user ? linksByRole[getRoleKey(user)] ?? guestLinks : guestLinks;

  const handleLogout = () => {
    logout();
    setUser(null);
    navigate("/home");
  };

  return (
    <div className="m-5 w-screen">
      <nav className="h-16 bg-white border-b border-[#E7D9BF] flex justify-between items-center">
        <div className="logo">
          <img src={logo} alt="Logo" width={50} height={50} />
        </div>

        <div className="m-3">
          <ul className="flex gap-8">
            {links.map((link) => (
              <li key={link.path} className="links">
                <NavLink
                  to={link.path}
                  className={({ isActive }) => (isActive ? "active-link" : "")}
                >
                  {link.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="hidden md:block text-sm text-gray-600">
                {user.fullName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-[#C8AD7F] px-4 py-2 text-sm font-semibold text-[#6B5738] hover:bg-[#FAF7F1] transition"
              >
                Dil
              </button>
            </>
          ) : (
            <Button to="/login">Kyçu</Button>
          )}
        </div>
      </nav>
    </div>
  );
};

export default Navbar;