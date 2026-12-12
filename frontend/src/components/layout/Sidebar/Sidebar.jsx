import { NavLink } from "react-router-dom";
import { useAuth } from "../../../useAuth";
import { INTERNAL_PAGES, INTERNAL_ROLES } from "../../../config/routes";

const Sidebar = () => {
  const { user } = useAuth();

  if (!user || !INTERNAL_ROLES.includes(user.role)) return null;

  const allowedPages = INTERNAL_PAGES.filter(page =>
    page.roles && page.roles.includes(user.role) && page.name
  );
  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-20 items-center px-6">
        <h1 className="text-2xl font-bold text-blue-500">Second Chance</h1>
      </div>

      <nav className="flex-1 px-4 py-6">
        <div className="space-y-2">
          {allowedPages.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm font-medium transition-colors ${isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;