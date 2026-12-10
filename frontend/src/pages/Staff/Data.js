// te dhena statike deri sa te lidhet me backend

export const shelters = [
  { id: 1, name: "Strehimorja Prishtinë", municipality: "Prishtinë", manager: "Arben Krasniqi", capacity: 30, dogCount: 27 },
  { id: 2, name: "Strehimorja Prizren", municipality: "Prizren", manager: "Vlora Hoxha", capacity: 20, dogCount: 8 },
];

export const users = [
  { id: 1, fullName: "Admin", email: "admin@secondchance.org", role: "ADMIN", createdAt: "01.11.2026" },
  { id: 2, fullName: "Arben Krasniqi", email: "arben@secondchance.org", role: "STAFF", createdAt: "02.11.2026" },
  { id: 3, fullName: "Vlora Hoxha", email: "vlora@secondchance.org", role: "STAFF", createdAt: "03.11.2026" },
  { id: 4, fullName: "Drita Gashi", email: "drita@gmail.com", role: "CITIZEN", createdAt: "10.11.2026" },
  { id: 5, fullName: "Blerim Rexhepi", email: "blerim@gmail.com", role: "CITIZEN", createdAt: "15.11.2026" },
];

export const citizens = [
  { id: 1, fullName: "Drita Gashi", email: "drita@gmail.com", phone: "044 111 222", city: "Prishtinë", reports: 2, donations: 2 },
  { id: 2, fullName: "Blerim Rexhepi", email: "blerim@gmail.com", phone: "049 333 444", city: "Prizren", reports: 1, donations: 1 },
];

export const staff = [
  { id: 1, fullName: "Arben Krasniqi", email: "arben@secondchance.org", jobTitle: "SHELTER_MANAGER", shelter: "Strehimorja Prishtinë" },
  { id: 2, fullName: "Vlora Hoxha", email: "vlora@secondchance.org", jobTitle: "VETERINARIAN", shelter: "Strehimorja Prizren" },
];

export const tools = [
  { id: 1, type: "Kafaz", stock: 5, inShelters: 10 },
  { id: 2, type: "Qafore", stock: 20, inShelters: 30 },
  { id: 3, type: "Ushqim", stock: 0, inShelters: 12 },
];

export const reports = [
  { id: 3, location: "Qendra, Prishtinë", reporter: "Drita Gashi", date: "08.12.2026", status: "OPEN" },
  { id: 2, location: "Parku, Prizren", reporter: "Blerim Rexhepi", date: "05.12.2026", status: "CAPTURED" },
  { id: 1, location: "Ulpiana, Prishtinë", reporter: "Drita Gashi", date: "01.12.2026", status: "CLOSED" },
];

export const capturedDogs = [
  { id: 2, location: "Parku, Prizren", date: "06.12.2026", capturedBy: "Vlora Hoxha", shelter: "Strehimorja Prizren", registered: false },
  { id: 1, location: "Ulpiana, Prishtinë", date: "02.12.2026", capturedBy: "Arben Krasniqi", shelter: "Strehimorja Prishtinë", registered: true },
];

export const surrenderedDogs = [
  { id: 2, surrenderedBy: "Blerim Rexhepi", reason: "Nuk ka kohë", date: "07.12.2026", shelter: "Strehimorja Prizren", registered: false },
  { id: 1, surrenderedBy: "Drita Gashi", reason: "Ndërroi banesë", date: "28.11.2026", shelter: "Strehimorja Prishtinë", registered: true },
];

export const dogs = [
  { id: 3, name: "Bobi", breed: "Përzier", age: 2, shelter: "Strehimorja Prishtinë", health: "Mirë", status: "IN_SHELTER" },
  { id: 2, name: "Luna", breed: "Labrador", age: 4, shelter: "Strehimorja Prizren", health: "Mirë", status: "PENDING_ADOPTION" },
  { id: 1, name: "Rex", breed: "Pastor gjerman", age: 6, shelter: "Strehimorja Prishtinë", health: "CRITICAL", status: "IN_SHELTER" },
];

export const donations = [
  { id: 3, donor: "Drita Gashi", amount: 20, date: "08.12.2026", status: "COMPLETED" },
  { id: 2, donor: "Blerim Rexhepi", amount: 10, date: "05.12.2026", status: "FAILED" },
  { id: 1, donor: "Drita Gashi", amount: 15, date: "01.12.2026", status: "COMPLETED" },
];

export const payments = [
  { id: 3, donationId: 3, transactionId: "cs_test_003", method: "STRIPE_CHECKOUT", amount: 20, date: "08.12.2026", status: "SUCCESSFUL" },
  { id: 2, donationId: 2, transactionId: "cs_test_002", method: "STRIPE_CHECKOUT", amount: 10, date: "05.12.2026", status: "FAILED" },
  { id: 1, donationId: 1, transactionId: "cs_test_001", method: "STRIPE_CHECKOUT", amount: 15, date: "01.12.2026", status: "SUCCESSFUL" },
];

export const applications = [
  { id: 2, applicant: "Blerim Rexhepi", dog: "Luna", date: "06.12.2026", status: "DOREZUAR" },
  { id: 1, applicant: "Drita Gashi", dog: "Bobi", date: "25.11.2026", status: "PRANUAR" },
];

export const contracts = [
  { id: 1, applicant: "Drita Gashi", dog: "Bobi", date: "27.11.2026", fee: 30, feePaid: true, status: "FINALIZED" },
];
