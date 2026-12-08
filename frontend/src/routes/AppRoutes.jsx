import { Routes, Route, Navigate } from "react-router-dom";
import GuestLayout from "../layouts/GuestLayout";
import Dogs from "../pages/Dogs";
import Report from "../pages/Citizen/Report";
import Home from "../pages/Citizen/Home";
import MyReports from "../pages/Citizen/MyReports";
import Profile from "../pages/Citizen/Profile";
import Adoption from "../pages/Adoption";
import CitizenDonations from "../pages/Citizen/Donations";
import Donations from "../pages/Donations";
import Shelter from "../pages/Shelter";
import Veterinary from "../pages/Veterinary/Veterinary";
import Register from "../pages/Register";
import Login from "../pages/Login";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* Hyrja: hapet Ballina */}
      <Route path="/" element={<Navigate to="/Home" replace />} />

      {/* Faqet me navbar (mysafir + qytetar) */}
      <Route element={<GuestLayout />}>
        <Route path="/Home" element={<Home />} />
        <Route path="/Qente" element={<Dogs />} />
        <Route path="/Raporto" element={<Report />} />
        <Route path="/raportimet-e-mia" element={<MyReports />} />
        <Route path="/profili" element={<Profile />} />
        <Route path="/donacionet" element={<CitizenDonations />} />
      </Route>

      {/* Login dhe Register, pa navbar */}
      <Route path="/Login" element={<Login />} />
      <Route path="/Register" element={<Register />} />

      <Route
        path="/Adoption"
        element={<ProtectedRoute><Adoption /></ProtectedRoute>}
      />
      <Route
        path="/Donations"
        element={<ProtectedRoute><Donations /></ProtectedRoute>}
      />
      <Route
        path="/Shelter"
        element={
          <ProtectedRoute roles={["ADMIN", "STAFF"]}>
            <Shelter />
          </ProtectedRoute>
        }
      />
      <Route
        path="/Veterinary"
        element={
          <ProtectedRoute roles={["ADMIN", "STAFF"]}>
            <Veterinary />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default AppRoutes;