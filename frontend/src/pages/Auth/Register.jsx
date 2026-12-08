import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button, Card, Stepper } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { AuthLayout } from "./components/AuthLayout";
import { AccountStep } from "./components/register/AccountStep";
import { StudentDetailsStep } from "./components/register/StudentDetailsStep";
import { ReviewStep } from "./components/register/ReviewStep";

export function Register() {
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    rollNo: "",
    department: "",
    gender: "",
    roomType: "Double",
    floorPref: "",
    billingCategory: "Room Only",
    messPlanId: "",
    terms: false,
  });
  const update = (key, value) => setData((state) => ({ ...state, [key]: value }));
  const validate = () => {
    const next = {};
    if (step === 1) {
      if (!data.name) next.name = "Name is required.";
      if (!/\S+@\S+\.\S+/.test(data.email)) next.email = "Enter a valid email.";
      if (data.password.length < 8) next.password = "Use at least 8 characters.";
      if (data.password !== data.confirmPassword) next.confirmPassword = "Passwords must match.";
    }
    if (step === 2) {
      if (!data.phone) next.phone = "Phone is required.";
      if (!data.rollNo) next.rollNo = "Roll number is required.";
      if (!data.department) next.department = "Choose a department.";
      if (!data.roomType) next.roomType = "Room type preference is required.";
      if (!data.floorPref) next.floorPref = "Preferred floor is required.";
      if (data.billingCategory === "Room + Mess" && !data.messPlanId) next.messPlanId = "Select a mess plan.";
    }
    if (step === 3 && !data.terms) next.terms = "Please accept the terms.";
    setErrors(next);
    return !Object.keys(next).length;
  };
  const next = () => {
    if (validate()) setStep((item) => item + 1);
  };
  const submit = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(async () => {
      try {
        await register(data);
        setDone(true);
      } catch (issue) {
        setError(issue.response?.data?.message || issue.message);
        setStep(1);
      } finally {
        setLoading(false);
      }
    }, 600);
  };
  if (done)
    return (
      <AuthLayout>
        <Card className="w-full max-w-md p-9 text-center">
          <motion.svg viewBox="0 0 52 52" className="mx-auto h-20 w-20 text-emerald-500">
            <motion.path
              d="M14 27l8 8 17-19"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
            />
          </motion.svg>
          <h1 className="mt-5 font-display text-3xl font-bold">Request Submitted</h1>
          <p className="mt-2 text-slate-500">
            Your student account and <strong>{data.roomType}</strong> room request have been saved
            and sent to Admin for approval. You can log in once approved.
          </p>
          <Link to="/login" state={{ email: data.email }}>
            <Button className="mt-7">Go to Login</Button>
          </Link>
        </Card>
      </AuthLayout>
    );
  const current =
    step === 1 ? (
      <AccountStep data={data} update={update} errors={errors} />
    ) : step === 2 ? (
      <StudentDetailsStep data={data} update={update} errors={errors} />
    ) : (
      <ReviewStep data={data} update={update} edit={setStep} error={errors.terms} />
    );
  return (
    <AuthLayout>
      <Card className="w-full max-w-lg p-6 sm:p-8">
        <h1 className="font-display text-3xl font-bold">Create account</h1>
        <p className="mt-2 text-sm text-slate-500">Your student journey starts here.</p>
        <div className="mt-6">
          <Stepper step={step} />
        </div>
        {error && <p className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <AnimatePresence mode="wait">{current}</AnimatePresence>
        <div className="mt-7 flex justify-between">
          {step > 1 ? (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <Button onClick={next}>Continue</Button>
          ) : (
            <Button loading={loading} onClick={submit}>
              Create account
            </Button>
          )}
        </div>
        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-indigo-600">
            Login
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
