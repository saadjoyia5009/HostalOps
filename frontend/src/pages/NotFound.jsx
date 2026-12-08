import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button, Logo } from "../components/ui";
export function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <Logo />
        <p className="mt-12 text-8xl font-black text-indigo-600">404</p>
        <h1 className="mt-3 font-display text-3xl font-bold">This room does not exist.</h1>
        <Button className="mt-6" as={Link}>
          <Link to="/">Back home</Link>
        </Button>
      </motion.div>
    </main>
  );
}
