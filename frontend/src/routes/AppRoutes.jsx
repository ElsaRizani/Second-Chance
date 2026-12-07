import { Routes, Route, Navigate } from "react-router-dom";
import GuestLayout from "../layouts/GuestLayout";
import Dogs from "../pages/Dogs";
import Report from "../pages/Citizen/Report";
import Adoption from "../pages/Adoption";
import Donations from "../pages/Donations";
import Shelter from "../pages/Shelter";
import Veterinary from "../pages/Veterinary/Veterinary";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Home from "../pages/Citizen/Home";

function AppRoutes() {
  return (
    <Routes>
      {/* Hyrja: mysafiri hap faqen e qenve */}
      <Route path="/" element={<Navigate to="/Qente" replace />} />

      {/* Faqet e mysafirit, brenda sidebar-it */}
      <Route element={<GuestLayout />}>
        <Route path="/Qente" element={<Dogs />} />
        <Route path="/Raporto" element={<Report />} />
        <Route path="/Home" element={<Home />} />
      </Route>

      {/* Login dhe Register, pa sidebar */}
      <Route path="/Login" element={<Login />} />
      <Route path="/Register" element={<Register />} />

      {/* Faqet e kolegut */}
      <Route path="/Adoption" element={<Adoption />} />
      <Route path="/Donations" element={<Donations />} />
      <Route path="/Shelter" element={<Shelter />} />
      <Route path="/Veterinary" element={<Veterinary />} />
    </Routes>
  );
}

export default AppRoutes;
