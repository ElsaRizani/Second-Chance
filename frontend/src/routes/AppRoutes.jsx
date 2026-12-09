import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import GuestLayout from "../layouts/GuestLayout";

import Dogs from "../pages/Dogs";
import Report from "../pages/Citizen/Report";
import Home from "../pages/Citizen/Home";
import MyReports from "../pages/Citizen/MyReports";
import Profile from "../pages/Citizen/Profile";
import CitizenDonations from "../pages/Citizen/Donations";
import Surrender from "../pages/Citizen/Surrender";

import ManagerShelter from "../pages/Manager/ManagerShelter";
import ManagerReports from "../pages/Manager/ManagerReports";
import CapturedDogs from "../pages/Manager/CapturedDogs";
import ShelterDogs from "../pages/Manager/ShelterDogs";
import ManagerDonations from "../pages/Manager/ManagerDonations";
import Supplies from "../pages/Manager/Supplies";
import SurrenderedDogs from "../pages/Manager/SurrenderedDogs";

import AdminDashboard from "../pages/Admin/AdminDashboard";
import AdminUsers from "../pages/Admin/AdminUsers";
import AdminShelters from "../pages/Admin/AdminShelters";
import AdminReports from "../pages/Admin/AdminReports";
import AdminDogs from "../pages/Admin/AdminDogs";
import AdminFinance from "../pages/Admin/AdminFinance";
import AdminAdoptions from "../pages/Admin/AdminAdoptions";

import Register from "../pages/Register";
import Login from "../pages/Login";

import Adoption from "../pages/Adoption";
import Donations from "../pages/Donations";
import Shelter from "../pages/Shelter";
import Veterinary from "../pages/Veterinary/Veterinary";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/Home" replace />} />

      <Route element={<GuestLayout />}>
        <Route path="/Home" element={<Home />} />
        <Route path="/Qente" element={<Dogs />} />
        <Route path="/Raporto" element={<Report />} />
        {/* qytetari */}
        <Route element={<ProtectedRoute roles={["CITIZEN"]}><Outlet /></ProtectedRoute>}>
          <Route path="/raportimet-e-mia" element={<MyReports />} />
          <Route path="/profili" element={<Profile />} />
          <Route path="/donacionet" element={<CitizenDonations />} />
          <Route path="/dorezo" element={<Surrender />} />
        </Route>

        {/* menaxheri */}
        <Route element={<ProtectedRoute roles={["SHELTER_MANAGER"]}><Outlet /></ProtectedRoute>}>
          <Route path="/menaxher/strehimorja" element={<ManagerShelter />} />
          <Route path="/menaxher/raportimet" element={<ManagerReports />} />
          <Route path="/menaxher/qente-e-kapur" element={<CapturedDogs />} />
          <Route path="/menaxher/qente-e-dorezuar" element={<SurrenderedDogs />} />
          <Route path="/menaxher/qente" element={<ShelterDogs />} />
          <Route path="/menaxher/donacionet" element={<ManagerDonations />} />
          <Route path="/menaxher/mjetet" element={<Supplies />} />
        </Route>

        {/* admini */}
        <Route element={<ProtectedRoute roles={["ADMIN"]}><Outlet /></ProtectedRoute>}>
          <Route path="/admin/paneli" element={<AdminDashboard />} />
          <Route path="/admin/perdoruesit" element={<AdminUsers />} />
          <Route path="/admin/strehimoret" element={<AdminShelters />} />
          <Route path="/admin/raportimet" element={<AdminReports />} />
          <Route path="/admin/qente" element={<AdminDogs />} />
          <Route path="/admin/donacionet" element={<AdminFinance />} />
          <Route path="/admin/adoptimet" element={<AdminAdoptions />} />
        </Route>
      </Route>

      <Route path="/Login" element={<Login />} />
      <Route path="/Register" element={<Register />} />

      <Route
        path="/Adoption"
        element={<ProtectedRoute roles={["CITIZEN"]}><Adoption /></ProtectedRoute>}
      />
      <Route
        path="/Donations"
        element={<ProtectedRoute><Donations /></ProtectedRoute>}
      />
      <Route
        path="/Shelter"
        element={
          <ProtectedRoute roles={["SHELTER_MANAGER"]}>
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