import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  Bed,
  Search,
  Sparkles,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card } from "../../../components/ui";
import { AdminPageHeader } from "../../../components/layout/AdminPageHeader";
import { SmartImage } from "../../../components/ui/SmartImage";
import { getRoomImage } from "../../../lib/roomImages";
import { useRooms as useRoomStore, useStudents } from "../../../store";
import apiClient from "../../../lib/apiClient";

export function Allotment() {
  const roomStoreHook = useRoomStore();
  const { rooms, loading: roomsLoading } = roomStoreHook;
  const { students, loading: studentsLoading, actions: studentActions } = useStudents();

  // Student selection
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const urlStudentId = searchParams.get("studentId") || location.state?.studentId;
  const requestedRoomType = location.state?.roomType || "All";
  const [selectedStudentId, setSelectedStudentId] = useState(urlStudentId || "");
  const [studentSearch, setStudentSearch] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState(requestedRoomType);
  const [selectedRoomId, setSelectedRoomId] = useState("");

  useEffect(() => {
    if (location.state?.studentId) setSelectedStudentId(location.state.studentId);
    if (location.state?.roomType) setRoomTypeFilter(location.state.roomType);
  }, [location.state?.studentId, location.state?.roomType]);

  useEffect(() => {
    if (!selectedStudentId && students[0]?.id) setSelectedStudentId(students[0].id);
  }, [selectedStudentId, students]);

  // Rooms matching the selected/requested room type
  const typeRooms = useMemo(() => {
    if (roomTypeFilter === "All") return rooms;
    return rooms.filter((r) => r.type === roomTypeFilter);
  }, [rooms, roomTypeFilter]);

  // Allocatable rooms: Vacant OR partially-occupied (Booked) with at least one free bed
  const availableRooms = useMemo(
    () =>
      typeRooms.filter((r) => {
        if (r.status === "Maintenance") return false;
        const vacantCount = (r.bedSlots || []).filter((b) => b.isVacant).length;
        return vacantCount > 0 && (r.occupied || 0) < (r.beds || 1);
      }),
    [typeRooms],
  );

  // Room availability summary for the requested/filtered type
  const availabilitySummary = useMemo(() => {
    const totalRooms = typeRooms.length;
    const fullyVacant = typeRooms.filter(
      (r) => r.status !== "Maintenance" && (r.occupied || 0) === 0,
    ).length;
    const partiallyOccupied = typeRooms.filter(
      (r) => r.status !== "Maintenance" && (r.occupied || 0) > 0 && (r.occupied || 0) < (r.beds || 1),
    ).length;
    const totalAvailableBeds = availableRooms.reduce(
      (sum, r) => sum + (r.bedSlots || []).filter((b) => b.isVacant).length,
      0,
    );
    return { totalRooms, fullyVacant, partiallyOccupied, totalAvailableBeds };
  }, [typeRooms, availableRooms]);

  useEffect(() => {
    if (!availableRooms.length) {
      setSelectedRoomId("");
      return;
    }
    if (!availableRooms.some((r) => r.id === selectedRoomId)) {
      setSelectedRoomId(availableRooms[0].id);
    }
  }, [availableRooms, selectedRoomId]);

  const currentVacantRoom = useMemo(
    () => availableRooms.find((r) => r.id === selectedRoomId) || availableRooms[0] || null,
    [availableRooms, selectedRoomId],
  );
  const [selectedBedNo, setSelectedBedNo] = useState("");

  useEffect(() => {
    if (!currentVacantRoom) {
      setSelectedBedNo("");
      return;
    }
    const firstFree = (currentVacantRoom.bedSlots || []).find((b) => b.isVacant)?.bedNo || "";
    setSelectedBedNo(firstFree);
  }, [currentVacantRoom?.id, currentVacantRoom?.occupied]);

  // Execution steps state
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionLogs, setExecutionLogs] = useState([]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [selectedStudentId, students],
  );

  const filteredStudents = useMemo(() => {
    if (!students.length) return [];
    if (!studentSearch.trim()) return students.slice(0, 20);
    const q = studentSearch.toLowerCase();
    return students.filter(
      (s) =>
        (s.name || "").toLowerCase().includes(q) ||
        (s.rollNo || "").toLowerCase().includes(q),
    );
  }, [studentSearch, students]);

  const handleExecuteAllotment = async () => {
    if (!currentVacantRoom) {
      toast.error("No available room selected.");
      return;
    }
    if (!selectedStudent) {
      toast.error("Please select a student first.");
      return;
    }

    const freeBedObj = (currentVacantRoom.bedSlots || []).find(
      (bed) => bed.isVacant && (!selectedBedNo || bed.bedNo === selectedBedNo),
    ) || (currentVacantRoom.bedSlots || []).find((bed) => bed.isVacant);

    if (!freeBedObj) {
      toast.error("No vacant bed found in selected room.");
      return;
    }

    setIsExecuting(true);
    setExecutionLogs([
      `Allotting ${selectedStudent.name} to Room ${currentVacantRoom.no} (${freeBedObj.bedNo})...`,
    ]);

    try {
      await apiClient.post("/hostel/allotments", {
        studentId: selectedStudent.id,
        roomId: currentVacantRoom.id,
        bedNo: freeBedObj.bedNo,
        requestId: location.state?.requestId,
      });
      await Promise.all([roomStoreHook.actions.refresh(), studentActions.refresh()]);
      toast.success(`Successfully allotted ${selectedStudent.name} to Room ${currentVacantRoom.no}.`);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Allotment failed.");
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Loading state while data arrives */}
      {(roomsLoading || studentsLoading) && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-indigo-500" />
        </div>
      )}
      {!(roomsLoading || studentsLoading) && (
      <>
      <AdminPageHeader
        eyebrow="Allotment Command Centre"
        title="Bed Allotment & Transfer Engine"
        description="Review available rooms matching requested room type, inspect bed occupancy, and allot students directly."
      />

      {/* Availability Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: `Total ${roomTypeFilter === "All" ? "" : roomTypeFilter} Rooms`,
            value: availabilitySummary.totalRooms,
            color: "text-slate-900 dark:text-white",
          },
          {
            label: "Fully Vacant Rooms",
            value: availabilitySummary.fullyVacant,
            color: "text-emerald-600",
          },
          {
            label: "Partially Occupied",
            value: availabilitySummary.partiallyOccupied,
            color: "text-amber-600",
          },
          {
            label: "Available Beds",
            value: availabilitySummary.totalAvailableBeds,
            color: "text-indigo-600",
          },
        ].map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05, duration: 0.2 }}
            whileHover={{ y: -2 }}
          >
            <Card className="p-4 transition-shadow hover:shadow-md">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {item.label}
              </p>
              <p className={`mt-1 font-display text-2xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Column 1: Student Selector (4 cols) */}
        <Card className="p-5 lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
            <h3 className="font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users size={18} className="text-indigo-600" />
              Resident Roster
            </h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
              {students.length} applicants
            </span>
          </div>

          {/* Student Search */}
          <div className="relative">
            <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search by name or roll no..."
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </div>

          {/* Student List */}
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {filteredStudents.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">
                {studentsLoading ? "Loading students…" : "No students found."}
              </p>
            )}
            {filteredStudents.map((s) => {
              const isSelected = s.id === selectedStudentId;
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedStudentId(s.id)}
                  className={`w-full rounded-xl border p-2.5 text-left transition ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/70 shadow-xs dark:bg-indigo-950/30 dark:border-indigo-500"
                      : "border-slate-200/80 hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-xs text-slate-900 dark:text-white">{s.name}</p>
                    {s.request && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[10px] font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                        Pending Req
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {s.rollNo} · Dept. of Computer Science
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Student Dossier */}
          {selectedStudent && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Selected for Allotment
              </span>
              <p className="mt-1 font-bold text-sm text-slate-900 dark:text-white">
                {selectedStudent.name} ({selectedStudent.rollNo})
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Status: Verified Resident · Security Cleared
              </p>
            </div>
          )}
        </Card>

        {/* Column 2: Available Rooms & Bed Selection (8 cols) */}
        <Card className="p-5 lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-white/10">
            <div>
              <h3 className="font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bed size={18} className="text-emerald-600" />
                Available Rooms & Bed Selection
              </h3>
              <p className="text-[11px] text-slate-400">
                {location.state?.roomType
                  ? `Showing available ${location.state.roomType} rooms for ${location.state.studentName || "selected student"}`
                  : "Select a room type, room, and vacant bed to allot"}
              </p>
            </div>
            <div className="flex gap-1.5">
              {["All", "Single", "Double", "Triple"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setRoomTypeFilter(t)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-semibold transition ${
                    roomTypeFilter === t
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Selectable Available Rooms List */}
          {availableRooms.length > 0 && (
            <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
              {availableRooms.map((r) => {
                const freeBeds = (r.bedSlots || []).filter((b) => b.isVacant).length;
                const isSelected = currentVacantRoom?.id === r.id;
                const isPartial = (r.occupied || 0) > 0;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRoomId(r.id)}
                    className={`rounded-xl border p-2.5 text-left text-xs transition ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-500 dark:bg-indigo-950/30"
                        : "border-slate-200 hover:border-indigo-300 dark:border-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <b className="text-slate-900 dark:text-white">{r.no}</b>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          isPartial
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {r.occupied || 0}/{r.beds}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[10px] text-slate-500">
                      {r.floor} · {r.type}
                    </p>
                    <p className="mt-1 text-[10px] font-semibold text-indigo-600">
                      {freeBeds} bed{freeBeds > 1 ? "s" : ""} free
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {currentVacantRoom ? (
            <div className="space-y-4">
              {/* Bed & Room Visual Card */}
              <div className="relative overflow-hidden rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/10">
                <div className="relative mb-3 h-48 sm:h-52 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-900/60">
                  <SmartImage
                    src={getRoomImage(currentVacantRoom.type)}
                    alt={`Room ${currentVacantRoom.no}`}
                    fit="contain"
                    className="h-full w-full"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/65 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-xs font-bold text-white drop-shadow">
                    Room {currentVacantRoom.no} ({currentVacantRoom.floor} Floor)
                  </span>
                  <span className="absolute top-2.5 right-3 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {currentVacantRoom.occupied || 0}/{currentVacantRoom.beds} occupied
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg bg-white p-2 text-center shadow-2xs dark:bg-white/5">
                    <span className="text-slate-400 block text-[10px]">Room Type</span>
                    <b className="text-slate-800 dark:text-white">{currentVacantRoom.type}</b>
                  </div>
                  <div className="rounded-lg bg-white p-2 text-center shadow-2xs dark:bg-white/5">
                    <span className="text-slate-400 block text-[10px]">Selected Bed</span>
                    <b className="text-slate-800 dark:text-white">
                      {selectedBedNo ||
                        (currentVacantRoom.bedSlots || []).find((b) => b.isVacant)?.bedNo ||
                        "—"}
                    </b>
                  </div>
                  <div className="rounded-lg bg-white p-2 text-center shadow-2xs dark:bg-white/5">
                    <span className="text-slate-400 block text-[10px]">Monthly Rent</span>
                    <b className="text-emerald-700 dark:text-emerald-300">
                      Rs. {Number(currentVacantRoom.rent).toLocaleString()}
                    </b>
                  </div>
                </div>

                {/* Bed-level occupancy & selection */}
                <div className="mt-3 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Select Vacant Bed
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(currentVacantRoom.bedSlots || []).map((bed) => {
                      const isSelected = selectedBedNo === bed.bedNo;
                      return (
                        <motion.button
                          type="button"
                          key={bed.bedNo}
                          disabled={!bed.isVacant}
                          whileHover={bed.isVacant ? { scale: 1.02 } : undefined}
                          whileTap={bed.isVacant ? { scale: 0.98 } : undefined}
                          onClick={() => setSelectedBedNo(bed.bedNo)}
                          className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                            !bed.isVacant
                              ? "cursor-not-allowed border-rose-200/70 bg-rose-50/40 text-rose-400 dark:border-rose-500/20 dark:bg-rose-950/15 dark:text-rose-300/60"
                              : isSelected
                                ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/30 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                                : "border-emerald-200 bg-emerald-50/60 text-emerald-800 hover:border-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-950/20 dark:text-emerald-300"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 font-semibold">
                            <span>{bed.bedNo}</span>
                            <span
                              className={`h-2 w-2 rounded-full ${
                                !bed.isVacant
                                  ? "bg-rose-400"
                                  : isSelected
                                    ? "bg-indigo-600"
                                    : "bg-emerald-500"
                              }`}
                            />
                          </div>
                          <div className="truncate text-[10px]">
                            {bed.isVacant ? "Vacant" : bed.studentName || "Occupied"}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Execution Button */}
              <Button
                onClick={handleExecuteAllotment}
                disabled={isExecuting || !selectedStudent}
                loading={isExecuting}
                className="w-full py-3"
              >
                <Sparkles size={16} className="mr-2" />
                {selectedStudent
                  ? `Allot ${selectedStudent.name} to Room ${currentVacantRoom.no}`
                  : "Select a student first"}
              </Button>

              {/* Animated Facade Execution Log */}
              {isExecuting && (
                <div className="rounded-2xl bg-indigo-50/80 p-4 dark:bg-indigo-950/20 space-y-1.5">
                  <p className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    <Loader2 size={14} className="animate-spin" />
                    AllotmentFacade Execution in Progress:
                  </p>
                  <div className="space-y-1 text-[11px] font-mono text-slate-700 dark:text-slate-300">
                    {executionLogs.map((log) => (
                      <p key={log}>{log}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed p-8 text-center text-slate-400">
              No available rooms matching {roomTypeFilter} in current inventory.
            </div>
          )}
        </Card>
      </div>
      </>
      )}
    </div>
  );
}
