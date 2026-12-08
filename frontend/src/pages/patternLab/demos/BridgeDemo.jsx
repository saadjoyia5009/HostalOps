import { useState } from "react";
import { motion } from "framer-motion";
import { FileCode, FileText, RotateCcw, CheckCircle, Split } from "lucide-react";
import {
  HtmlRenderer,
  PdfRenderer,
  PaymentReceipt,
  DepositReceipt,
} from "../../../patterns/structural/bridge";
import { Button, Card } from "../../../components/ui";

export function BridgeDemo() {
  const [selectedCell, setSelectedCell] = useState(null); // { receiptType: 'Payment' | 'Deposit', rendererType: 'HTML' | 'PDF' }
  const [renderedOutput, setRenderedOutput] = useState(null);
  const [logs, setLogs] = useState([]);

  const handleSelect = (receiptType, rendererType) => {
    setSelectedCell({ receiptType, rendererType });

    const renderer = rendererType === "HTML" ? new HtmlRenderer() : new PdfRenderer();
    const receipt =
      receiptType === "Payment"
        ? new PaymentReceipt(renderer, "Ayesha Khan", 18500)
        : new DepositReceipt(renderer, "Ayesha Khan", 25000);

    const result = receipt.generate();
    setRenderedOutput(result);

    setLogs([
      `1. Instantiated Implementor: new ${rendererType === "HTML" ? "HtmlRenderer" : "PdfRenderer"}()`,
      `2. Instantiated Abstraction: new ${receiptType === "Payment" ? "PaymentReceipt" : "DepositReceipt"}(renderer, "Ayesha Khan")`,
      `3. Bridge execution: receipt.generate() -> delegated to renderer.renderDocument()`,
      `4. Demonstrated independence: Abstraction and Implementor can evolve without cross-coupling.`,
    ]);
  };

  const handleReset = () => {
    setSelectedCell(null);
    setRenderedOutput(null);
    setLogs([]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Bridge: Decoupled Abstraction x Implementation 2x2 Matrix
          </h3>
          <p className="text-xs text-slate-500">
            Click any cell in the 2x2 matrix to combine a Receipt abstraction with an independent
            Renderer implementor.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* 2x2 Interactive Matrix */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Split size={16} className="text-indigo-600 dark:text-indigo-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Select Intersection in 2x2 Matrix:
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Row 1: Payment Receipt */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-2 dark:border-white/10">
            <span className="font-bold text-xs uppercase text-indigo-600 dark:text-indigo-400">
              Abstraction: PaymentReceipt (Rs. 18.5k)
            </span>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                size="sm"
                variant={
                  selectedCell?.receiptType === "Payment" && selectedCell?.rendererType === "HTML"
                    ? "default"
                    : "secondary"
                }
                onClick={() => handleSelect("Payment", "HTML")}
                className="text-xs"
              >
                Render via HTML
              </Button>
              <Button
                size="sm"
                variant={
                  selectedCell?.receiptType === "Payment" && selectedCell?.rendererType === "PDF"
                    ? "default"
                    : "secondary"
                }
                onClick={() => handleSelect("Payment", "PDF")}
                className="text-xs"
              >
                Render via PDF
              </Button>
            </div>
          </div>

          {/* Row 2: Deposit Receipt */}
          <div className="rounded-2xl border border-slate-200 p-4 space-y-2 dark:border-white/10">
            <span className="font-bold text-xs uppercase text-violet-600 dark:text-violet-400">
              Abstraction: DepositReceipt (Rs. 25k)
            </span>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                size="sm"
                variant={
                  selectedCell?.receiptType === "Deposit" && selectedCell?.rendererType === "HTML"
                    ? "default"
                    : "secondary"
                }
                onClick={() => handleSelect("Deposit", "HTML")}
                className="text-xs"
              >
                Render via HTML
              </Button>
              <Button
                size="sm"
                variant={
                  selectedCell?.receiptType === "Deposit" && selectedCell?.rendererType === "PDF"
                    ? "default"
                    : "secondary"
                }
                onClick={() => handleSelect("Deposit", "PDF")}
                className="text-xs"
              >
                Render via PDF
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Rendered Output Display */}
      {renderedOutput ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 dark:border-indigo-500/30 dark:bg-indigo-950/20 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-bold text-white">
              Format: {renderedOutput.format}
            </span>
            <span className="text-xs text-slate-500">Engine: {renderedOutput.meta.engine}</span>
          </div>

          <div className="rounded-xl bg-slate-950 p-4 text-xs font-mono text-cyan-300 overflow-x-auto whitespace-pre-wrap">
            {renderedOutput.rendered}
          </div>
        </motion.div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400 dark:border-white/10">
          Click any cell in the 2x2 matrix above to trigger Bridge generation.
        </div>
      )}

      {/* Logs */}
      {logs.length > 0 && (
        <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
          <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
            Bridge Architectural Decoupling:
          </p>
          {logs.map((log, i) => (
            <p key={i}>✓ {log}</p>
          ))}
        </div>
      )}
    </Card>
  );
}

export default BridgeDemo;
