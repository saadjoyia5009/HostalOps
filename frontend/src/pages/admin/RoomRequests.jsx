import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Bed,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
  X,
  Building,
  Calendar,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  Filter,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button, Card } from "../../components/ui";
import { AdminPageHeader } from "../../components/layout/AdminPageHeader";
import { getRoomImage } from "../../lib/roomImages";
import { useRoomRequests, useRoomOffers } from "../../store";
import { roomService } from "../../services";

const TABS = ["Pending", "Approved", "Rejected"];

export function RoomRequests() {
  const navigate = useNavigate();
  const { data: requests, actions, loading } = useRoomRequests();
  const { offers, actions: offerActions } = useRoomOffers();
  const [activeTab, setActiveTab] = useState("Pending");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [offerModalReq, setOfferModalReq] = useState(null);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [loadingOfferRooms, setLoadingOfferRooms] = useState(false);
  const [offerRoomId, setOfferRoomId] = useState("");
  const [offerBedNo, setOfferBedNo] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [sendingOffer, setSendingOffer] = useState(false);

  const getFilteredRequests = (tab) => {
    return (requests || []).filter((x) => (x.status || "Pending") === tab);
  };

  const filteredRequests = getFilteredRequests(activeTab);

  const handleApprove = async (req) => {
    setProcessingId(req.id);
    try {
      await actions.updateRoomRequestStatus(req.id, "Approved");
      toast.success(`Request for ${req.studentName || req.name} approved!`);
      // Navigate to /admin/allotment with preselected student
      navigate("/admin/allotment", {
        state: {
          studentId: req.studentId || "s0",
          requestId: req.id,
          studentName: req.studentName || req.name,
          rollNo: req.rollNo,
          roomType: req.roomType,
          floorPreference: req.floorPreference,
        },
      });
    } catch (err) {
      toast.error(err.message || "Failed to approve request");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (req) => {
    setProcessingId(req.id);
    try {
      await actions.updateRoomRequestStatus(req.id, "Rejected");
      toast.success(`Request for ${req.studentName || req.name} marked as rejected.`);
      if (selectedRequest?.id === req.id) {
        setSelectedRequest((prev) => (prev ? { ...prev, status: "Rejected" } : null));
      }
    } catch (err) {
      toast.error(err.message || "Failed to reject request");
    } finally {
      setProcessingId(null);
    }
  };

  const openOfferModal = async (req) => {
    setOfferModalReq(req);
    setOfferRoomId("");
    setOfferBedNo("");
    setOfferMessage("");
    setLoadingOfferRooms(true);
    try {
      const rooms = await roomService.getAvailableRooms(req.roomType);
      const altRooms = rooms.filter(
        (r) =>
          (r.floor || "").toLowerCase() !== (req.floorPreference || "").toLowerCase(),
      );
      const list = altRooms.length > 0 ? altRooms : rooms;
      setAvailableRooms(list);
      if (list[0]) {
        setOfferRoomId(list[0].id);
        const firstBed = (list[0].bedSlots || []).find((b) => b.isVacant);
        if (firstBed) setOfferBedNo(firstBed.bedNo);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to load available rooms");
    } finally {
      setLoadingOfferRooms(false);
    }
  };

  const handleSendOffer = async (e) => {
    e.preventDefault();
    if (!offerModalReq || !offerRoomId || !offerBedNo) {
      toast.error("Select a room and a vacant bed.");
      return;
    }
    setSendingOffer(true);
    try {
      await offerActions.createRoomOffer({
        requestId: offerModalReq.id,
        studentId: offerModalReq.studentId,
        roomId: offerRoomId,
        bedNo: offerBedNo,
        message: offerMessage,
      });
      toast.success(`Alternative room offer sent to ${offerModalReq.studentName}!`);
      setOfferModalReq(null);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to send room offer.");
    } finally {
      setSendingOffer(false);
    }
  };

  const selectedOfferRoom = availableRooms.find((r) => r.id === offerRoomId) || null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <AdminPageHeader
        eyebrow="Accommodation Management"
        title="Room Allocation Requests"
        description="Review and manage incoming room change or boarding applications with real-time student synchronization."
      />

      {/* Tabs with sliding indicator */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 dark:border-white/10">
        <div className="relative flex rounded-2xl bg-slate-100 p-1.5 dark:bg-white/5">
          {TABS.map((tab) => {
            const count = getFilteredRequests(tab).length;
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "text-indigo-600 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="roomReqTabIndicator"
                    className="absolute inset-0 rounded-xl bg-white shadow-soft dark:bg-white/10"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  />
                )}
                <span className="relative z-10">{tab}</span>
                <span
                  className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                      : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-400">Total Requests: {requests?.length || 0}</span>
      </div>

      {/* Requests Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filteredRequests.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="col-span-full rounded-2xl border border-dashed border-slate-200 p-12 text-center dark:border-white/10"
            >
              <Users className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
              <h3 className="mt-3 font-semibold text-slate-700 dark:text-slate-200">
                No {activeTab.toLowerCase()} requests
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                There are currently no room requests in the {activeTab.toLowerCase()} queue.
              </p>
            </motion.div>
          ) : (
            filteredRequests.map((req) => {
              const name = req.studentName || req.name || "Student Resident";
              const initials = name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();
              const isPending = !req.status || req.status === "Pending";
              const isApproved = req.status === "Approved";
              const isRejected = req.status === "Rejected";

              return (
                <motion.div
                  key={req.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="flex flex-col justify-between p-5 transition hover:shadow-glow">
                    <div>
                      {/* Top Bar */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 font-display text-sm font-bold text-white shadow-soft">
                            {initials}
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">{name}</h3>
                            <p className="text-xs text-slate-400">{req.rollNo || "FA2200"}</p>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isApproved
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : isRejected
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                          }`}
                        >
                          {req.status || "Pending"}
                        </span>
                      </div>

                      {/* Details Badge Row */}
                      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-1.5 rounded-xl bg-slate-50 p-2 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                          <Bed size={14} className="text-indigo-500" />
                          <span>{req.roomType || "Double"} Room</span>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-xl bg-slate-50 p-2 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                          <Building size={14} className="text-violet-500" />
                          <span>{req.floorPreference || "Any floor"}</span>
                        </div>
                        <div className="col-span-2 rounded-xl bg-slate-50 p-2 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                          <span className="font-semibold">{req.billingCategory || "Room Only"}</span>
                          {req.billingCategory === "Room + Mess" && (
                            <span> · {req.messPlan || "Selected plan"} · Rs. {Number(req.messMonthlyFee || 0).toLocaleString()}/month</span>
                          )}
                        </div>
                      </div>

                      {/* Date & Remarks */}
                      <div className="mt-3 flex items-center gap-1 text-[11px] text-slate-400">
                        <Calendar size={12} />
                        <span>Submitted on {req.date || req.startDate || "Recent"}</span>
                      </div>

                      {req.remarks && (
                        <p className="mt-2 line-clamp-2 rounded-xl bg-slate-50/70 p-2 text-xs italic text-slate-500 dark:bg-white/5 dark:text-slate-400">
                          "{req.remarks}"
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-5 border-t border-slate-100 pt-3 dark:border-white/5">
                      {isPending ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            onClick={() => handleApprove(req)}
                            disabled={processingId === req.id}
                            className="flex-1 bg-indigo-600 text-white shadow-soft hover:bg-indigo-700"
                          >
                            <CheckCircle size={14} className="mr-1.5" /> Approve & Allot
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => openOfferModal(req)}
                            disabled={processingId === req.id}
                            className="text-xs text-indigo-600"
                          >
                            Offer Alt Room
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => handleReject(req)}
                            disabled={processingId === req.id}
                            className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          >
                            <XCircle size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            onClick={() => setSelectedRequest(req)}
                            className="px-2 text-slate-400 hover:text-slate-600"
                          >
                            <ChevronRight size={16} />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-slate-400">
                            Processed:{" "}
                            <b className="text-slate-700 dark:text-slate-200">{req.status}</b>
                          </span>
                          <div className="flex items-center gap-1">
                            {isApproved && (
                              <Button
                                variant="secondary"
                                onClick={() => openOfferModal(req)}
                                className="text-xs text-indigo-600"
                              >
                                Offer Alt Room
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              onClick={() => setSelectedRequest(req)}
                              className="text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/40"
                            >
                              View Details <ArrowRight size={12} className="ml-1" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Detail Slide-over Drawer */}
      <AnimatePresence>
        {selectedRequest && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRequest(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            {/* Slide-over Content */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="text-indigo-600" size={20} />
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Request Dossier
                    </h2>
                  </div>
                  <button
                    onClick={() => setSelectedRequest(null)}
                    className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Body */}
                <div className="mt-6 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 font-display text-base font-bold text-white shadow-soft">
                      {(selectedRequest.studentName || selectedRequest.name || "S")[0]}
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {selectedRequest.studentName || selectedRequest.name}
                      </h3>
                      <p className="text-xs text-slate-400">{selectedRequest.rollNo || "FA2200"}</p>
                    </div>
                  </div>

                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
                    <img
                      src={getRoomImage(selectedRequest.roomType)}
                      alt={`${selectedRequest.roomType || "Double"} Room`}
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 rounded-lg bg-slate-900/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                      Requested: {selectedRequest.roomType || "Double"} ·{" "}
                      {selectedRequest.floorPreference || "Any Floor"}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4 space-y-3 dark:bg-white/5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Status</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          selectedRequest.status === "Approved"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : selectedRequest.status === "Rejected"
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                        }`}
                      >
                        {selectedRequest.status || "Pending"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Target Room Type</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {selectedRequest.roomType || "Double"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Floor Preference</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {selectedRequest.floorPreference || "Second Floor"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Billing preference</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {selectedRequest.billingCategory || "Room Only"}
                        {selectedRequest.billingCategory === "Room + Mess" && ` · ${selectedRequest.messPlan || "Selected plan"} · Rs. ${Number(selectedRequest.messMonthlyFee || 0).toLocaleString()}/month`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Lodged Date</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {selectedRequest.date || selectedRequest.startDate || "Recent"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Applicant Remarks
                    </h4>
                    <p className="mt-1.5 rounded-2xl border border-slate-200/80 p-3 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
                      {selectedRequest.remarks || "No supplementary remarks provided."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="border-t border-slate-100 pt-4 dark:border-white/10">
                {!selectedRequest.status || selectedRequest.status === "Pending" ? (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleApprove(selectedRequest)}
                      className="flex-1 bg-indigo-600 text-white shadow-soft hover:bg-indigo-700"
                    >
                      <CheckCircle size={15} className="mr-1.5" /> Approve & Allot
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => handleReject(selectedRequest)}
                      className="text-rose-600 hover:bg-rose-50"
                    >
                      Reject
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    onClick={() => setSelectedRequest(null)}
                    className="w-full"
                  >
                    Close Dossier
                  </Button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Offer Alternative Room Modal */}
      <AnimatePresence>
        {offerModalReq && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setOfferModalReq(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Offer Alternative Room
                </h3>
                <button
                  onClick={() => setOfferModalReq(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="mt-3 relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                <img
                  src={getRoomImage(selectedOfferRoom?.type || offerModalReq.roomType)}
                  alt={`${selectedOfferRoom?.type || offerModalReq.roomType} Room`}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 rounded-md bg-slate-900/70 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {selectedOfferRoom
                    ? `Room ${selectedOfferRoom.no} · ${selectedOfferRoom.floor} (${selectedOfferRoom.type})`
                    : `${offerModalReq.roomType} Room`}
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Student: <b>{offerModalReq.studentName}</b> · Requested{" "}
                <b>{offerModalReq.roomType}</b> on <b>{offerModalReq.floorPreference}</b>
              </p>
            <form onSubmit={handleSendOffer} className="mt-4 space-y-4">
              {loadingOfferRooms ? (
                <p className="text-xs text-slate-400">Loading available rooms...</p>
              ) : availableRooms.length === 0 ? (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-700">
                  No available {offerModalReq.roomType} rooms found.
                </p>
              ) : (
                <>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Available Room
                    <select
                      value={offerRoomId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setOfferRoomId(nextId);
                        const roomObj = availableRooms.find((r) => r.id === nextId);
                        const firstVacant = (roomObj?.bedSlots || []).find((b) => b.isVacant);
                        setOfferBedNo(firstVacant ? firstVacant.bedNo : "");
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    >
                      {availableRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.no} ({r.floor}) · {r.occupied}/{r.beds} occupied
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Vacant Bed
                    <select
                      value={offerBedNo}
                      onChange={(e) => setOfferBedNo(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    >
                      {(selectedOfferRoom?.bedSlots || [])
                        .filter((b) => b.isVacant)
                        .map((b) => (
                          <option key={b.bedNo} value={b.bedNo}>
                            {b.bedNo}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Message to Student (optional)
                    <textarea
                      rows="2"
                      value={offerMessage}
                      onChange={(e) => setOfferMessage(e.target.value)}
                      placeholder="Preferred floor is full; offering this alternative room..."
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                    />
                  </label>
                </>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setOfferModalReq(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={sendingOffer}
                  disabled={!offerRoomId || !offerBedNo}
                >
                  Send Offer
                </Button>
              </div>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default RoomRequests;
