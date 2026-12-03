import { Outlet, Link, useLocation } from 'react-router-dom';

export default function Layout() {
  const location = useLocation();

  const getLinkClass = (path) => {
    return location.pathname.startsWith(path)
      ? "block px-4 py-3 rounded-lg bg-indigo-600 text-white font-medium"
      : "block px-4 py-3 rounded-lg text-gray-300 hover:bg-slate-800 hover:text-white transition-colors";
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-slate-900 flex flex-col shadow-xl">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white tracking-wider">Second-Chance</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Modules</p>
          <Link to="/adoption" className={getLinkClass('/adoption')}>Adoption</Link>
          <Link to="/donations" className={getLinkClass('/donations')}>Donations</Link>
          <Link to="/veterinary" className={getLinkClass('/veterinary')}>Veterinary</Link>
          <Link to="/shelter" className={getLinkClass('/shelter')}>Shelter & Rescue</Link>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800">Dashboard</h2>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">Admin User</span>
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">A</div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <Outlet /> 
        </div>
      </main>
    </div>
  );
}