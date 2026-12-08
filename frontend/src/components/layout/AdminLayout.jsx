import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { AppShell } from "./AppShell";
import { adminNav } from "../../lib/navConfig";

export function AdminLayout({ children }) {
  const location = useLocation();
  return (
    <AppShell nav={adminNav} admin>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
