import React from "react";
import * as Pages from "../pages";
import DogDetailsPublic from "../pages/DogDetails";
import DogDetailsStaff from "../pages/Staff/DogDetails";

export const INTERNAL_ROLES = ["ADMIN", "SHELTER_MANAGER", "STAFF"];

export const PUBLIC_PAGES = [
  {
    path: "/qente/:id",
    element: <DogDetailsPublic />
  },
  {
    path: "/aplikimet-e-mia/:id",
    element: <Pages.ApplicationDetails />,
    protected: true
  },
  {
    path: "/qente/:id",
    element: <Pages.DogDetails />
  },
  {
    path: "/Adoption",
    element: <Pages.Adoption />,
    protected: true
  },
  {
    path: "/Home",
    name: "Ballina",
    element: <Pages.Home />,
    protected: false
  },
  {
    path: "/kerko-qen",
    name: "Qentë",
    element: <Pages.DogsPublic />,
    protected: false,
  },
  {
    path: "/Raporto",
    name: "Raporto",
    element: <Pages.Report />,
    protected: false,
  },
  {
    path: "/raportimet-e-mia",
    name: "Raportimet e mia",
    element: <Pages.MyReports />,
    protected: true,
  },
  {
    path: "/aplikimet-e-mia",
    name: "Aplikimet e Mia",
    element: <Pages.MyApplications />,
    protected: true
  },
  {
    path: "/profili",
    element: <Pages.Profile />,
    protected: true,
  },
  {
    path: "/donacionet-publike",
    name: "Donacionet",
    element: <Pages.CitizenDonations />,
    protected: true,
  },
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
];
export const INTERNAL_PAGES = [
  {
    path: "/dashboard",
    name: "Dashboard",
    element: <Pages.Dashboard />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF"],
  },
  {
    path: "/perdoruesit",
    name: "Përdoruesit",
    element: <Pages.Users />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/perdoruesit/:id",
    element: <Pages.UserDetails />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/qente",
    name: "Qentë",
    element: <Pages.Dogs />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF"],
  },
  {
    path: "/qente-staf/:id",
    element: <Pages.DetailsPage endpoint="/dogs" title="Detajet e Qenit" listPath="/qente" />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF"],
  },
  {
    path: "/strehimoret",
    name: "Strehimoret",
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
    element: <Pages.Reports />,
    roles: ["ADMIN", "SHELTER_MANAGER", "STAFF"],
  },
  {
    path: "/adoptimet",
    name: "Adoptimet",
    element: <Pages.Adoptions />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/dorezimet",
    name: "Dorëzimet",
    element: <Pages.Surrenders />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
  {
    path: "/financat",
    name: "Financat",
    element: <Pages.Finance />,
    roles: ["ADMIN"],
  },
  {
    path: "/veterinari",
    name: "Veterinari",
    element: <Pages.Veterinary />,
    roles: ["ADMIN", "STAFF"],
  },
  {
    path: "/adoptimet/:id",
    element: <Pages.ApplicationDetails />,
    roles: ["ADMIN", "SHELTER_MANAGER"],
  },
];
