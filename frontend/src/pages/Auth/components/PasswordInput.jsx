import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export function PasswordInput({ value, onChange, error }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
        Password
      </span>
      <span className="relative block">
        <Lock size={17} className="absolute left-3 top-3 text-slate-400" />
        <input
          value={value}
          onChange={onChange}
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-11 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white ${error ? "border-rose-400 animate-shake" : "border-slate-200"}`}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-2.5 text-slate-400"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
      {error && (
        <motion.span
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 block text-xs text-rose-500"
        >
          {error}
        </motion.span>
      )}
    </label>
  );
}
