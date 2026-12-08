import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio, Bell, ShieldCheck, Send, RotateCcw, CheckCircle } from "lucide-react";
import {
  EventBus,
  NotificationObserver,
  SocketObserver,
  AuditObserver,
} from "../../../patterns/behavioral/observer";
import { Button, Card } from "../../../components/ui";

export function ObserverDemo() {
  const eventBus = useMemo(() => new EventBus(), []);
  const notifObserver = useMemo(() => new NotificationObserver(), []);
  const socketObserver = useMemo(() => new SocketObserver(), []);
  const auditObserver = useMemo(() => new AuditObserver(), []);

  const [subscriptions, setSubscriptions] = useState({
    notifications: true,
    socket: true,
    audit: true,
  });

  const [broadcastResults, setBroadcastResults] = useState([]);
  const [logs, setLogs] = useState(["Configured EventBus and prepared 3 distinct observers."]);

  const toggleSub = (key, obs) => {
    const nextState = !subscriptions[key];
    setSubscriptions((prev) => ({ ...prev, [key]: nextState }));
    setLogs((prev) => [
      ...prev,
      nextState
        ? `Subscribed ${obs.name} to 'bill.created'`
        : `Unsubscribed ${obs.name} from 'bill.created'`,
    ]);
  };

  const handlePublish = () => {
    // Re-register active subscribers
    eventBus.observers.clear();
    if (subscriptions.notifications) eventBus.subscribe("bill.created", notifObserver);
    if (subscriptions.socket) eventBus.subscribe("bill.created", socketObserver);
    if (subscriptions.audit) eventBus.subscribe("bill.created", auditObserver);

    const invoicePayload = {
      invoiceNo: `INV-${Date.now().toString().slice(-4)}`,
      student: "Ayesha Khan",
      roomNo: "A-204",
      amount: 18500,
      title: "November Monthly Room & Dining Bill",
    };

    const results = eventBus.publish("bill.created", invoicePayload);
    setBroadcastResults(results);
    setLogs((prev) => [
      ...prev,
      `Published event 'bill.created' with payload [${invoicePayload.invoiceNo}]`,
      `EventBus fanned out notification to ${results.length} active subscriber(s).`,
    ]);
  };

  const handleReset = () => {
    setSubscriptions({ notifications: true, socket: true, audit: true });
    setBroadcastResults([]);
    setLogs(["Reset EventBus and restored all 3 subscribers."]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Observer: Decoupled Multi-Subscriber Fanout
          </h3>
          <p className="text-xs text-slate-500">
            Subscribe or unsubscribe listeners at will, then publish an event. Watch the one-to-many
            broadcast fanout.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Subscription Toggles */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Observer Listeners on Channel 'bill.created':
        </span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 cursor-pointer dark:border-white/10">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-indigo-600" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                NotificationObserver
              </span>
            </div>
            <input
              type="checkbox"
              checked={subscriptions.notifications}
              onChange={() => toggleSub("notifications", notifObserver)}
              className="h-4 w-4 rounded accent-indigo-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 cursor-pointer dark:border-white/10">
            <div className="flex items-center gap-2">
              <Radio size={16} className="text-sky-600" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                SocketObserver
              </span>
            </div>
            <input
              type="checkbox"
              checked={subscriptions.socket}
              onChange={() => toggleSub("socket", socketObserver)}
              className="h-4 w-4 rounded accent-indigo-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 cursor-pointer dark:border-white/10">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-purple-600" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                AuditObserver
              </span>
            </div>
            <input
              type="checkbox"
              checked={subscriptions.audit}
              onChange={() => toggleSub("audit", auditObserver)}
              className="h-4 w-4 rounded accent-indigo-600"
            />
          </label>
        </div>
      </div>

      {/* Publish Trigger */}
      <div>
        <Button onClick={handlePublish} className="bg-indigo-600 text-white shadow-soft">
          <Send size={14} className="mr-1.5" /> Publish 'bill.created'
        </Button>
      </div>

      {/* Broadcast Delivery Results */}
      {broadcastResults.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Realtime Observer Updates ({broadcastResults.length} Delivered):
          </span>
          <div className="space-y-2">
            {broadcastResults.map((res, i) => (
              <div
                key={i}
                className="flex items-start justify-between rounded-xl bg-slate-50 p-3 text-xs dark:bg-white/5 border border-slate-200/80 dark:border-white/10"
              >
                <div>
                  <b className="text-indigo-600 dark:text-indigo-400">{res.observer}</b>{" "}
                  <span className="text-slate-500 font-mono text-[11px]">({res.type})</span>
                  <p className="mt-1 text-slate-700 dark:text-slate-300">{res.message}</p>
                </div>
                <span className="text-[10px] text-slate-400">{res.timestamp}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Logs */}
      <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
        <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
          Observer Bus Event Trace:
        </p>
        {logs.slice(-5).map((log, i) => (
          <p key={i}>✓ {log}</p>
        ))}
      </div>
    </Card>
  );
}

export default ObserverDemo;
