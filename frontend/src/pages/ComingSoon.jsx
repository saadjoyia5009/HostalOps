import { ArrowLeft, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button, Logo } from "../components/ui";
export function ComingSoon({ title }) {
  const navigate = useNavigate();
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-6 dark:bg-[#0b1020]">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg text-center"
      >
        <Logo />
        <div className="mx-auto my-8 grid h-20 w-20 place-items-center rounded-3xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15">
          <Sparkles size={34} />
        </div>
        <p className="font-bold uppercase tracking-widest text-indigo-600">HostelOps</p>
        <h1 className="mt-3 font-display text-4xl font-bold">{title} is on its way.</h1>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          This polished placeholder keeps every planned route connected while we build one approved
          module at a time.
        </p>
        <Button variant="secondary" className="mt-7" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </Button>
      </motion.section>
    </main>
  );
}
