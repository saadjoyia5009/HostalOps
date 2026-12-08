import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Plus,
  Bed,
  Users,
  DollarSign,
  Edit2,
  Trash2,
  CheckCircle2,
  Layers,
  ArrowRight,
  Info,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card } from "../../../components/ui";
import { AdminPageHeader } from "../../../components/layout/AdminPageHeader";
import { getRoomImage } from "../../../lib/roomImages";
import { useRooms as useRoomStore } from "../../../store";
import { buildHostelTree } from "./HostelComposite";
import { RoomFormModal } from "../roomMap/RoomFormModal";
import { DeleteConfirmModal } from "../roomMap/DeleteConfirmModal";
import { ManageFloorsModal } from "../roomMap/ManageFloorsModal";

export function Structure() {
  const {
    rooms,
    floors,
    floorConfigurations,
    stats,
    addRoom,
    updateRoom,
    deleteRoom,
    addFloor,
    updateFloor,
    renameFloor,
    deleteFloor,
  } = useRoomStore();

  const [expandedNodes, setExpandedNodes] = useState({
    hostel: true,
    "wing-Disbuddies Hostel": true,
  });

  const [editingRoom, setEditingRoom] = useState(null);
  const [deletingRoom, setDeletingRoom] = useState(null);
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [isFloorsModalOpen, setIsFloorsModalOpen] = useState(false);

  // Compute room counts per floor
  const roomCountsByFloor = useMemo(() => {
    const counts = {};
    for (const floor of floors) {
      counts[floor] = rooms.filter((r) => r.floor === floor).length;
    }
    return counts;
  }, [rooms, floors]);

  // Build the Composite Pattern hierarchy
  const hostelTree = useMemo(
    () => buildHostelTree(rooms, floors, floorConfigurations),
    [rooms, floors, floorConfigurations]
  );

  const toggleNode = (nodeId) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [nodeId]: !prev[nodeId],
    }));
  };

  const handleExpandAll = () => {
    const all = { hostel: true };
    all["wing-Disbuddies Hostel"] = true;
    floors.forEach((f) => {
      all[`floor-${f}`] = true;
    });
    setExpandedNodes(all);
  };

  const handleCollapseAll = () => {
    setExpandedNodes({ hostel: true });
  };

  const handleSaveRoom = async (formData) => {
    try {
      if (editingRoom) {
        await updateRoom(editingRoom.id, formData);
        toast.success(`Room ${formData.no} updated.`);
        setEditingRoom(null);
      } else {
        const created = await addRoom(formData);
        toast.success(`Room ${created?.no || formData.no} added.`);
        setIsAddRoomOpen(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to save room.");
    }
  };

  const handleConfirmDelete = async (roomId) => {
    try {
      const deleted = await deleteRoom(roomId);
      toast.success(`Room ${deleted?.no || ""} deleted.`);
      setDeletingRoom(null);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to delete room.");
    }
  };

  const totalBeds = hostelTree.getTotalBeds();
  const vacantBeds = hostelTree.getVacantCount();
  const occupiedBeds = hostelTree.getOccupiedCount();
  const totalRevenue = hostelTree.calculateRevenue();
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <AdminPageHeader
        eyebrow="Architectural Topology"
        title="Hostel Structure & Hierarchy"
        description="Hierarchical view: Hostel → Wing → Floor → Room → Bed. Aggregates bed counts, occupancy rates, and revenue across all levels."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsFloorsModalOpen(true)}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <Layers size={16} className="mr-1.5" /> Manage Floors
            </Button>
            <Button
              onClick={() => {
                setEditingRoom(null);
                setIsAddRoomOpen(true);
              }}
              className="bg-white text-indigo-700 shadow-glow hover:bg-indigo-50"
            >
              <Plus size={16} className="mr-1.5" /> + Add Room
            </Button>
          </>
        }
      />

      {/* Aggregate KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Capacity
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {totalBeds} <span className="text-sm font-normal text-slate-400">Beds</span>
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10">
            <div className="h-full rounded-full bg-indigo-500" style={{ width: "100%" }} />
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Occupancy Rate
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-600 dark:text-rose-400">
            {occupancyRate}%{" "}
            <span className="text-xs font-normal text-slate-400">({occupiedBeds} occupied)</span>
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-rose-500 transition-all"
              style={{ width: `${occupancyRate}%` }}
            />
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Vacant Inventory
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {vacantBeds} <span className="text-sm font-normal text-slate-400">Available</span>
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${totalBeds > 0 ? (vacantBeds / totalBeds) * 100 : 0}%` }}
            />
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Monthly Revenue
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Rs. {totalRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Aggregated via composite traversal</p>
        </Card>
      </div>

      {/* Main Composite Tree Card */}
      <Card className="overflow-hidden p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Building2 className="text-indigo-600 dark:text-indigo-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {hostelTree.name}
              </h2>
              <p className="text-xs text-slate-500">{hostelTree.metadata.description}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleExpandAll} className="px-3 py-1.5 text-xs">
              Expand All
            </Button>
            <Button variant="ghost" onClick={handleCollapseAll} className="px-3 py-1.5 text-xs">
              Collapse All
            </Button>
          </div>
        </div>

        {/* Tree Root Node */}
        <div className="space-y-4">
          {hostelTree.getChildren().map((wingNode) => {
            const wingKey = `wing-${wingNode.metadata.code || wingNode.name}`;
            const isWingExpanded = expandedNodes[wingKey];
            const wingVacant = wingNode.getVacantCount();
            const wingOccupied = wingNode.getOccupiedCount();
            const wingBeds = wingNode.getTotalBeds();
            const wingRevenue = wingNode.calculateRevenue();

            return (
              <div
                key={wingNode.name}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/50 dark:border-white/10 dark:bg-white/5"
              >
                {/* Wing Level (Composite) */}
                <div
                  onClick={() => toggleNode(wingKey)}
                  className="flex cursor-pointer items-center justify-between p-4 transition hover:bg-slate-100/70 dark:hover:bg-white/10"
                >
                  <div className="flex items-center gap-3.5">
                    <button className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {isWingExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-slate-900 dark:text-white">
                          {wingNode.name}
                        </span>
                        <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
                          Composite Node
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {wingNode.getChildren().length} Floors · {wingBeds} Beds Capacity
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {wingVacant} Vacant Beds
                    </span>
                    <span className="text-slate-400">|</span>
                    <span className="text-slate-700 dark:text-slate-300">
                      Rs. {wingRevenue.toLocaleString()}/mo
                    </span>
                  </div>
                </div>

                {/* Floors inside Wing */}
                <AnimatePresence>
                  {isWingExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden border-t border-slate-200/80 bg-white p-4 space-y-4 dark:border-white/10 dark:bg-[#111832]"
                    >
                      {wingNode.getChildren().map((floorNode) => {
                        const floorKey = `floor-${floorNode.metadata.floorName}`;
                        const isFloorExpanded =
                          expandedNodes[floorKey] !== undefined ? expandedNodes[floorKey] : true;
                        const floorRooms = floorNode.getChildren();
                        const floorVacant = floorNode.getVacantCount();
                        const floorBeds = floorNode.getTotalBeds();
                        const floorOccupied = floorNode.getOccupiedCount();
                        const floorOccPct = floorBeds > 0 ? Math.round((floorOccupied / floorBeds) * 100) : 0;
                        const floorRevenue = floorNode.calculateRevenue();

                        return (
                          <div
                            key={floorNode.name}
                            className="rounded-xl border border-slate-200/70 p-3.5 transition dark:border-white/5"
                          >
                            {/* Floor Header */}
                            <div
                              onClick={() => toggleNode(floorKey)}
                              className="flex flex-col gap-2.5 cursor-pointer sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="flex items-center gap-3">
                                <button className="grid h-6 w-6 shrink-0 place-items-center rounded bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
                                  {isFloorExpanded ? (
                                    <ChevronDown size={14} />
                                  ) : (
                                    <ChevronRight size={14} />
                                  )}
                                </button>
                                <div>
                                  <span className="font-bold text-slate-800 dark:text-white">
                                    {floorNode.name}
                                  </span>
                                  <span className="ml-2 text-xs text-slate-400">
                                    ({floorRooms.length} rooms · {floorOccupied}/{floorBeds} beds)
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-3 text-xs">
                                <div className="flex items-center gap-2 min-w-[120px]">
                                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                                      style={{ width: `${floorOccPct}%` }}
                                    />
                                  </div>
                                  <span className="text-[11px] font-semibold text-slate-500">
                                    {floorOccPct}%
                                  </span>
                                </div>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
                                  {floorVacant} vacant beds
                                </span>
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                  Rs. {floorRevenue.toLocaleString()}
                                </span>
                              </div>
                            </div>

                            {/* Rooms (Leaf Nodes) */}
                            <AnimatePresence>
                              {isFloorExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.22, ease: "easeOut" }}
                                  className="mt-3.5 overflow-hidden grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                                >
                                  {floorRooms.map((roomLeaf) => {
                                    const r = roomLeaf.room;
                                    const isVacant = r.status === "Vacant";
                                    const isOccupied = r.status === "Occupied";
                                    const isBooked = r.status === "Booked";
                                    const typeBadge =
                                      r.type === "Single"
                                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                        : r.type === "Triple"
                                          ? "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                                          : "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300";

                                    return (
                                      <div
                                        key={r.id}
                                        className="group relative flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/5"
                                      >
                                        <div>
                                          <div className="mb-2.5 aspect-[16/10] w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-900">
                                            <img
                                              src={getRoomImage(r.type)}
                                              alt={`${r.type} Room ${r.no}`}
                                              loading="lazy"
                                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                          </div>
                                          <div className="flex items-center justify-between gap-1">
                                            <h4 className="font-display font-bold text-slate-900 dark:text-white">
                                              Room {r.no}
                                            </h4>
                                            <span
                                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                isVacant
                                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                                                  : isOccupied
                                                    ? "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                                                    : isBooked
                                                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                                                      : "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300"
                                              }`}
                                            >
                                              {r.status}
                                            </span>
                                          </div>
                                          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                                            <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${typeBadge}`}>
                                              {r.type} · {r.beds} {r.beds === 1 ? "bed" : "beds"}
                                            </span>
                                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                                              Rs. {Number(r.rent).toLocaleString()}
                                            </span>
                                          </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2 dark:border-white/5">
                                          <button
                                            onClick={() => setEditingRoom(r)}
                                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-white/10"
                                            title="Edit room"
                                          >
                                            <Edit2 size={13} />
                                          </button>
                                          <button
                                            onClick={() => setDeletingRoom(r)}
                                            disabled={!isVacant && r.status !== "Maintenance"}
                                            className={`rounded-lg p-1.5 transition ${
                                              !isVacant && r.status !== "Maintenance"
                                                ? "cursor-not-allowed opacity-30 text-slate-400"
                                                : "text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/30"
                                            }`}
                                            title={
                                              !isVacant && r.status !== "Maintenance"
                                                ? `Cannot delete: currently ${r.status}`
                                                : "Delete room"
                                            }
                                          >
                                            <Trash2 size={13} />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Add / Edit Room Modal */}
      <AnimatePresence>
        {isAddRoomOpen && (
          <RoomFormModal
            isOpen={isAddRoomOpen}
            onClose={() => setIsAddRoomOpen(false)}
            onSubmit={handleSaveRoom}
            floors={floors}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingRoom && (
          <RoomFormModal
            isOpen={Boolean(editingRoom)}
            onClose={() => setEditingRoom(null)}
            onSubmit={handleSaveRoom}
            initialData={editingRoom}
            floors={floors}
          />
        )}
      </AnimatePresence>

      {/* Floor Management Modal */}
      <AnimatePresence>
        {isFloorsModalOpen && (
          <ManageFloorsModal
            isOpen={isFloorsModalOpen}
            onClose={() => setIsFloorsModalOpen(false)}
            floors={floors}
            floorConfigurations={floorConfigurations}
            roomCountsByFloor={roomCountsByFloor}
            onAddFloor={addFloor}
            onUpdateFloor={updateFloor}
            onRenameFloor={renameFloor}
            onDeleteFloor={deleteFloor}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingRoom && (
          <DeleteConfirmModal
            isOpen={Boolean(deletingRoom)}
            room={deletingRoom}
            onClose={() => setDeletingRoom(null)}
            onConfirm={handleConfirmDelete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
