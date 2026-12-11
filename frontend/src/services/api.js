import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

//read all items from a given endpoint
export const getItems = async (endpoint) => {
  const response = await api.get(endpoint);
  return response.data;
};

//read a single item by id from a given endpoint
export const getItemById = async (endpoint, id) => {
  const response = await api.get(`${endpoint}/${id}`);
  return response.data;
};

//create a new item at a given endpoint
export const createItem = async (endpoint, data) => {
  const response = await api.post(endpoint, data);
  return response.data;
};

//update an existing item at a given endpoint
export const updateItem = async (endpoint, id, data) => {
  const response = await api.put(`${endpoint}/${id}`, data);
  return response.data;
};

//delete an item by id from a given endpoint
export const deleteItem = async (endpoint, id) => {
  const response = await api.delete(`${endpoint}/${id}`);
  return response.data;
};

export default api;
