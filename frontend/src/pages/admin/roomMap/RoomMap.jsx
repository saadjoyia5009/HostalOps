import { useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Layers, BedDouble, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "../../../components/ui";
import { AdminPageHeader } from "../../../components/layout/AdminPageHeader";
import { useRooms as useRoomStore } from "../../../store";

import { RoomSummary } from "./RoomSummary";
import { RoomFilters } from "./RoomFilters";
import { RoomCard } from "./RoomCard";
import { RoomDetailsDrawer } from "./RoomDetailsDrawer";
import { RoomFormModal } from "./RoomFormModal";
import { ManageFloorsModal } from "./ManageFloorsModal";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

export function RoomMap() {
  const {
    rooms,
    floors,
    floorConfigurations,
    stats,
    addRoom,
    updateRoom,
    deleteRoom,
    transitionRoomState,
    addFloor,
    updateFloor,
    renameFloor,
    deleteFloor,
  } = useRoomStore();

  // Filter States
  const [search, setSearch] = useState("");
  const [selectedFloor, setSelectedFloor] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedType, setSelectedType] = useState("All");

  // Selection & Modal States
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [deletingRoom, setDeletingRoom] = useState(null);
  const [isFloorsModalOpen, setIsFloorsModalOpen] = useState(false);

  // Derive the active selected room
  const selectedRoom = useMemo(() => {
    return rooms.find((r) => r.id === selectedRoomId) || null;
  }, [rooms, selectedRoomId]);

  // Compute room counts per floor
  const roomCountsByFloor = useMemo(() => {
    const counts = {};
    for (const floor of floors) {
      counts[floor] = rooms.filter((r) => r.floor === floor).length;
    }
    return counts;
  }, [rooms, floors]);

  // Filtered rooms
  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      // 1. Search Query
      if (search.trim()) {
        const query = search.toLowerCase().trim();
        const matchesNo = room.no.toLowerCase().includes(query);
        const matchesFloor = room.floor.toLowerCase().includes(query);
        if (!matchesNo && !matchesFloor) return false;
      }

      // 2. Floor filter
      if (selectedFloor !== "All" && room.floor !== selectedFloor) {
        return false;
      }

      // 3. Status filter
      if (selectedStatus !== "All") {
        const normStatus = room.status === "Under Maintenance" ? "Maintenance" : room.status;
        if (normStatus !== selectedStatus) return false;
      }

      // 4. Type filter
      if (selectedType !== "All" && room.type !== selectedType) {
        return false;
      }

      return true;
    });
  }, [rooms, search, selectedFloor, selectedStatus, selectedType]);

  const hasActiveFilters =
    search.trim() !== "" ||
    selectedFloor !== "All" ||
    selectedStatus !== "All" ||
    selectedType !== "All";

  const clearAllFilters = () => {
    setSearch("");
    setSelectedFloor("All");
    setSelectedStatus("All");
    setSelectedType("All");
  };

  // Handlers for Add/Edit
  const handleSaveRoom = async (formData) => {
    try {
      if (editingRoom) {
        await updateRoom(editingRoom.id, formData);
        toast.success(`Room ${formData.no} updated successfully!`);
        setEditingRoom(null);
      } else {
        const created = await addRoom(formData);
        toast.success(`Room ${created.no} created successfully!`);
        setIsAddModalOpen(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Could not save room.");
    }
  };

  // Handler for Delete
  const handleConfirmDelete = async (roomId) => {
    try {
      const deleted = await deleteRoom(roomId);
      toast.success(`Room ${deleted.no} deleted successfully.`);
      if (selectedRoomId === roomId) {
        setSelectedRoomId(null);
      }
      setDeletingRoom(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete room.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <AdminPageHeader
        eyebrow="Hostel Administration"
        title="Room Map & Floor Plan"
        description="Interactive hostel floor plan. Click any room to inspect details, update room status, or manage room inventory."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsFloorsModalOpen(true)}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 dark:bg-white/10"
            >
              <Layers size={16} className="mr-1.5" /> Manage Floors
            </Button>
            <Button
              onClick={() => {
                setEditingRoom(null);
                setIsAddModalOpen(true);
              }}
              className="bg-white text-indigo-700 shadow-glow hover:bg-indigo-50"
            >
              <Plus size={16} className="mr-1.5" /> + Add Room
            </Button>
          </>
        }
      />

      {/* Summary Statistics */}
      <RoomSummary stats={stats} />

      {/* Filter and Search Bar */}
      <RoomFilters
        search={search}
        onSearchChange={setSearch}
        selectedFloor={selectedFloor}
        onFloorChange={setSelectedFloor}
        floors={floors}
        roomCountsByFloor={roomCountsByFloor}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        onClearFilters={clearAllFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Room Grid Section */}
      <section>
        <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <b>{filteredRooms.length}</b> of <b>{rooms.length}</b> rooms
            {selectedFloor !== "All" && ` on ${selectedFloor} Floor`}
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Vacant
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> Booked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Occupied
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-purple-500" /> Maintenance
            </span>
          </div>
        </div>

        {filteredRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/50 p-12 text-center dark:border-white/10 dark:bg-white/5">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              <AlertCircle size={24} />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
              No rooms match your filter criteria
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm">
              Try adjusting your search query, selecting another floor, or clearing active filters.
            </p>
            {hasActiveFilters && (
              <Button variant="secondary" onClick={clearAllFilters} className="mt-4 text-xs">
                Clear all filters
              </Button>
            )}
          </div>
        ) : selectedFloor === "All" ? (
          <div className="space-y-6">
            {Array.from(
              new Set([
                ...floors.filter((f) => filteredRooms.some((r) => r.floor === f)),
                ...filteredRooms.map((r) => r.floor),
              ]),
            ).map((floorName) => {
              const floorRooms = filteredRooms.filter((r) => r.floor === floorName);
              const totalBeds = floorRooms.reduce((sum, r) => sum + Number(r.beds || 0), 0);
              const occupiedBeds = floorRooms.reduce((sum, r) => sum + Number(r.occupied || 0), 0);
              return (
                <motion.div
                  key={floorName}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-2.5 backdrop-blur-sm dark:border-white/10 dark:bg-[#111832]/80">
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {floorName}
                      </h2>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <span>{floorRooms.length} rooms</span>
                      <span>·</span>
                      <span>
                        {occupiedBeds}/{totalBeds} beds occupied
                      </span>
                    </div>
                  </div>
                  <motion.div
                    layout
                    className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
                  >
                    <AnimatePresence>
                      {floorRooms.map((room) => (
                        <RoomCard
                          key={room.id}
                          room={room}
                          isSelected={selectedRoomId === room.id}
                          onClick={(r) => setSelectedRoomId(r.id)}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
          >
            <AnimatePresence>
              {filteredRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  isSelected={selectedRoomId === room.id}
                  onClick={(r) => setSelectedRoomId(r.id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* Details Slide-out Drawer */}
      <AnimatePresence>
        {selectedRoom && (
          <RoomDetailsDrawer
            room={selectedRoom}
            onClose={() => setSelectedRoomId(null)}
            onEdit={(r) => {
              setEditingRoom(r);
              setIsAddModalOpen(true);
            }}
            onDelete={(r) => setDeletingRoom(r)}
            onTransitionState={transitionRoomState}
          />
        )}
      </AnimatePresence>

      {/* Add / Edit Room Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <RoomFormModal
            isOpen={isAddModalOpen}
            onClose={() => {
              setIsAddModalOpen(false);
              setEditingRoom(null);
            }}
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
