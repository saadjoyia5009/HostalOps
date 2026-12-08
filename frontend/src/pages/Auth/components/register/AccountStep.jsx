import { motion } from "framer-motion";
import { Input } from "../../../../components/ui";
import { PasswordInput } from "../PasswordInput";
const checks = [
  ["8+ characters", (value) => value.length >= 8],
  ["Uppercase letter", (value) => /[A-Z]/.test(value)],
  ["Number", (value) => /\d/.test(value)],
  ["Symbol", (value) => /[^A-Za-z0-9]/.test(value)],
];
export function AccountStep({ data, update, errors }) {
  const passed = checks.filter(([, test]) => test(data.password)).length;
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <Input
        label="Full name"
        value={data.name}
        onChange={(e) => update("name", e.target.value)}
        error={errors.name}
        autoFocus
      />
      <Input
        label="Email address"
        type="email"
        value={data.email}
        onChange={(e) => update("email", e.target.value)}
        error={errors.email}
      />
      <PasswordInput
        value={data.password}
        onChange={(e) => update("password", e.target.value)}
        error={errors.password}
      />
      <div>
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
          <motion.div
            animate={{ width: `${passed * 25}%` }}
            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500"
          />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
          {checks.map(([label, test]) => (
            <span
              key={label}
              className={test(data.password) ? "text-emerald-600" : "text-slate-400"}
            >
              • {label}
            </span>
          ))}
        </div>
      </div>
      <Input
        label="Confirm password"
        type="password"
        value={data.confirmPassword}
        onChange={(e) => update("confirmPassword", e.target.value)}
        error={errors.confirmPassword}
      />
    </motion.div>
  );
}
