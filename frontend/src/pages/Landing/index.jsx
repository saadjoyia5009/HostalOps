import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BedDouble, BellRing, CreditCard, Menu, MessageSquareText, X } from "lucide-react";
import {
  Accordion,
  AnimatedCounter,
  Badge,
  Button,
  Card,
  Container,
  Logo,
  SectionHeading,
  Tabs,
  ThemeToggle,
} from "../../components/ui";
import { Gallery } from "./sections/Gallery";
import { WalkthroughHero, AmbientWalkthroughBackdrop } from "./sections/WalkthroughHero";
const features = [
  [BedDouble, "Room Allotment", "Place every resident with complete clarity."],
  [CreditCard, "Smart Billing", "Simple, transparent monthly billing."],
  [MessageSquareText, "Complaint Tracking", "Know what needs attention, instantly."],
  [BellRing, "Live Notifications", "Keep every resident in the loop."],
  [BedDouble, "Mess Management", "Make meal planning effortless."],
  [CreditCard, "Reports & Analytics", "See the hostel story at a glance."],
];
export function Landing() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState("Student");
  return (
    <main className="relative overflow-x-clip">
      <AmbientWalkthroughBackdrop />
      <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b1020]/80">
        <Container className="flex h-16 items-center justify-between">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a href="#features">Features</a>
            <a href="#gallery">Gallery</a>
            <a href="#how">How it works</a>
            <a href="#patterns">Patterns</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            <Link to="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link to="/register">
              <Button>Get started</Button>
            </Link>
          </div>
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </Container>
        {open && (
          <div className="border-t p-5 md:hidden">
            <div className="grid gap-3">
              <Link to="/login">Login</Link>
              <Link to="/register">
                <Button className="w-full">Get started</Button>
              </Link>
            </div>
          </div>
        )}
      </header>
      <WalkthroughHero />

      <div className="relative z-10">
        <div className="relative z-10">
          <section className="border-y bg-white/75 py-10 backdrop-blur-md dark:bg-white/[.04]">
        <Container className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
          {[
            ["800", "Residents"],
            ["98", "Beds managed"],
            ["24/7", "Visibility"],
            ["12", "Patterns"],
          ].map((x) => (
            <div key={x[1]}>
              <AnimatedCounter value={x[0]} suffix={x[0] === "163" ? "+" : ""} />
              <p className="text-sm text-slate-500">{x[1]}</p>
            </div>
          ))}
        </Container>
      </section>
      <section id="features" className="py-24">
        <Container>
          <SectionHeading
            eyebrow="Everything aligned"
            title="The operational calm your hostel deserves"
            text="Designed around everyday work, without the spreadsheets and message threads."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map(([Icon, title, text]) => (
              <Card
                key={title}
                className="p-6 transition hover:-translate-y-1 hover:border-indigo-300"
              >
                <Icon className="text-indigo-600" />
                <h3 className="mt-5 font-display text-xl font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>
      <Gallery />
      <section id="how" className="py-20">
        <Container>
          <SectionHeading eyebrow="Simple flow" title="From request to settled in" />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {["Request a room", "Allot with confidence", "Pay & track"].map((x, i) => (
              <div className="rounded-2xl border border-slate-200 p-6 dark:border-white/10" key={x}>
                <span className="text-sm font-bold text-indigo-600">0{i + 1}</span>
                <h3 className="mt-4 font-display text-xl font-bold">{x}</h3>
                <p className="mt-2 text-sm text-slate-500">
                  One clear step, with everyone informed.
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section id="patterns" className="py-20">
        <Container>
          <div className="rounded-3xl bg-slate-900 p-8 text-white sm:p-12">
            <h2 className="font-display text-3xl font-bold">Built with 12 Design Patterns</h2>
            <p className="mt-3 max-w-xl text-slate-300">
              A practical pattern lab makes every important architecture decision visible in the
              demo.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {[
                "Creational",
                "Structural",
                "Behavioral",
                "State",
                "Observer",
                "Strategy",
                "Facade",
                "Decorator",
              ].map((x) => (
                <Badge key={x} className="bg-white/10 text-white">
                  {x}
                </Badge>
              ))}
            </div>
            <Link to="/pattern-lab">
              <Button className="mt-7">Explore Pattern Lab</Button>
            </Link>
          </div>
        </Container>
      </section>
      <section className="py-20">
        <Container>
          <SectionHeading
            eyebrow="For every user"
            title="One calm workspace, tailored to the work."
          />
          <div className="mt-8">
            <Tabs tabs={["Student", "Admin"]} active={role} onChange={setRole} />
            <Card className="mt-4 p-7">
              <h3 className="font-display text-2xl font-bold">{role}</h3>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                {role === "Student"
                  ? "Request rooms, pay bills, and follow every update."
                  : "Full hostel management: rooms, billing, complaints, reports, and settings."}
              </p>
            </Card>
          </div>
        </Container>
      </section>
      <section id="faq" className="py-20">
        <Container className="max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions, answered." />
          <div className="mt-10">
            <Accordion
              items={[
                [
                  "Is this ready for a live hostel?",
                  "This module is a polished UI demonstration. Backend workflows arrive in later modules.",
                ],
                [
                  "Can students pay bills?",
                  "The interface supports the future payment flow; this module keeps interactions local.",
                ],
                [
                  "What devices work?",
                  "The responsive design supports mobile, tablet, and desktop sizes.",
                ],
                [
                  "What are the demo credentials?",
                  "Use any demo email and Demo@1234 on the login screen.",
                ],
                [
                  "Where are the design patterns?",
                  "Pattern Lab is already routed and will be built as a dedicated module.",
                ],
              ].map(([question, answer]) => ({ question, answer }))}
            />
          </div>
        </Container>
      </section>
      <section className="py-20">
        <Container>
          <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-10 text-center text-white">
            <h2 className="font-display text-3xl font-bold">Make hostel life feel effortless.</h2>
            <Link to="/register">
              <Button className="mt-6 bg-white text-indigo-700 shadow-none">
                Create a student account
              </Button>
            </Link>
          </div>
        </Container>
      </section>
      <footer className="border-t bg-white/75 py-8 text-center text-sm text-slate-500 backdrop-blur-md dark:bg-[#0b1020]/75">
        <Logo /> <p className="mt-3">HostelOps </p>
      </footer>
        </div>
      </div>
    </main>
  );
}
