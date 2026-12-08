import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Button, Logo } from "../components/ui";
import { useAuth } from "../context/AuthContext";

export function Forbidden() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userRole = user?.role?.toLowerCase();
  const dashboardPath = userRole === "admin" ? "/admin/dashboard" : "/student/dashboard";

  return (
    <main className="grid min-h-screen place-items-center p-6 bg-slate-50 dark:bg-[#0b1020]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white/80 p-8 text-center shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-[#111832]/80"
      >
        <div className="flex justify-center">
          <Logo />
        </div>

        <motion.div
          animate={{
            x: [0, -6, 6, -4, 4, 0],
            rotate: [0, -2, 2, -1, 1, 0],
          }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative mx-auto mt-8 flex h-28 w-28 items-center justify-center rounded-3xl bg-rose-500/10 text-rose-600 shadow-[0_0_30px_rgba(244,63,94,0.25)] dark:bg-rose-500/20 dark:text-rose-400"
        >
          <div className="absolute inset-0 rounded-3xl bg-rose-500/20 blur-xl dark:bg-rose-500/30" />
          <ShieldAlert size={56} className="relative z-10" />
        </motion.div>

        <p className="mt-6 text-xs font-bold tracking-widest text-rose-600 uppercase">
          403 Forbidden · Access Denied
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          You don't have access to this page
        </h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          This workspace is restricted. Your account ({user?.role || "guest"}) does not have the
          required permissions.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="secondary"
            className="w-full sm:w-auto flex items-center justify-center gap-2"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={16} /> Back
          </Button>
          <Button className="w-full sm:w-auto" onClick={() => navigate(dashboardPath)}>
            Go to my dashboard
          </Button>
        </div>
      </motion.div>
    </main>
  );
}
