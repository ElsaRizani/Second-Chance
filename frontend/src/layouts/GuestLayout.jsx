import { useState } from "react";
import { NavLink, Link, Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar/Navbar";

export default function GuestLayout() {
  return (
    <div className="min-h-screen flex bg-[#FAF7F1]">
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E7D9BF] flex items-center gap-4">
          <Navbar />
        </header>

        <main className="flex flex-1 p-4 md:p-8 justify-center">
          <Outlet />
        </main>

        <footer></footer>
      </div>
    </div>
  );
}
