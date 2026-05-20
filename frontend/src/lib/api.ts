import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// Attach token from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/auth/login";
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data: any) => api.post("/auth/register", data),
  login: (data: any) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
  sendOTP: (phone: string) => api.post("/auth/send-otp", { phone }),
  verifyOTP: (phone: string, otp: string) => api.post("/auth/verify-otp", { phone, otp }),
  googleAuth: (token: string) => api.post("/auth/google", { token }),
};

// ─── Properties ──────────────────────────────────────────────────────────────
export const propertyAPI = {
  list: (filters?: any) => api.get("/properties", { params: filters }),
  get: (id: string) => api.get(`/properties/${id}`),
  create: (data: FormData) => api.post("/properties", data, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id: string, data: FormData) => api.put(`/properties/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }),
  delete: (id: string) => api.delete(`/properties/${id}`),
  myProperties: () => api.get("/properties/my"),
  featured: () => api.get("/properties/featured"),
  nearby: (lat: number, lng: number, radius?: number) => api.get("/properties/nearby", { params: { lat, lng, radius } }),
  search: (query: string) => api.get("/properties/search", { params: { q: query } }),
  incrementView: (id: string) => api.post(`/properties/${id}/view`),
  saveFavorite: (id: string) => api.post(`/properties/${id}/favorite`),
  removeFavorite: (id: string) => api.delete(`/properties/${id}/favorite`),
  getFavorites: () => api.get("/properties/favorites"),
};

// ─── Leads ───────────────────────────────────────────────────────────────────
export const leadAPI = {
  create: (data: any) => api.post("/leads", data),
  myLeads: () => api.get("/leads/my"),
  ownerLeads: () => api.get("/leads/owner"),
  update: (id: string, data: any) => api.put(`/leads/${id}`, data),
  scheduleVisit: (id: string, date: string) => api.post(`/leads/${id}/visit`, { date }),
};

// ─── Messages ────────────────────────────────────────────────────────────────
export const messageAPI = {
  send: (data: any) => api.post("/messages", data),
  conversations: () => api.get("/messages/conversations"),
  thread: (userId: string, propertyId?: string) => api.get("/messages/thread", { params: { userId, propertyId } }),
  markRead: (id: string) => api.put(`/messages/${id}/read`),
};

// ─── Payments ────────────────────────────────────────────────────────────────
export const paymentAPI = {
  createOrder: (data: any) => api.post("/payments/order", data),
  verify: (data: any) => api.post("/payments/verify", data),
  history: () => api.get("/payments/history"),
  subscribe: (plan: string) => api.post("/payments/subscribe", { plan }),
  featureListing: (propertyId: string, duration: number) => api.post("/payments/feature", { propertyId, duration }),
};

// ─── Admin ───────────────────────────────────────────────────────────────────
export const adminAPI = {
  analytics: () => api.get("/admin/analytics"),
  users: (filters?: any) => api.get("/admin/users", { params: filters }),
  properties: (filters?: any) => api.get("/admin/properties", { params: filters }),
  approveProperty: (id: string) => api.put(`/admin/properties/${id}/approve`),
  rejectProperty: (id: string, reason: string) => api.put(`/admin/properties/${id}/reject`, { reason }),
  verifyUser: (id: string) => api.put(`/admin/users/${id}/verify`),
  transactions: () => api.get("/admin/transactions"),
  commissions: () => api.get("/admin/commissions"),
};

// ─── Services ────────────────────────────────────────────────────────────────
export const serviceAPI = {
  list: () => api.get("/services"),
  book: (data: any) => api.post("/services/book", data),
  myBookings: () => api.get("/services/bookings"),
  loanPartners: () => api.get("/services/loan-partners"),
  applyLoan: (data: any) => api.post("/services/loan-apply", data),
};
