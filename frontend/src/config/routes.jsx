import React from "react";
import * as Pages from "../pages";
import DogDetailsPublic from "../pages/DogDetails";
import DogDetailsStaff from "../pages/Staff/DogDetails";
import AdoptionContractPage from "../pages/Staff/AdoptionContractPage";
import {
  Squares2X2Icon,
  UsersIcon,
  HeartIcon,
  HomeIcon,
  ClipboardDocumentListIcon,
  CurrencyEuroIcon,
  MapPinIcon,
  ClipboardDocumentCheckIcon,
  ArrowDownOnSquareIcon,
  MegaphoneIcon,
  BookmarkSquareIcon,
} from "@heroicons/react/24/outline";

export const INTERNAL_ROLES = ["ADMIN", "SHELTER_MANAGER", "STAFF", "VETERINARIAN"];

export const PUBLIC_PAGES = [
  { path: "/qente/:id", element: <DogDetailsPublic />, hidden: true, },
  { path: "/aplikimet-e-mia/:id", element: <Pages.ApplicationDetails />, protected: true,  hidden: true, },
  { path: "/Adoption", element: <Pages.Adoption />, protected: true, hidden: true, },
  { path: "/Home", name: "Ballina", element: <Pages.Home />, protected: false },
  { path: "/kerko-qen", name: "Qentë", element: <Pages.DogsPublic />, protected: false, },
  { path: "/Raporto", name: "Raporto", element: <Pages.Report />, protected: false, },
  { path: "/raportimet-e-mia", name: "Raportimet e mia", element: <Pages.MyReports />, protected: true, },
  { path: "/aplikimet-e-mia", name: "Aplikimet e Mia", element: <Pages.MyApplications />, protected: true, },
  { path: "/dorezo-qenin", name: "Dorëzo Qen", element: <Pages.Surrender />, protected: true },
  { path: "/profili", element: <Pages.Profile />, protected: true, hidden: true, },
  { path: "/donacionet-publike", name: "Donacionet", element: <Pages.CitizenDonations />, protected: true, },

  // stripe kthen ktu, hidden qe mos me dal ne navbar
  {
    path: "/donations/success",
    name: "Pagesa u krye",
    element: <Pages.DonationSuccess />,
    protected: true,
    hidden: true,
  },
  {
    path: "/donations/cancelled",
    name: "Pagesa u anulua",
    element: <Pages.DonationCancelled />,
    protected: true,
    hidden: true,
  },
  {
    path: "/sponsorships/success",
    name: "Sponsorizimi u krye",
    element: <Pages.DonationSuccess />,
    protected: true,
    hidden: true,
  },
  {
    path: "/sponsorships/cancelled",
    name: "Sponsorizimi u anulua",
    element: <Pages.DonationCancelled />,
    protected: true,
    hidden: true,
  },
  {
    path: "/faturat/:paymentId",
    name: "Fatura",
    element: <Pages.Invoice />,
    protected: true,
    hidden: true,
  },
];

export const INTERNAL_PAGES = [
  {
    path: "/dashboard",
    name: "Dashboard",
    icon: Squares2X2Icon,
    element: <Pages.Dashboard />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF", "VETERINARIAN"],
  },
  {
    path: "/perdoruesit",
    name: "Përdoruesit",
    icon: UsersIcon,
    element: <Pages.Users />,
    roles: ["ADMIN"],
  },
  {
    path: "/perdoruesit/:id",
    element: <Pages.UserDetails />,
    roles: ["ADMIN"],
  },
  {
    path: "/qente",
    name: "Qentë",
    icon: HeartIcon,
    element: <Pages.Dogs />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF", "VETERINARIAN"],
  },
  {
    path: "/qente-staf/:id",
    element: <DogDetailsStaff />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF", "VETERINARIAN"],
  },
  {
    path: "/strehimoret",
    name: "Strehimoret",
    icon: HomeIcon,
    element: <Pages.Shelters />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/strehimoret/:id",
    element: <Pages.DetailsPage endpoint="/shelters" title="Detajet e Strehimores" listPath="/strehimoret" />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/mjetet/:id",
    element: <Pages.DetailsPage endpoint="/tools" title="Detajet e Mjetit" listPath="/strehimoret" />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/raportimet",
    name: "Raportimet",
    icon: MapPinIcon,
    element: <Pages.Reports />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF", "VETERINARIAN"],
  },
  {
    path: "/adoptimet",
    name: "Adoptimet",
    icon: ClipboardDocumentCheckIcon,
    element: <Pages.Adoptions />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },

  {
    path: "/dorezimet",
    name: "Dorëzimet",
    icon: ArrowDownOnSquareIcon,
    element: <Pages.Surrenders />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/financat",
    name: "Financat",
    icon: CurrencyEuroIcon,
    element: <Pages.Finance />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/njoftimet",
    name: "Njoftimet",
    icon: MegaphoneIcon,
    element: <Pages.Announcements />,
    roles: ["ADMIN"],
  },
  {
    path: "/veterinari",
    name: "Veterinaria",
    icon: ClipboardDocumentListIcon,
    element: <Pages.Veterinary />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF", "VETERINARIAN"],
  },
  {
    path: "/adoptimet/:id",
    element: <Pages.ApplicationDetails />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/adoptimet/:id/kontrata",
    element: <AdoptionContractPage />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/auditlogs",
    name: "Audit Logs",
    icon: BookmarkSquareIcon,
    element: <Pages.AuditLogs />,
    roles: ["ADMIN"],
  },
];