// Services layer: profileService
import apiClient from "../lib/apiClient";
import { storageEmitter } from "./storage";

export const profileService = {
  async getProfile() {
    const res = await apiClient.get("/auth/me");
    return res.data?.user || null;
  },

  async updateProfile(updates) {
    const payload = {
      ...(updates.name !== undefined ? { name: updates.name } : {}),
      ...(updates.email !== undefined ? { email: updates.email } : {}),
      ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
      ...(updates.jazzCashNumber !== undefined ? { jazzCashNumber: updates.jazzCashNumber } : {}),
      ...(updates.easypaisaNumber !== undefined ? { easypaisaNumber: updates.easypaisaNumber } : {}),
      ...(updates.department !== undefined ? { department: updates.department } : {}),
      ...(updates.gender !== undefined ? { gender: updates.gender } : {}),
      ...(updates.emergencyContact !== undefined ? { emergencyContact: updates.emergencyContact } : {}),
      ...(updates.avatar !== undefined ? { avatar: updates.avatar } : {}),
    };
    const res = await apiClient.patch("/auth/me", payload);
    const updatedUser = res.data?.user || null;
    if (updatedUser) {
      localStorage.setItem("hostelops-user", JSON.stringify(updatedUser));
    }
    storageEmitter.emit();
    return updatedUser;
  },

  async changePassword(currentPassword, newPassword) {
    if (!currentPassword) throw new Error("Please enter your current password.");
    if (!newPassword || newPassword.length < 8) {
      throw new Error("New password must be at least 8 characters long.");
    }
    const res = await apiClient.post("/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return res.data;
  },
};
