import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Button from "../../common/Buttons/Button";
import { useAuth } from "../../../useAuth";
import { clearStoredUser } from "../../../services/authService";
import { PUBLIC_PAGES } from "../../../config/routes";
import profilePicture from "../../../assets/profilePicture.jpg";

export default function Navbar() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const visiblePages = PUBLIC_PAGES.filter((link) => {
    if (link.hidden) return false;
    if (loading) return !link.protected;

    if (loading) return !link.protected;
    if (!user) return !link.protected;

    return true;
  });

  useEffect(() => {
    if (!loading && !user) clearStoredUser();
  }, [loading, user]);

  return (
    <div className="w-full px-5">
      <nav className="flex min-h-16 items-center justify-between gap-4">
        <NavLink to="/Home" className="text-xl font-bold text-[#6B5738]">
          Second Chance
        </NavLink>

        <ul className="flex flex-wrap items-center gap-2">
          {visiblePages.map((link) => (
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

            <NavLink to="/profili">
              <img
                src={profilePicture}
                alt="Profile Picture"
                width={35}
                height={35}
                className="profilePic"
              />
            </NavLink>
          </div>
        ) : (
          <Button to="/Login">Kyçu</Button>
        )}
      </nav>
    </div>
  );
}
