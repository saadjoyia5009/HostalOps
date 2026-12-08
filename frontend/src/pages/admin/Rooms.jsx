import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BedDouble,
  Building,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Layers,
  X,
  ShieldCheck,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card, Input, AnimatedCounter } from "../../components/ui";
import { AdminPageHeader } from "../../components/layout/AdminPageHeader";
import { getRoomImage } from "../../lib/roomImages";
import { useRooms } from "../../store";
import { fadeUp, stagger } from "../../lib/motion";

// Abstract Factory: Room Package Specification
const RoomTypeFactory = {
  Single: {
    beds: 1,
    defaultRent: 18000,
    facilities: [
      "Attached Private Washroom",
      "Dedicated Study Desk & Ergonomic Chair",
      "Air Conditioner with Remote Control",
      "Personal High-Speed Wi-Fi Router",
      "Private Wardrobe with Safe Locker",
    ],
    accent: "from-indigo-500 to-violet-600",
    badge: "Premium Executive",
  },
  Double: {
    beds: 2,
    defaultRent: 12000,
    facilities: [
      "Shared En-Suite Bathroom",
      "Twin Study Tables with Power Outlets",
      "Wall-Mounted Room Heater & Ceiling Fan",
      "High-Speed Gigabit LAN & Wi-Fi",
      "Dual Secured Closets",
    ],
    accent: "from-blue-500 to-cyan-600",
    badge: "Standard Shared",
  },
  Triple: {
    beds: 3,
    defaultRent: 9000,
    facilities: [
      "Shared Floor Washroom Access",
      "Three Independent Study Corners",
      "Balcony / Natural Sunlight Access",
      "Three Heavy-Duty Steel Lockers",
      "Shared Bookshelf & Shoe Rack",
    ],
    accent: "from-emerald-500 to-teal-600",
    badge: "Economy Group",
  },
};

