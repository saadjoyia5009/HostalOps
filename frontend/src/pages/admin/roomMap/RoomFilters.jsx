import { Search, X, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "../../../components/ui";

export function RoomFilters({
  search,
  onSearchChange,
  selectedFloor,
  onFloorChange,
  floors,
  roomCountsByFloor,
  selectedStatus,
  onStatusChange,
  selectedType,
  onTypeChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white/80 p-4 backdrop-blur-md dark:border-white/10 dark:bg-[#111832]/80">
      {/* Top row: Search and dropdown filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search input */}
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by room number (e.g. 101, 204)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            <option value="All">All Statuses</option>
            <option value="Vacant">Vacant</option>
            <option value="Booked">Booked</option>
            <option value="Occupied">Occupied</option>
            <option value="Maintenance">Maintenance</option>
          </select>

          {/* Type filter */}
          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value)}
            aria-label="Filter by type"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            <option value="All">All Types</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Triple">Triple</option>
          </select>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={onClearFilters}
              className="px-3 py-2 text-xs text-rose-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20"
            >
              <X size={14} className="mr-1 inline" /> Clear
            </Button>
          )}
        </div>
      </div>

      {/* Floor selection tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Filter size={13} /> Floors:
        </span>
        <button
          onClick={() => onFloorChange("All")}
          className={`relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            selectedFloor === "All"
              ? "text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          }`}
        >
          {selectedFloor === "All" && (
            <motion.span
              layoutId="roomMapFloorPill"
              className="absolute inset-0 rounded-xl bg-indigo-600 shadow-glow"
              transition={{ type: "spring", stiffness: 450, damping: 35 }}
            />
          )}
          <span className="relative z-10">All Floors</span>
        </button>
        {floors.map((floor) => {
          const count = roomCountsByFloor[floor] || 0;
          const isActive = selectedFloor === floor;
          return (
            <button
              key={floor}
              onClick={() => onFloorChange(floor)}
              className={`relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="roomMapFloorPill"
                  className="absolute inset-0 rounded-xl bg-indigo-600 shadow-glow"
                  transition={{ type: "spring", stiffness: 450, damping: 35 }}
                />
              )}
              <span className="relative z-10">{floor}</span>
              <span
                className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
