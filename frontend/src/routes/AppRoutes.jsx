import { Routes, Route } from "react-router-dom";
import Adoption from "../pages/Adoption";
import Donations from "../pages/Donations";
import Shelter from "../pages/Shelter";
import Veterinary from "../pages/Veterinary/Veterinary";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Adoption />} />
      <Route path="/Adoption" element={<Adoption />} />
      <Route path="/Donations" element={<Donations />} />
      <Route path="/Shelter" element={<Shelter />} />
      <Route path="/Veterinary" element={<Veterinary />} />
    </Routes>
  );
}

export default AppRoutes;
