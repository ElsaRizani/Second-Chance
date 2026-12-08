import { Routes, Route, Navigate } from "react-router-dom";
import Adoption from "../pages/Adoption";
import Donations from "../pages/Donations";
import Shelter from "../pages/Shelter";
import Veterinary from "../pages/Veterinary/Veterinary";
import Register from "../pages/Register";
import Login from "../pages/Login";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/Login" replace />} />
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
        element={<ProtectedRoute><Shelter /></ProtectedRoute>}
      />
      <Route
        path="/Veterinary"
        element={<ProtectedRoute><Veterinary /></ProtectedRoute>}
      />
      <Route path="/Register" element={<Register />} />
      <Route path="/Login" element={<Login />} />
    </Routes>
  );
}

export default AppRoutes;