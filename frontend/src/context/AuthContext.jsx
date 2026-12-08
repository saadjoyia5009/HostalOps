import { createContext, useContext, useEffect, useState } from "react";
import apiClient from "../lib/apiClient";
import { syncFromBackend } from "../services/apiSync";
import { storageEmitter } from "../services/storage";

const AuthContext = createContext(null);

function getStoredUser() {
  try {
    const token = localStorage.getItem("hostelops-access-token");
    if (!token) return null;
    return JSON.parse(localStorage.getItem("hostelops-user") || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  useEffect(() => {
    const token = localStorage.getItem("hostelops-access-token");
    if (!token) return;
    apiClient
      .get("/auth/me")
      .then((res) => {
        if (res.data?.user) {
          localStorage.setItem("hostelops-user", JSON.stringify(res.data.user));
          setUser(res.data.user);
        }
      })
      .catch(() => {
        /* keep existing stored session if refresh/me is handled by interceptor */
      });
    if (user?.role) {
      void syncFromBackend(user.role);
    }
  }, [user?.role]);

  useEffect(() => {
    return storageEmitter.subscribe(() => {
      const stored = getStoredUser();
      if (stored) setUser(stored);
    });
  }, []);

  const save = (data) => {
    if (data.accessToken) localStorage.setItem("hostelops-access-token", data.accessToken);
    localStorage.setItem("hostelops-user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const value = {
    user,
    login: async (email, password) => {
      try {
        const res = await apiClient.post("/auth/login", { email, password });
        const savedUser = save(res.data);
        await syncFromBackend(savedUser?.role);
        return savedUser;
      } catch (error) {
        if (!error.response) {
          throw new Error("Cannot connect to server. Please make sure the backend is running.");
        }
        throw error;
      }
    },
    register: async (data) => {
      try {
        const payload = {
          name: data.name,
          email: data.email,
          password: data.password,
          phone: data.phone,
          rollNo: data.rollNo,
          department: data.department,
          gender: data.gender,
          roomTypePref: data.roomType || data.roomTypePref || "Double",
          floorPref: data.floorPref || data.preferredFloor || data.floorPreference,
          billingCategory: data.billingCategory || "Room Only",
          ...(data.billingCategory === "Room + Mess" ? { messPlanId: data.messPlanId } : {}),
        };
        const res = await apiClient.post("/auth/register", payload);
        return res.data;
      } catch (error) {
        if (!error.response) {
          throw new Error("Cannot connect to server. Please make sure the backend is running.");
        }
        throw error;
      }
    },
    logout: async () => {
      localStorage.removeItem("hostelops-access-token");
      localStorage.removeItem("hostelops-user");
      setUser(null);
      try {
        await apiClient.post("/auth/logout");
      } catch {
        /* local logout must still succeed */
      }
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
