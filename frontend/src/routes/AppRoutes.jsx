import { Routes, Route, Navigate } from "react-router-dom";   
import Adoption from "../pages/Adoption";
import Donations from "../pages/Donations";
import Shelter from "../pages/Shelter";
import Veterinary from "../pages/Veterinary/Veterinary";
import Register from "../pages/Register";
import Login from "../pages/Login";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/Login" replace />} />  
      <Route path="/Adoption" element={<Adoption />} />
      <Route path="/Donations" element={<Donations />} />
      <Route path="/Shelter" element={<Shelter />} />
      <Route path="/Veterinary" element={<Veterinary />} />
      <Route path="/Register" element={<Register />} />
      <Route path="/Login" element={<Login />} />
    </Routes>
  );
}

export default AppRoutes;