import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Save, AlertCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card } from "../../components/ui";
import { AdminPageHeader } from "../../components/layout/AdminPageHeader";
import { useProfile } from "../../store";

const EMPTY_FORM = {
  adminName: "",
  adminEmail: "",
  currentPassword: "",
  newPassword: "",
};

export function Settings() {
  const {
    data: profile,
    loading: profileLoading,
    error: profileError,
    actions: profileActions,
  } = useProfile();

  const [form, setForm] = useState(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const synced = {
      adminName: profile?.name ?? "",
      adminEmail: profile?.email ?? "",
      currentPassword: "",
      newPassword: "",
    };
    setForm(synced);
    setInitialForm(synced);
  }, [profile]);

  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(form) !== JSON.stringify(initialForm);
  }, [form, initialForm]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const tasks = [];

      if (form.adminName !== initialForm.adminName) {
        tasks.push(
          profileActions.updateProfile({
            name: form.adminName,
          }),
        );
      }

      if (form.currentPassword || form.newPassword) {
        tasks.push(profileActions.changePassword(form.currentPassword, form.newPassword));
      }

      await Promise.all(tasks);

      const nextClean = { ...form, currentPassword: "", newPassword: "" };
      setForm(nextClean);
      setInitialForm(nextClean);
      toast.success("Admin profile updated.");
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setForm(initialForm);
    toast("Changes reverted to previous values.");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <AdminPageHeader
        eyebrow="Account Administration"
        title="Admin Profile"
        description="Manage your administrator name, account email, and security password."
      />

      {profileError && (
        <Card className="border-rose-200 bg-rose-50/70 p-4 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle size={18} />
              <span>
                {profileError?.response?.data?.message ||
                  profileError?.message ||
                  "Failed to load admin profile from server."}
              </span>
            </div>
            <Button size="sm" variant="secondary" onClick={profileActions.refresh}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {profileLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-indigo-500" />
        </div>
      ) : !profile ? (
        <Card className="p-8 text-center text-sm text-slate-400">
          No admin profile data available.
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="pb-20"
        >
          <Card className="p-6 space-y-5">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-4 dark:border-white/10">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 font-display text-lg font-bold text-white shadow-sm">
                {(form.adminName || "A")[0].toUpperCase()}
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Administrator Identity & Security Credentials
                </h2>
                <p className="text-xs text-slate-500">
                  {form.adminName || "Administrator"} · {form.adminEmail}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Administrator Full Name
                </label>
                <input
                  type="text"
                  value={form.adminName}
                  onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Admin Email Address
                </label>
                <input
                  type="email"
                  value={form.adminEmail}
                  readOnly
                  disabled
                  className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-500 outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Authenticated administrator login email (managed by auth policy).
                </p>
              </div>
            </div>

            {/* Password change fields */}
            <div className="border-t border-slate-100 pt-4 dark:border-white/10">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Change Password
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Current Password
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={form.currentPassword}
                    onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    New Password
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={form.newPassword}
                    onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Unsaved Changes Sticky Floating Action Bar */}
      <AnimatePresence>
        {hasUnsavedChanges && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-xl px-4"
          >
            <div className="flex items-center justify-between rounded-2xl bg-slate-900 p-4 text-white shadow-2xl ring-1 ring-white/10 dark:bg-indigo-950">
              <div className="flex items-center gap-2.5">
                <AlertCircle size={18} className="text-amber-400" />
                <span className="text-xs font-semibold">You have unsaved changes</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDiscard}
                  className="text-xs text-slate-300 hover:text-white"
                >
                  Discard
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-indigo-500 text-white shadow-glow hover:bg-indigo-600 text-xs"
                >
                  <Save size={13} className="mr-1" /> {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Settings;
