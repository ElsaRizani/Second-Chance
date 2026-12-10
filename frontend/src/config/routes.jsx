import React from "react";
import * as Pages from "../pages";

export const INTERNAL_ROLES = ["ADMIN", "SHELTER_MANAGER", "STAFF"];

export const INTERNAL_PAGES = [
  { path: "/paneli", name: "Paneli", element: <Pages.Dashboard /> },
  { path: "/perdoruesit", name: "Përdoruesit", element: <Pages.Users /> },
  { path: "/qente", name: "Qentë", element: <Pages.Dogs /> },
  { path: "/strehimoret", name: "Strehimoret", element: <Pages.Shelters /> },
  { path: "/raportimet", name: "Raportimet", element: <Pages.Reports /> },
  { path: "/financat", name: "Financat", element: <Pages.Finance /> },
  { path: "/adoptimet", name: "Adoptimet", element: <Pages.Adoptions /> },
  { path: "/veterinari", name: "Veterinari", element: <Pages.Veterinary /> },
];

export const PUBLIC_PAGES = [
    { path: "/Home", name: "Ballina", element: <Pages.Home /> },
    { path: "/Qente", name: "Qentë", element: <Pages.Dogs /> },
    { path: "/Raporto", name: "Raporto", element: <Pages.Report /> },
    { path: "/raportimet-e-mia", name: "Raportimet e mia", element: <Pages.MyReports />, protected: true },
    { path: "/profili", name: "Profili im", element: <Pages.Profile />, protected: true },
    { path: "/donacionet-publike", name: "Donacionet", element: <Pages.CitizenDonations />, protected: true },
];