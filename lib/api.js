// lib/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "/", // or your backend URL
  withCredentials: true, // ✅ send cookies (access + refresh tokens)
});

// ✅ Response interceptor: handle expired access tokens
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      try {
        // call refresh endpoint
        await axios.post("/api/auth/refresh", {}, { withCredentials: true });

        // retry original request
        return api(err.config);
      } catch (refreshErr) {
        console.error("Session expired. Please login again.");
      }
    }
    return Promise.reject(err);
  }
);

export default api;
