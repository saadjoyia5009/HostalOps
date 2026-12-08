import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, CreditCard, Map } from "lucide-react";
import { Logo, ThemeToggle } from "../../../components/ui";
import { Link } from "react-router-dom";

const slides = [
  { title: "Smart billing", text: "Every due date and payment, crystal clear.", icon: CreditCard },
  { title: "Live room map", text: "See vacancies without asking around.", icon: Map },
  {
    title: "Transparent complaints",
    text: "From report to resolution, visible to everyone.",
    icon: BarChart3,
  },
];

export function AuthLayout({ children }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setActive((item) => (item + 1) % slides.length), 4200);
    return () => clearInterval(timer);
  }, []);
  const slide = slides[active];
  const Icon = slide.icon;
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#0b1020] lg:grid lg:grid-cols-[44%_56%]">
      <aside className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-700 to-violet-600 p-6 text-white lg:p-12">
        <div className="relative flex h-full min-h-[210px] flex-col justify-between">
          <Logo light />
          <div className="hidden lg:block">
            <p className="max-w-md font-display text-4xl font-bold leading-tight">
              Hostel management, beautifully organized.
            </p>
            <div className="mt-10 rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.title}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                >
                  <Icon className="text-cyan-200" />
                  <h2 className="mt-4 font-display text-2xl font-bold">{slide.title}</h2>
                  <p className="mt-2 text-indigo-100">{slide.text}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-6 flex gap-2">
                {slides.map((item, index) => (
                  <button
                    aria-label={`Show ${item.title}`}
                    onClick={() => setActive(index)}
                    key={item.title}
                    className={`h-1.5 rounded-full transition-all ${index === active ? "w-8 bg-white" : "w-2 bg-white/40"}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <p className="hidden text-sm text-indigo-100 lg:block">
           
          </p>
        </div>
      </aside>
      <section className="relative grid min-h-[calc(100vh-210px)] place-items-center px-5 py-12 lg:min-h-screen">
        <Link
          to="/"
          className="absolute left-5 top-6 text-sm font-semibold text-slate-500 hover:text-indigo-600"
        >
          ← Back to home
        </Link>
        <div className="absolute right-5 top-4">
          <ThemeToggle />
        </div>
        {children}
      </section>
    </main>
  );
}
