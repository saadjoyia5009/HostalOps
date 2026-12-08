import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("hostelops-access-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const req = error.config;
    if (error.response?.status === 401 && req && !req._retry && !req.url?.includes("/auth/refresh")) {
      req._retry = true;
      try {
        const res = await apiClient.post("/auth/refresh");
        const newToken = res.data.accessToken;
        if (newToken) {
          localStorage.setItem("hostelops-access-token", newToken);
          req.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(req);
        }
      } catch {
        localStorage.removeItem("hostelops-access-token");
      }
    }

    if (error.response?.status === 429) {
      const serverMessage =
        error.response?.data?.message || "Rate limit reached. Please wait a moment and try again.";
      error.message = serverMessage;
    }

    return Promise.reject(error);
  },
);

export default apiClient;
