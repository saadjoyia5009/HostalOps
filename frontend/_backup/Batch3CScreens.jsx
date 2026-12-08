import { useState } from "react";
import { motion } from "framer-motion";
import { Bell, ClipboardList, Settings, Utensils } from "lucide-react";
import { Button, Card, Input, Tabs } from "../../components/ui";
import { PatternBadge } from "../../components/PatternBadge";
import { SmartImage } from "../../components/ui/SmartImage";
import { useMockData } from "../../hooks/useMockData";
import { fadeUp, stagger } from "../../lib/motion";
import { resetStore } from "../../services";
import { useAudit } from "../../store";
const Shell = ({ title, icon: Icon, pattern, children }) => {
  const { loading } = useMockData(true);
  return (
    <div className="mx-auto max-w-7xl p-5 sm:p-8">
      <motion.header
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="mb-6 rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white"
      >
        <Icon />
        <h1 className="mt-3 font-display text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-indigo-100">Control, clarity, and a complete hostel record.</p>
        {pattern && (
          <div className="mt-4">
            <PatternBadge {...pattern} />
          </div>
        )}
      </motion.header>
      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((x) => (
            <div className="h-36 animate-pulse rounded-3xl bg-slate-200 dark:bg-white/10" key={x} />
          ))}
        </div>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="visible">
          {children}
        </motion.div>
      )}
    </div>
  );
};
export function Notices() {
  const [title, setTitle] = useState("");
  return (
    <Shell
      title="Notices Manager"
      icon={Bell}
      pattern={{ name: "Observer", category: "Behavioral" }}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-bold">Compose notice</h2>
          <div className="mt-4 space-y-3">
            <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea
              className="w-full rounded-xl border p-3 dark:bg-white/5"
              rows="5"
              placeholder="Write a clear hostel update..."
            />
            <div className="flex gap-2">
              {["Info", "Urgent", "Event", "Payment"].map((x) => (
                <Button variant="secondary" key={x}>
                  {x}
                </Button>
              ))}
            </div>
            <Button>Publish to students</Button>
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="font-bold">Live preview</h2>
          <div className="mt-5 rounded-2xl bg-indigo-50 p-5 dark:bg-indigo-500/10">
            <b>{title || "Hostel notice title"}</b>
            <p className="mt-2 text-sm">Notifications · Socket push · Audit log</p>
          </div>
          <h3 className="mt-6 font-bold">Past notices</h3>
          {["Mess schedule update", "Water maintenance", "Fee due reminder", "Sports event"].map(
            (x) => (
              <p className="border-b py-3 text-sm" key={x}>
                {x}
                <span className="float-right text-emerald-600">Published</span>
              </p>
            ),
          )}
        </Card>
      </div>
    </Shell>
  );
}
export function AdminMess() {
  const [day, setDay] = useState("Monday");
  return (
    <Shell
      title="Mess Manager"
      icon={Utensils}
      pattern={{ name: "Prototype", category: "Creational" }}
    >
      <Tabs
        tabs={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]}
        active={day}
        onChange={setDay}
      />
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {["Breakfast", "Lunch", "Dinner"].map((x, i) => (
          <Card className="overflow-hidden" key={x}>
            <SmartImage
              src="/images/common-area.webp"
              alt={x}
              width="500"
              height="160"
              className="h-28"
            />
            <div className="p-5">
              <b>{x}</b>
              <p className="mt-2 text-sm text-slate-500">
                {["Paratha & chai", "Daal chawal", "Chicken karahi"][i]} · {400 + i * 120} kcal
              </p>
              <Button variant="secondary" className="mt-4">
                Edit meal
              </Button>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          Breakfast rate <b className="block text-2xl">Rs. 180</b>
        </Card>
        <Card className="p-5">
          Monthly estimate <b className="block text-2xl">Rs. 5,200</b>
        </Card>
        <Card className="p-5">
          <Button>Copy last month menu</Button>
        </Card>
      </div>
    </Shell>
  );
}
export function AuditLog() {
  const [live, setLive] = useState(false);
  const { data: logs } = useAudit();
  const displayLogs =
    logs.length > 0
      ? logs
      : [
          { text: "Room A-204 allotted", timestamp: "1h ago" },
          { text: "October bills generated", timestamp: "2h ago" },
          { text: "Late fee corrected", timestamp: "3h ago" },
          { text: "Complaint approved", timestamp: "4h ago" },
          { text: "Fee rate updated", timestamp: "5h ago" },
        ];

  return (
    <Shell
      title="Audit Log"
      icon={ClipboardList}
      pattern={{ name: "Observer", category: "Behavioral" }}
    >
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          `${displayLogs.length} Events`,
          "12 Today",
          "6 Users",
          live ? "Live feed (On)" : "Live feed (Off)",
        ].map((x) => (
          <Card className="p-4" key={x}>
            {x}
          </Card>
        ))}
      </div>
      <Card className="mt-5 p-5">
        <div className="flex justify-between">
          <h2 className="font-bold">Recent activity</h2>
          <Button variant="secondary" onClick={() => setLive(!live)}>
            {live ? "Live on" : "Live off"}
          </Button>
        </div>
        {displayLogs.map((item, i) => (
          <motion.p variants={fadeUp} className="border-b py-4" key={item.id || i}>
            {item.text}
            <span className="float-right text-sm text-slate-500">{item.timestamp}</span>
          </motion.p>
        ))}
      </Card>
    </Shell>
  );
}
export function AdminSettings() {
  const [fee, setFee] = useState(5);
  return (
    <Shell title="Settings" icon={Settings} pattern={{ name: "Singleton", category: "Creational" }}>
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <Card className="p-5">
          {["General", "Fees and rates", "Billing rules", "Notifications", "Security"].map((x) => (
            <p className="border-b py-3 font-semibold" key={x}>
              {x}
            </p>
          ))}
        </Card>
        <div className="grid gap-5 md:grid-cols-2">
          <Card className="p-6">
            <h2 className="font-bold">Billing rules</h2>
            <label className="mt-5 block">
              Late fee: {fee}%
              <input
                className="mt-3 w-full"
                type="range"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
              />
            </label>
            <Input className="mt-4" label="Grace days" value="5" />
          </Card>
          <Card className="p-6">
            <h2 className="font-bold">Singleton proof</h2>
            <p className="mt-4">Caller A: HC-7f3a9</p>
            <p>Caller B: HC-7f3a9</p>
            <p className="mt-3 text-sm text-emerald-600">References: 2 · Instances: 1</p>
            <Button className="mt-4">Fetch again</Button>
          </Card>
          <Card className="p-6 md:col-span-2">
            <h2 className="font-bold">Late-fee rule</h2>
            <textarea
              className="mt-4 w-full rounded-xl border p-3 dark:bg-white/5"
              rows="3"
              defaultValue="IF daysLate > 5 THEN fine 5%"
            />
            <p className="mt-3 text-emerald-600">Valid rule · Sample fine: Rs. 925</p>
            <div className="mt-4 flex items-center justify-between">
              <Button>Save changes</Button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Reset all demo data to initial defaults?")) {
                    resetStore();
                    window.location.reload();
                  }
                }}
                className="text-xs text-rose-500 hover:text-rose-700 underline opacity-70 hover:opacity-100"
              >
                Reset demo data
              </button>
            </div>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
