import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { Button, Input } from "../../../components/ui";

export function ResetPasswordModal({ open, onClose }) {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  if (!open) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-5 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
      >
        <motion.div
          initial={{ scale: 0.96, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-[#111832]"
        >
          <button onClick={onClose} aria-label="Close" className="float-right text-slate-400">
            <X size={20} />
          </button>
          {sent ? (
            <div className="py-6 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                <Check />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold">Reset link sent</h2>
              <p className="mt-2 text-sm text-slate-500">Check {email} for next steps.</p>
              <Button className="mt-6" onClick={onClose}>
                Done
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <h2 className="font-display text-2xl font-bold">Reset your password</h2>
              <p className="mt-2 text-sm text-slate-500">
                We will send a secure reset link to your email.
              </p>
              <div className="mt-5">
                <Input
                  label="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  required
                />
              </div>
              <Button className="mt-6 w-full" type="submit">
                Send reset link
              </Button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
