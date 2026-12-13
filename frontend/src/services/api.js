import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const savedUser = localStorage.getItem("user");
  if (savedUser) {
    try {
      const user = JSON.parse(savedUser);
      if (user && user.id) {
        config.headers["X-User-Id"] = user.id;
      }
    } catch (e) {
      console.error("Error parsing user from localStorage:", e);
    }
  } else {
    delete config.headers["X-User-Id"];
  }
  return config;
});

export const getItems = async (endpoint) => {
  const response = await api.get(endpoint);
  return response.data;
};

export const createItem = async (endpoint, data) => {
  const response = await api.post(endpoint, data);
  return response.data;
};

export const updateItem = async (endpoint, id, data) => {
  const response = await api.put(`${endpoint}/${id}`, data);
  return response.data;
};

export const deleteItem = async (endpoint, id) => {
  const response = await api.delete(`${endpoint}/${id}`);
  return response.data;
};

export default api;