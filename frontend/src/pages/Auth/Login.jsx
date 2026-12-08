import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, ShieldCheck } from "lucide-react";
import { Button, Card, Checkbox, Input } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { demoUsers } from "../../lib/mockAuth";
import { AuthLayout } from "./components/AuthLayout";
import { PasswordInput } from "./components/PasswordInput";
import { ResetPasswordModal } from "./components/ResetPasswordModal";

const emailOk = (email) => /\S+@\S+\.\S+/.test(email);
export function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    email: location.state?.email || "",
    password: "",
    remember: true,
  });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    if (user)
      navigate(
        user.role?.toLowerCase() === "student" ? "/student/dashboard" : "/admin/dashboard",
        {
          replace: true,
        },
      );
  }, [navigate, user]);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const selectDemo = (user) => {
    setForm({ ...form, email: user.email, password: "Demo@1234" });
    setErrors({});
    setNotice("");
    setFilled(true);
    setTimeout(() => setFilled(false), 650);
  };
  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!emailOk(form.email)) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Password is required.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    setNotice("");
    setTimeout(async () => {
      try {
        const user = await login(form.email, form.password);
        setNotice("Success! Taking you to your workspace…");
        setTimeout(
          () =>
            navigate(
              user.role?.toLowerCase() === "student" ? "/student/dashboard" : "/admin/dashboard",
            ),
          450,
        );
      } catch (error) {
        setNotice(error.response?.data?.message || error.message);
        setLoading(false);
      }
    }, 700);
  };
  return (
    <AuthLayout>
      <Card
        className={`w-full max-w-md p-6 sm:p-8 ${notice.startsWith("Use") ? "animate-shake" : ""}`}
      >
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
        >
          <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
            <span className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              <ShieldCheck size={14} className="mr-1" /> Secure sign in
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold">Welcome back</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
              Sign in to your HostelOps workspace.
            </p>
          </motion.div>
          <AnimatePresence>
            {notice && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-5 rounded-xl p-3 text-sm ${notice.startsWith("Success") ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
              >
                {notice}
              </motion.p>
            )}
          </AnimatePresence>
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
              <Input
                label="Email address"
                icon={Mail}
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                error={errors.email}
                className={filled ? "ring-4 ring-indigo-500/15" : ""}
              />
            </motion.div>
            <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
              <PasswordInput
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                error={errors.password}
              />
            </motion.div>
            <motion.div
              variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
              className="flex items-center justify-between"
            >
              <Checkbox
                label="Remember me"
                checked={form.remember}
                onChange={(e) => update("remember", e.target.checked)}
              />
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-sm font-semibold text-indigo-600"
              >
                Forgot password?
              </button>
            </motion.div>
            <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
              <Button type="submit" loading={loading} className="w-full">
                Sign in
              </Button>
            </motion.div>
          </form>
          <motion.div
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            className="mt-7"
          >
          </motion.div>
          <p className="mt-7 text-center text-sm text-slate-500">
            New to HostelOps?{" "}
            <Link className="font-bold text-indigo-600" to="/register">
              Create an account
            </Link>
            <span className="mx-2">·</span>
            <Link to="/">Back to home</Link>
          </p>
        </motion.div>
        <ResetPasswordModal open={forgotOpen} onClose={() => setForgotOpen(false)} />
      </Card>
    </AuthLayout>
  );
}
