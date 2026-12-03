import api from "./api";

const veterinaryService = {
  getClinics: async () => {
    const response = await api.get("/clinics");
    return response.data;
  },

  getAppointments: async () => {
    const response = await api.get("/appointments");
    return response.data;
  },

  getMedicalRecords: async () => {
    const response = await api.get("/medical-records");
    return response.data;
  },

  getVaccinations: async () => {
    const response = await api.get("/vaccinations");
    return response.data;
  },
};

export default veterinaryService;
