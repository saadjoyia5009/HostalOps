import { useState } from "react";
import { motion } from "framer-motion";
import { Bed, Home, DollarSign, RotateCcw, CheckCircle, Sparkles } from "lucide-react";
import {
  SingleRoomFactory,
  DoubleRoomFactory,
  TripleRoomFactory,
} from "../../../patterns/creational/abstractFactory";
import { Button, Card } from "../../../components/ui";

export function AbstractFactoryDemo() {
  const [selectedType, setSelectedType] = useState("Single");
  const [assembledFamily, setAssembledFamily] = useState(null);
  const [logs, setLogs] = useState([]);

  const assemble = (type) => {
    setSelectedType(type);
    let factory;
    let factoryName;

    if (type === "Single") {
      factory = new SingleRoomFactory();
      factoryName = "SingleRoomFactory";
    } else if (type === "Double") {
      factory = new DoubleRoomFactory();
      factoryName = "DoubleRoomFactory";
    } else {
      factory = new TripleRoomFactory();
      factoryName = "TripleRoomFactory";
    }

    const room = factory.createRoom();
    const beds = factory.createBeds();
    const rentPlan = factory.createRentPlan();

    setAssembledFamily({ type, room, beds, rentPlan });
    setLogs([
      `1. Instantiated concrete factory: ${factoryName}`,
      `2. Called ${factoryName}.createRoom() -> Created ${room.type}`,
      `3. Called ${factoryName}.createBeds() -> Produced ${beds.length} bed specification(s)`,
      `4. Called ${factoryName}.createRentPlan() -> Initialized base rent Rs. ${rentPlan.baseRent.toLocaleString()}`,
    ]);
  };

  const handleReset = () => {
    setAssembledFamily(null);
    setLogs([]);
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-white/10">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Abstract Factory: Room Family Generator
          </h3>
          <p className="text-xs text-slate-500">
            Pick a room specification type. The factory creates matching room layout, beds, and
            pricing plan.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1.5" /> Reset Demo
        </Button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Select Factory:
        </span>
        {["Single", "Double", "Triple"].map((type) => (
          <Button
            key={type}
            variant={selectedType === type && assembledFamily ? "default" : "secondary"}
            onClick={() => assemble(type)}
            className="text-xs"
          >
            {type}RoomFactory
          </Button>
        ))}
      </div>

      {/* Animated Result Panel */}
      {assembledFamily ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {/* Room Spec */}
          <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4 dark:border-violet-500/30 dark:bg-violet-950/20 space-y-2">
            <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300">
              <Home size={16} />
              <b className="text-xs uppercase tracking-wider">Room Shell Spec</b>
            </div>
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              {assembledFamily.room.type}
            </p>
            <p className="text-xs text-slate-500">Area: {assembledFamily.room.size}</p>
            <span className="inline-block rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-800 dark:bg-violet-500/20 dark:text-violet-300">
              {assembledFamily.room.privateBath ? "Private Attached Bath" : "Common Wing Bath"}
            </span>
          </div>

          {/* Beds Spec */}
          <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 dark:border-sky-500/30 dark:bg-sky-950/20 space-y-2">
            <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300">
              <Bed size={16} />
              <b className="text-xs uppercase tracking-wider">Bed Configuration</b>
            </div>
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              {assembledFamily.beds.length} Standard Beds
            </p>
            <div className="space-y-1">
              {assembledFamily.beds.map((b) => (
                <p key={b.id} className="text-xs text-slate-600 dark:text-slate-300">
                  • {b.type} ({b.mattress})
                </p>
              ))}
            </div>
          </div>

          {/* Rent Plan */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/20 space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
              <DollarSign size={16} />
              <b className="text-xs uppercase tracking-wider">Rent & Deposit Plan</b>
            </div>
            <p className="font-display text-base font-bold text-emerald-600 dark:text-emerald-400">
              Rs. {assembledFamily.rentPlan.baseRent.toLocaleString()} / mo
            </p>
            <p className="text-xs text-slate-500">
              Deposit: Rs. {assembledFamily.rentPlan.deposit.toLocaleString()}
            </p>
            <div className="flex flex-wrap gap-1">
              {assembledFamily.rentPlan.amenities.map((a, i) => (
                <span
                  key={i}
                  className="text-[10px] bg-white px-2 py-0.5 rounded-md text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300"
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400 dark:border-white/10">
          Click any factory button above to trigger the Abstract Factory family assembly.
        </div>
      )}

      {/* Execution Log */}
      {logs.length > 0 && (
        <div className="rounded-2xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 space-y-1">
          <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-2">
            What Just Happened (Execution Trace):
          </p>
          {logs.map((log, i) => (
            <p key={i}>✓ {log}</p>
          ))}
        </div>
      )}
    </Card>
  );
}

export default AbstractFactoryDemo;