export function Rooms() {
  const { rooms, floors, stats, actions, loading } = useRooms();

  // Search & Filters
  const [search, setSearch] = useState("");
  const [selectedFloor, setSelectedFloor] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  // Selection & Bulk Actions
  const [selectedRoomIds, setSelectedRoomIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState("");

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [deletingRoom, setDeletingRoom] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    no: "",
    floor: "Ground",
    type: "Single",
    beds: 1,
    rent: 18000,
    description: "",
    status: "Vacant",
  });

  const openAddModal = () => {
    setEditingRoom(null);
    setFormData({
      no: "",
      floor: floors[0] || "Ground",
      type: "Single",
      beds: 1,
      rent: 18000,
      description: "",
      status: "Vacant",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    setFormData({
      no: room.no,
      floor: room.floor,
      type: room.type || "Single",
      beds: room.beds || 1,
      rent: room.rent || 18000,
      description: room.description || "",
      status: room.status || "Vacant",
    });
    setIsModalOpen(true);
  };

  const handleTypeChange = (newType) => {
    const factory = RoomTypeFactory[newType] || RoomTypeFactory.Single;
    setFormData((prev) => ({
      ...prev,
      type: newType,
      beds: factory.beds,
      rent: factory.defaultRent,
    }));
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    if (!formData.no.trim()) {
      toast.error("Room number is required");
      return;
    }
    try {
      if (editingRoom) {
        await actions.updateRoom(editingRoom.id, formData);
        toast.success(`Room ${formData.no} updated`);
      } else {
        await actions.addRoom(formData);
        toast.success(`Room ${formData.no} added`);
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.message || "Operation failed");
    }
  };

  const handleDelete = async () => {
    if (!deletingRoom) return;
    try {
      await actions.deleteRoom(deletingRoom.id);
      toast.success(`Room ${deletingRoom.no} deleted`);
      setDeletingRoom(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete room");
    }
  };

  // Bulk Actions
  const toggleSelectAll = () => {
    if (selectedRoomIds.length === filteredRooms.length) {
      setSelectedRoomIds([]);
    } else {
      setSelectedRoomIds(filteredRooms.map((r) => r.id));
    }
  };

  const toggleSelectRoom = (id) => {
    setSelectedRoomIds((prev) =>
      prev.includes(id) ? prev.filter((rId) => rId !== id) : [...prev, id],
    );
  };

  const handleBulkStatusChange = async (newStatus) => {
    if (!newStatus) return;
    let count = 0;
    for (const id of selectedRoomIds) {
      const room = rooms.find((r) => r.id === id);
      if (room && room.status !== newStatus) {
        try {
          await actions.updateRoom(id, { status: newStatus });
          count++;
        } catch (e) {
          console.error(e);
        }
      }
    }
    toast.success(`Updated ${count} room(s) to ${newStatus}`);
    setSelectedRoomIds([]);
    setBulkStatus("");
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedRoomIds.length} selected rooms?`)) return;
    let deletedCount = 0;
    for (const id of selectedRoomIds) {
      try {
        await actions.deleteRoom(id);
        deletedCount++;
      } catch (e) {
        console.error(e);
      }
    }
    toast.success(`Deleted ${deletedCount} room(s)`);
    setSelectedRoomIds([]);
  };

  // Filtered List
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchesSearch =
        search.trim() === "" ||
        r.no.toLowerCase().includes(search.toLowerCase()) ||
        r.type.toLowerCase().includes(search.toLowerCase());
      const matchesFloor = selectedFloor === "All" || r.floor === selectedFloor;
      const matchesType = selectedType === "All" || r.type === selectedType;
      const matchesStatus = selectedStatus === "All" || r.status === selectedStatus;
      return matchesSearch && matchesFloor && matchesType && matchesStatus;
    });
  }, [rooms, search, selectedFloor, selectedType, selectedStatus]);

  const currentFactory = RoomTypeFactory[formData.type] || RoomTypeFactory.Single;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Premium Header */}
      <AdminPageHeader
        eyebrow="Hostel Infrastructure & Inventory"
        title="Room Management"
        description="Configure room inventory, types, facilities and capacity across floors."
        actions={
          <Button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-white text-indigo-700 hover:bg-white/90 shadow-lg"
          >
            <Plus size={18} /> Add New Room
          </Button>
        }
      />

      {/* KPI Counters */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Rooms", count: stats.total, color: "text-indigo-600" },
          { label: "Vacant Beds", count: stats.vacant, color: "text-emerald-600" },
          {
            label: "Occupied / Booked",
            count: stats.occupied + stats.booked,
            color: "text-blue-600",
          },
          { label: "Maintenance", count: stats.maintenance, color: "text-rose-600" },
        ].map((stat) => (
          <Card key={stat.label} className="p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {stat.label}
            </p>
            <div className={`mt-2 font-display text-3xl font-bold ${stat.color}`}>
              <AnimatedCounter value={stat.count || 0} />
            </div>
          </Card>
        ))}
      </section>

      {/* Filter Chips & Search Bar */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={17}
            />
            <input
              type="text"
              placeholder="Search by room number or type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm dark:border-white/10 dark:bg-white/5"
            />
          </div>
          {search && (
            <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
              Clear Search
            </Button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-white/5 text-xs">
          <span className="font-bold text-slate-400 uppercase tracking-wider">Floor:</span>
          {["All", ...floors].map((f) => (
            <button
              key={f}
              onClick={() => setSelectedFloor(f)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                selectedFloor === f
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
              }`}
            >
              {f}
            </button>
          ))}

          <span className="ml-2 font-bold text-slate-400 uppercase tracking-wider">Type:</span>
          {["All", "Single", "Double", "Triple"].map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                selectedType === t
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
              }`}
            >
              {t}
            </button>
          ))}

          <span className="ml-2 font-bold text-slate-400 uppercase tracking-wider">Status:</span>
          {["All", "Vacant", "Booked", "Occupied", "Maintenance"].map((s) => (
            <button
              key={s}
              onClick={() => setSelectedStatus(s)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                selectedStatus === s
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </Card>

      {/* Bulk Action Bar */}
      <AnimatePresence>
        {selectedRoomIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-950 p-4 text-white shadow-xl"
          >
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-indigo-800 px-3 py-1 text-xs font-bold">
                {selectedRoomIds.length} Selected
              </span>
              <span className="text-sm">Batch actions for selected rooms:</span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={bulkStatus}
                onChange={(e) => {
                  setBulkStatus(e.target.value);
                  handleBulkStatusChange(e.target.value);
                }}
                className="rounded-xl bg-indigo-900 border border-indigo-700 px-3 py-1.5 text-xs text-white"
              >
                <option value="">Set Status...</option>
                <option value="Vacant">Vacant</option>
                <option value="Occupied">Occupied</option>
                <option value="Maintenance">Maintenance</option>
              </select>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleBulkDelete}
                className="flex items-center gap-1.5 text-rose-300 hover:bg-rose-950/50"
              >
                <Trash2 size={14} /> Delete Selected
              </Button>
              <button
                onClick={() => setSelectedRoomIds([])}
                className="text-xs text-indigo-300 hover:text-white underline ml-2"
              >
                Deselect All
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table (Desktop) & Cards (Mobile) */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-100 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <BedDouble size={44} className="mx-auto text-slate-300 mb-3" />
            <p className="font-semibold">No rooms match your filter criteria.</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() => {
                setSearch("");
                setSelectedFloor("All");
                setSelectedType("All");
                setSelectedStatus("All");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-slate-50/80 font-bold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    <th className="p-4 w-12">
                      <input
                        type="checkbox"
                        checked={
                          selectedRoomIds.length > 0 &&
                          selectedRoomIds.length === filteredRooms.length
                        }
                        onChange={toggleSelectAll}
                        className="rounded"
                      />
                    </th>
                    <th className="p-4">Room No</th>
                    <th className="p-4">Floor</th>
                    <th className="p-4">Type & Capacity</th>
                    <th className="p-4">Monthly Rent</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredRooms.map((room) => {
                    const isSelected = selectedRoomIds.includes(room.id);
                    return (
                      <tr
                        key={room.id}
                        className={`transition-colors hover:bg-indigo-50/40 dark:hover:bg-white/[0.04] ${
                          isSelected ? "bg-indigo-50/50 dark:bg-indigo-950/20" : ""
                        }`}
                      >
                        <td className="p-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectRoom(room.id)}
                            className="rounded"
                          />
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={getRoomImage(room.type)}
                              alt={`${room.type} Room ${room.no}`}
                              loading="lazy"
                              className="h-7 w-10 shrink-0 rounded-md border border-slate-200/80 object-cover dark:border-white/10"
                            />
                            <span className="font-bold text-indigo-700 dark:text-indigo-400">
                              Room {room.no}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-300">{room.floor}</td>
                        <td className="p-4">
                          <span className="font-semibold">{room.type}</span>
                          <span className="text-xs text-slate-400 block">
                            {room.beds} Bed{room.beds > 1 ? "s" : ""}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                          Rs. {Number(room.rent || 0).toLocaleString()}
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              room.status === "Vacant"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                : room.status === "Occupied"
                                  ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                                  : room.status === "Booked"
                                    ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                                    : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {room.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditModal(room)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-white/10"
                              title="Edit Room"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => setDeletingRoom(room)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20"
                              title="Delete Room"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="grid gap-3 p-4 md:hidden">
              {filteredRooms.map((room) => (
                <div
                  key={room.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-white/10 dark:bg-white/[0.02]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base text-indigo-700 dark:text-indigo-400">
                      Room {room.no}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        room.status === "Vacant"
                          ? "bg-emerald-100 text-emerald-700"
                          : room.status === "Occupied"
                            ? "bg-blue-100 text-blue-700"
                            : room.status === "Booked"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {room.status}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    {room.floor} Floor · {room.type} ({room.beds} Bed{room.beds > 1 ? "s" : ""})
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t pt-3 dark:border-white/5">
                    <span className="font-bold">Rs. {Number(room.rent || 0).toLocaleString()}</span>
                    <div className="flex gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEditModal(room)}>
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setDeletingRoom(room)}
                        className="text-rose-600"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* Add / Edit Room Modal (Abstract Factory Live Preview) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl dark:bg-[#111832] dark:border dark:border-white/10"
            >
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h2 className="text-xl font-bold">
                    {editingRoom ? `Edit Room ${editingRoom.no}` : "Add New Room"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Automatically configures beds, rent & amenities for the selected room type.
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveRoom} className="mt-5 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Room Number"
                    required
                    placeholder="e.g. 104, 205"
                    value={formData.no}
                    onChange={(e) => setFormData({ ...formData, no: e.target.value })}
                  />

                  <div>
                    <label className="block text-sm font-semibold mb-1">Floor Assignment</label>
                    <select
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    >
                      {floors.map((f) => (
                        <option key={f} value={f}>
                          {f} Floor
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Abstract Factory Type Selector */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Room Specification Factory
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Single", "Double", "Triple"].map((t) => {
                      const active = formData.type === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => handleTypeChange(t)}
                          className={`rounded-2xl border p-3 text-center transition ${
                            active
                              ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/10 dark:border-indigo-500 shadow-sm"
                              : "border-slate-200 dark:border-white/10 hover:border-slate-300"
                          }`}
                        >
                          <b className="block text-sm">{t}</b>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {RoomTypeFactory[t].beds} Bed(s) · Rs.{" "}
                            {RoomTypeFactory[t].defaultRent.toLocaleString()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Factory Product Preview Card with Animation */}
                <motion.div
                  key={formData.type}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/60 to-violet-50/40 p-4 dark:border-white/10 dark:from-indigo-950/20 dark:to-violet-950/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      <Sparkles size={14} /> {currentFactory.badge} Specification
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Standard Package Preview
                    </span>
                  </div>
                  <div className="grid gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {currentFactory.facilities.map((fac) => (
                      <div key={fac} className="flex items-center gap-2">
                        <Check size={13} className="text-emerald-600 shrink-0" />
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Monthly Rent (Rs.)"
                    type="number"
                    required
                    value={formData.rent}
                    onChange={(e) => setFormData({ ...formData, rent: Number(e.target.value) })}
                  />

                  <div>
                    <label className="block text-sm font-semibold mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    >
                      <option value="Vacant">Vacant</option>
                      <option value="Occupied">Occupied</option>
                      <option value="Booked">Booked</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t dark:border-white/5">
                  <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">{editingRoom ? "Save Changes" : "Create Room"}</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingRoom && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setDeletingRoom(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-[#111832] dark:border dark:border-white/10"
            >
              <div className="flex items-center gap-3 text-rose-600 mb-3">
                <AlertCircle size={28} />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete Room</h3>
              </div>
              <p className="text-sm text-slate-500">
                Are you sure you want to delete <b>Room {deletingRoom.no}</b> ({deletingRoom.floor}{" "}
                Floor)? This action is irreversible.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setDeletingRoom(null)}>
                  Cancel
                </Button>
                <Button onClick={handleDelete} className="bg-rose-600 hover:bg-rose-700 text-white">
                  Confirm Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Rooms;
