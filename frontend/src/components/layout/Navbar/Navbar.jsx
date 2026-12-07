import logo from "../../../assets/react.svg";
import Button from "../../common/Buttons/Button";
import { NavLink } from "react-router-dom";
import { useState, useEffect } from "react";

const Navbar = () => {
  const links = [
    { name: "Home", path: "/home" },
    { name: "Raporto", path: "/raporto" },
    { name: "Adopto", path: "/qente" },
  ];

  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <div className="m-5 w-screen">
      <nav className="h-16 bg-white border-b border-[#E7D9BF] flex justify-between items-center">
        <div className="logo">
          <img src={logo} alt="Logo" width={50} height={50} />
        </div>

        <div className="m-3">
          <ul className="flex gap-25">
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

        <div>{!user && <Button to="/login">Kyçu</Button>}</div>
      </nav>
    </div>
  );
};

export default Navbar;
