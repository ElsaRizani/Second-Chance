import api from "./api";

const auditLogService = {
  getAllAuditLogs: async () => {
    const response = await api.get("/audit-logs");
    return response.data;
  },

  getAuditLogById: async (id) => {
    const response = await api.get(`/audit-logs/${id}`);
    return response.data;
  },
};

export default auditLogService;