import axios from "axios";

const API_BASE = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// ==================== CONTACTS ====================
export const contactsAPI = {
  getAll: () => api.get("/contacts"),
  create: (data) => api.post("/contacts", data),
  delete: (id) => api.delete(`/contacts/${id}`),
};

// ==================== TEMPLATES ====================
export const templatesAPI = {
  getAll: () => api.get("/templates"),
  create: (data) => api.post("/templates", data),
  delete: (id) => api.delete(`/templates/${id}`),
};

// ==================== EMAIL BLASTS ====================
export const blastsAPI = {
  getAll: () => api.get("/blasts"),
  /**
   * Send a blast. Accepts a FormData object so file attachments can be included.
   * The caller is responsible for building the FormData.
   */
  send: (formData) =>
    api.post("/blasts/send", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getDetail: (id) => api.get(`/blasts/${id}`),
};

export default api;
