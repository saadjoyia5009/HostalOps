import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck, UserCheck, RotateCcw, Lock, Unlock } from "lucide-react";
import { RealBillDocument, BillAccessProxy } from "../../../patterns/structural/proxy";
import { Button, Card } from "../../../components/ui";

const targetBill = new RealBillDocument("INV-2026-0042", "std-1", "Ayesha Khan", 18500, [
  "Room Rent (Single)",
  "Dining Plan",
  "Internet",
]);

const proxy = new BillAccessProxy(targetBill);

const USERS = [
  { id: "std-1", name: "Ayesha Khan", role: "student" },
  { id: "std-2", name: "Hamza Ali", role: "student" },
  { id: "admin-1", name: "Chief Warden", role: "admin" },
];

export function ProxyDemo() {
  const [currentUser, setCurrentUser] = useState(USERS[0]);
  const [accessResult, setAccessResult] = useState(null);
  const [logs, setLogs] = useState([]);

  const handleRequestAccess = () => {
    const result = proxy.requestAccess(currentUser);
    setAccessResult(result);
    setLogs((prev) => [
      `[${result.timestamp}] Proxy verified user: "${currentUser.name}" (Role: ${currentUser.role}) against target owner: "Ayesha Khan"`,
      result.granted ? `✓ PASS: ${result.reason}` : `✗ BLOCKED: ${result.reason}`,
    ]);
  };

  const handleReset = () => {
    setCurrentUser(USERS[0]);
    setAccessResult(null);
    setLogs([]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Proxy: Access Control Surrogate
          </h3>
          <p className="text-xs text-slate-500">
            Switch between authenticated users and attempt accessing Ayesha Khan's confidential
            financial invoice.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Target Document Banner */}
      <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3.5 dark:bg-white/5 text-xs">
        <div>
          <span className="text-slate-400">Target Protected Ledger:</span>
          <p className="font-bold text-slate-800 dark:text-slate-200">
            Invoice {targetBill.invoiceNo} (Owner: {targetBill.studentName})
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
          Under BillAccessProxy Guard
        </span>
      </div>

      {/* User Switcher Controls */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Switch Current Authenticated User:
        </span>
        <div className="flex flex-wrap gap-2">
          {USERS.map((u) => {
            const isSelected = currentUser.id === u.id;
            return (
              <Button
                key={u.id}
                size="sm"
                variant={isSelected ? "default" : "secondary"}
                onClick={() => {
                  setCurrentUser(u);
                  setAccessResult(null);
                }}
              >
                {u.name} ({u.role})
              </Button>
            );
          })}
        </div>
      </div>

      {/* Trigger Button */}
      <Button onClick={handleRequestAccess} className="bg-indigo-600 text-white shadow-soft">
        Request Access via BillAccessProxy
      </Button>

      {/* Access Verdict Panel */}
      {accessResult && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`rounded-2xl border p-5 ${
            accessResult.granted
              ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/30 dark:bg-emerald-950/20"
              : "border-rose-200 bg-rose-50/50 dark:border-rose-900/30 dark:bg-rose-950/20"
          }`}
        >
          <div className="flex items-center gap-2">
            {accessResult.granted ? (
              <Unlock size={20} className="text-emerald-600" />
            ) : (
              <Lock size={20} className="text-rose-600" />
            )}
            <b
              className={`text-sm ${
                accessResult.granted
                  ? "text-emerald-800 dark:text-emerald-300"
                  : "text-rose-800 dark:text-rose-300"
              }`}
            >
              {accessResult.granted
                ? "Proxy Check Passed: Access Granted"
                : "Proxy Check Failed: Access Denied"}
            </b>
          </div>

          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{accessResult.reason}</p>

          {accessResult.granted && accessResult.data && (
            <div className="mt-4 rounded-xl bg-white p-3.5 shadow-sm dark:bg-slate-900 text-xs space-y-1.5 border border-slate-200/80 dark:border-white/10">
              <p className="font-bold text-slate-800 dark:text-slate-200">
                Sensitive Ledger Payload Delivered:
              </p>
              <p className="text-slate-500">Method: {accessResult.data.paymentMethod}</p>
              <p className="text-slate-500 font-mono">
                IBAN: {accessResult.data.bankAccountMasked}
              </p>
              <p className="font-bold text-emerald-600">
                Total: Rs. {accessResult.data.amount.toLocaleString()}
              </p>
            </div>
          )}
        </motion.div>
      )}

      {/* Logs */}
      {logs.length > 0 && (
        <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
          <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
            Proxy Security Audit Trail:
          </p>
          {logs.map((log, i) => (
            <p key={i}>✓ {log}</p>
          ))}
        </div>
      )}
    </Card>
  );
}

export default ProxyDemo;
