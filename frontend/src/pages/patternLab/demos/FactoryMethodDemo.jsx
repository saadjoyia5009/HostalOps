import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, RotateCcw, CheckCircle, Tag, DollarSign } from "lucide-react";
import { BillFactory } from "../../../patterns/creational/factoryMethod";
import { Button, Card } from "../../../components/ui";

const billFactory = new BillFactory();

export function FactoryMethodDemo() {
  const [selectedType, setSelectedType] = useState("Rent");
  const [createdBill, setCreatedBill] = useState(null);
  const [logs, setLogs] = useState([]);

  const handleCreate = (type) => {
    setSelectedType(type);
    const amounts = { Rent: 12000, Mess: 5200, Fine: 1500, Deposit: 20000 };
    const bill = billFactory.createBill(type, "Ayesha Khan", amounts[type]);

    setCreatedBill(bill);
    setLogs([
      `1. Client called BillFactory.createBill("${type}", "Ayesha Khan", ${amounts[type]})`,
      `2. Creator dynamically instantiated concrete class: ${bill.constructor.name}`,
      `3. Object schema generated with type: "${bill.type}" and category: "${bill.category}"`,
    ]);
  };

  const handleReset = () => {
    setCreatedBill(null);
    setLogs([]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Factory Method: Dynamic Bill Product Generator
          </h3>
          <p className="text-xs text-slate-500">
            Select an invoice type. The creator delegates instantiation to concrete bill product
            classes.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Invoice Type:
        </span>
        {["Rent", "Mess", "Fine", "Deposit"].map((type) => (
          <Button
            key={type}
            variant={selectedType === type && createdBill ? "default" : "secondary"}
            onClick={() => handleCreate(type)}
            className="text-xs"
          >
            Create {type}Bill
          </Button>
        ))}
      </div>

      {createdBill ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 dark:border-indigo-500/30 dark:bg-indigo-950/20 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-bold text-white">
              Concrete Class: {createdBill.constructor.name}
            </span>
            <span className="text-xs font-mono text-slate-400">
              Created: {createdBill.createdAt}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2">
            <div>
              <p className="text-[11px] text-slate-400">Title</p>
              <p className="font-bold text-sm text-slate-900 dark:text-white">{createdBill.type}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Student</p>
              <p className="font-bold text-sm text-slate-900 dark:text-white">
                {createdBill.student}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Category</p>
              <p className="font-bold text-sm text-slate-900 dark:text-white">
                {createdBill.category}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Amount</p>
              <p className="font-display font-bold text-base text-emerald-600 dark:text-emerald-400">
                Rs. {createdBill.amount.toLocaleString()}
              </p>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400 dark:border-white/10">
          Click any bill product button above to invoke the Factory Method.
        </div>
      )}

      {logs.length > 0 && (
        <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
          <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
            What Just Happened:
          </p>
          {logs.map((log, i) => (
            <p key={i}>✓ {log}</p>
          ))}
        </div>
      )}
    </Card>
  );
}

export default FactoryMethodDemo;
