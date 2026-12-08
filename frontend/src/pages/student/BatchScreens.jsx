import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  Check,
  CreditCard,
  Printer,
  ReceiptText,
  TriangleAlert,
  Users,
  Search,
  Download,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Smartphone,
  ShieldCheck,
  Calendar,
  XCircle,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  FileText,
} from "lucide-react";
import { Button, Card, Input, Tabs, AnimatedCounter, Logo } from "../../components/ui";
import { StudentPageHeader } from "../../components/layout/StudentPageHeader";
import { SmartImage } from "../../components/ui/SmartImage";
import { getRoomImage } from "../../lib/roomImages";
import { useDesktopTilt } from "../../lib/useDesktopTilt";
import { useMockData } from "../../hooks/useMockData";
import { fadeUp, stagger } from "../../lib/motion";
import { useBills, useRoomRequests, useRoomOffers, usePayments } from "../../store";
import { useAuth } from "../../context/AuthContext";
import { messService } from "../../services/messService";
import { paymentService } from "../../services/paymentService";
import { roomService } from "../../services/roomService";
const Shell = ({ children, title }) => {
  const { loading } = useMockData(true);
  if (loading)
    return (
      <div className="grid gap-4 p-8 md:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((x) => (
          <div key={x} className="h-40 animate-pulse rounded-3xl bg-slate-200 dark:bg-white/10" />
        ))}
      </div>
    );
  return (
    <div className="mx-auto max-w-7xl p-5 sm:p-8 print:p-0">
      <StudentPageHeader title={title} />
      <motion.div variants={stagger} initial="hidden" animate="visible">
        {children}
      </motion.div>
    </div>
  );
};
const Chip = ({ children }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${children === "Paid" ? "bg-emerald-100 text-emerald-700" : children === "Overdue" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}
  >
    <i className="h-1.5 w-1.5 rounded-full bg-current" />
    {children}
  </span>
);
export function MyRoom() {
  const { room } = useRoomRequests();
  const { enabled: canDesktop3D } = useDesktopTilt(4);

  const allotment = room
    ? {
        number: room.number,
        type: room.type || "Double",
        floor: room.floor || "Ground Floor",
        status: room.status || "Active",
        allotted: room.allottedAt ? new Date(room.allottedAt).toLocaleDateString() : "—",
        ends: "Active Term",
        bedNo: room.bedNo || "Bed 01",
        facilities: Array.isArray(room.facilities) ? room.facilities : [],
        roommates: (room.roommates || []).map((r) => [
          r.name,
          [r.bedNo, r.department].filter(Boolean).join(" · ") || "Roommate",
          r.id || r._id,
        ]),
      }
    : null;

  const bedsCount = allotment
    ? allotment.type === "Single"
      ? 1
      : allotment.type === "Double"
        ? 2
        : allotment.type === "Triple"
          ? 3
          : 4
    : 0;

  if (!allotment) {
    return (
      <Shell title="My Room">
        <Card className="p-12 text-center">
          <BedDouble className="mx-auto text-slate-300" size={56} />
          <h2 className="mt-4 font-display text-2xl font-bold">No Room Allotted</h2>
          <p className="mt-2 text-slate-500">You have not been assigned a room yet.</p>
          <Link to="/student/room-request" className="mt-5 inline-block">
            <Button>Request a Room</Button>
          </Link>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell title="My Room" pattern={{ name: "Composite", category: "Structural" }}>
      <Card className="overflow-hidden">
        <div className="relative aspect-[16/10] max-h-80 w-full overflow-hidden bg-slate-900">
          <SmartImage
            src={getRoomImage(allotment.type)}
            alt={`${allotment.type || "Hostel"} room`}
            width="900"
            height="500"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              {allotment.floor}
            </span>
            <span className="rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              {allotment.status}
            </span>
          </div>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold">
                {allotment.number} · {allotment.type}
              </h2>
              <p className="text-slate-500">
                {allotment.floor} ·{" "}
                <span className="font-semibold text-emerald-600">{allotment.status}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <Link to="/student/complaints">
                <Button variant="secondary">Report Issue</Button>
              </Link>
            </div>
          </div>

          {/* Bed Layout — generated from room type */}
          <div className="mt-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Bed Layout · {allotment.type} Room ({bedsCount} {bedsCount === 1 ? "bed" : "beds"})
            </p>
            <div
              className={`grid gap-3 ${bedsCount === 1 ? "grid-cols-1 max-w-xs" : bedsCount === 2 ? "grid-cols-2 max-w-sm" : "grid-cols-3"}`}
              style={canDesktop3D ? { perspective: 800 } : undefined}
            >
              {Array.from({ length: bedsCount }, (_, i) => {
                const bedStr = String(allotment.bedNo || "");
                const letter = String.fromCharCode(65 + i);
                const isMe =
                  bedStr === String(i + 1) ||
                  bedStr.endsWith(`0${i + 1}`) ||
                  bedStr.endsWith(` ${i + 1}`) ||
                  bedStr.endsWith(`-${letter}`);
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.08, duration: 0.2 }}
                    whileHover={
                      canDesktop3D
                        ? { y: -3, rotateY: 6, z: 12 }
                        : undefined
                    }
                    whileTap={{ scale: 0.97 }}
                    style={canDesktop3D ? { transformStyle: "preserve-3d" } : undefined}
                    className={`relative rounded-xl p-4 text-sm font-semibold text-center transition-shadow ${isMe ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40" : "bg-slate-100 text-slate-600 hover:shadow-md dark:bg-white/5 dark:text-slate-300"}`}
                  >
                    <BedDouble
                      size={18}
                      className={`mx-auto mb-1 ${isMe ? "text-indigo-200" : "text-slate-400"}`}
                    />
                    {isMe && bedStr ? bedStr : `Bed ${i + 1}`}
                    {isMe && (
                      <span className="mt-1 block text-xs font-normal text-indigo-200">You</span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {allotment.facilities.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Room Amenities
              </p>
              <div className="flex flex-wrap gap-2">
                {allotment.facilities.map((fac, idx) => (
                  <span
                    key={`${fac}-${idx}`}
                    className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                  >
                    {fac}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Roommates */}
          <div className="mt-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Roommates
            </p>
            {allotment.roommates.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {allotment.roommates.map((x, idx) => (
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 transition-shadow hover:shadow-md dark:bg-white/5"
                    key={`${x[2] || x[0]}-${idx}`}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-500/20">
                      {x[0]?.[0]}
                    </div>
                    <div>
                      <b className="text-sm">{x[0]}</b>
                      <p className="text-xs text-slate-500">{x[1]}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-white/5 dark:text-slate-400">
                No roommates currently assigned to this room.
              </p>
            )}
          </div>

          {/* Dates */}
          <div className="mt-5 flex gap-6 rounded-xl bg-indigo-50 p-4 dark:bg-indigo-500/5">
            <div>
              <p className="text-xs font-bold text-slate-400">Allotted</p>
              <p className="font-semibold text-slate-900 dark:text-white">{allotment.allotted}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400">Valid Until</p>
              <p className="font-semibold text-slate-900 dark:text-white">{allotment.ends}</p>
            </div>
          </div>
        </div>
      </Card>
    </Shell>
  );
}

export function RoomRequest() {
  const { user } = useAuth();
  const { data: requests, actions } = useRoomRequests();
  const { offers, actions: offerActions } = useRoomOffers();
  const [type, setType] = useState("Double");
  const [floor, setFloor] = useState("Ground Floor");
  const [startDate, setStartDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [billingCategory, setBillingCategory] = useState("Room Only");
  const [messPlanId, setMessPlanId] = useState("");
  const [messPlans, setMessPlans] = useState([]);
  const [toast, setToast] = useState("");
  const [toastOk, setToastOk] = useState(true);
  const [respondingOfferId, setRespondingOfferId] = useState(null);
  const [floorOptions, setFloorOptions] = useState([]);
  const [ratesByFloor, setRatesByFloor] = useState({});
  const [loadingRates, setLoadingRates] = useState(true);
  const [expandedPlanId, setExpandedPlanId] = useState(null);
  const selectedRoomTilt = useDesktopTilt(4);

  const roomTypes = [
    { name: "Single", beds: 1 },
    { name: "Double", beds: 2 },
    { name: "Triple", beds: 3 },
  ];

  useEffect(() => {
    messService.getPlans().then(setMessPlans).catch(() => setMessPlans([]));
    roomService
      .getFloorRentRates()
      .then((res) => {
        const list = res?.floors || [];
        setFloorOptions(list);
        setRatesByFloor(res?.ratesByFloor || {});
        if (list.length > 0 && !list.some((f) => f.name === floor)) {
          setFloor(list[0].name);
        }
      })
      .catch(() => {
        setFloorOptions([]);
        setRatesByFloor({});
      })
      .finally(() => setLoadingRates(false));
  }, []);

  const myRequests = (requests || []).filter(
    (r) => !user?.id || !r.studentId || r.studentId === user.id,
  );
  const hasPending = myRequests.some((r) => r.status === "Pending");
  const pendingOffers = (offers || []).filter((o) => o.status === "Pending");

  const showToast = (msg, ok = true) => {
    setToast(msg);
    setToastOk(ok);
    setTimeout(() => setToast(""), 4000);
  };

  const submit = async () => {
    if (!floor) {
      showToast("Please select a preferred floor.", false);
      return;
    }
    if (billingCategory === "Room + Mess" && !messPlanId) {
      showToast("Please select a Mess plan.", false);
      return;
    }
    try {
      await actions.createRoomRequest({
        roomType: type,
        floorPreference: floor,
        startDate,
        remarks,
        billingCategory,
        messPlanId,
      });
      await actions.refresh();
      showToast("Room request submitted successfully!", true);
      setStartDate("");
      setRemarks("");
    } catch (err) {
      showToast(err.response?.data?.message || err.message, false);
    }
  };

  const handleRespondOffer = async (offerId, accept) => {
    setRespondingOfferId(offerId);
    try {
      if (accept) {
        await offerActions.acceptRoomOffer(offerId);
        showToast("Offer accepted! Your room has been allotted.", true);
      } else {
        await offerActions.rejectRoomOffer(offerId);
        showToast("Offer declined.", true);
      }
      await actions.refresh();
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to respond to offer.", false);
    } finally {
      setRespondingOfferId(null);
    }
  };

  const statusColor = (s) =>
    s === "Approved"
      ? "bg-emerald-100 text-emerald-700"
      : s === "Rejected"
        ? "bg-rose-100 text-rose-700"
        : "bg-amber-100 text-amber-700";

  return (
    <Shell title="Request a Room" pattern={{ name: "Abstract Factory", category: "Creational" }}>
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`mb-4 rounded-xl p-3 text-sm font-semibold ${toastOk ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30" : "bg-rose-50 text-rose-700 dark:bg-rose-900/30"}`}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-5 lg:grid-cols-2">
        <AnimatePresence>
          {pendingOffers.length > 0 && (
            <motion.div
              key="pending-offers"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="lg:col-span-2"
            >
              <Card className="border-indigo-200 bg-indigo-50/70 p-6 dark:border-indigo-500/30 dark:bg-indigo-950/20">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Alternative Room Offer
                    </p>
                    {pendingOffers.map((offer) => (
                      <div key={offer._id} className="mt-2 space-y-2">
                        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          Room {offer.roomNo} · {offer.roomType} ({offer.floorName})
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          Bed: <b>{offer.bedNo}</b> · Expires{" "}
                          {new Date(offer.expiresAt).toLocaleString()}
                        </p>
                        {offer.message && (
                          <p className="text-xs italic text-slate-500 dark:text-slate-400">
                            "{offer.message}"
                          </p>
                        )}
                        <div className="flex gap-2 pt-2">
                          <Button
                            disabled={respondingOfferId === offer._id}
                            onClick={() => handleRespondOffer(offer._id, true)}
                          >
                            Accept Offer
                          </Button>
                          <Button
                            variant="secondary"
                            disabled={respondingOfferId === offer._id}
                            onClick={() => handleRespondOffer(offer._id, false)}
                          >
                            Reject Offer
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Form */}
        <Card className="p-6">
          {hasPending && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
              ⚠ You already have a pending request. You can submit a new one after it is reviewed.
            </div>
          )}
          <div
            className="grid gap-3 sm:grid-cols-3"
            style={selectedRoomTilt.enabled ? { perspective: 900 } : undefined}
          >
            {loadingRates
              ? Array.from({ length: 3 }, (_, idx) => (
                  <div
                    key={idx}
                    className="h-24 animate-pulse rounded-xl border border-slate-200 bg-slate-100/80 p-4 dark:border-white/10 dark:bg-white/5"
                  >
                    <div className="h-5 w-5 rounded bg-slate-200 dark:bg-white/10" />
                    <div className="mt-3 h-4 w-16 rounded bg-slate-200 dark:bg-white/10" />
                    <div className="mt-2 h-3 w-24 rounded bg-slate-200 dark:bg-white/10" />
                  </div>
                ))
              : roomTypes.map(({ name: x, beds: defaultBeds }) => {
                  const rateInfo = ratesByFloor[floor]?.[x];
                  const beds = rateInfo?.beds || defaultBeds;
                  const isSelected = type === x;
                  const priceText =
                    rateInfo?.rent == null
                      ? "Rate unavailable"
                      : rateInfo.minRent != null &&
                          rateInfo.maxRent != null &&
                          rateInfo.minRent !== rateInfo.maxRent
                        ? `Rs. ${rateInfo.minRent.toLocaleString()}–${rateInfo.maxRent.toLocaleString()}/mo`
                        : `Rs. ${Number(rateInfo.rent).toLocaleString()}/mo`;
                  return (
                    <motion.button
                      key={x}
                      type="button"
                      onClick={() => setType(x)}
                      whileTap={{ scale: 0.98 }}
                      style={isSelected ? selectedRoomTilt.tiltStyle : undefined}
                      {...(isSelected ? selectedRoomTilt.handlers : {})}
                      className={`relative rounded-xl border p-4 text-left transition ${isSelected ? "border-indigo-500 bg-indigo-50 shadow-sm dark:bg-indigo-500/10" : "border-slate-200 hover:border-indigo-300 dark:border-white/10 dark:hover:border-indigo-500/40"}`}
                    >
                      {isSelected && (
                        <CheckCircle2
                          size={16}
                          className="absolute right-3 top-3 text-indigo-600 dark:text-indigo-400"
                        />
                      )}
                      <BedDouble className="text-indigo-600" />
                      <b className="mt-2 block">{x}</b>
                      <p className="text-xs text-slate-500">
                        {beds} bed{beds > 1 ? "s" : ""} · {priceText}
                      </p>
                    </motion.button>
                  );
                })}
          </div>
          <div className="mt-5 space-y-4">
            <label className="block text-sm font-medium">
              Floor preference
              <select
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-white/10 dark:bg-white/5"
              >
                {floorOptions.length === 0 ? (
                  <option value={floor}>{loadingRates ? "Loading floors..." : floor}</option>
                ) : (
                  floorOptions.map((f) => (
                    <option key={f.id || f.name} value={f.name}>
                      {f.name}
                    </option>
                  ))
                )}
              </select>
            </label>
            <Input
              label="Start date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <div>
              <p className="text-sm font-medium">Billing preference</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {["Room Only", "Room + Mess"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setBillingCategory(option);
                      if (option === "Room Only") setMessPlanId("");
                    }}
                    className={`rounded-xl border p-3 text-left text-xs font-semibold ${billingCategory === option ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200" : "border-slate-200 dark:border-white/10"}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <AnimatePresence mode="wait">
              {billingCategory === "Room + Mess" && (
                <motion.div
                  key="mess-plans-grid"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="grid gap-2.5 sm:grid-cols-3"
                >
                  {messPlans.map((plan) => {
                    const isPlanSelected = messPlanId === plan.id;
                    const isExpanded = expandedPlanId === plan.id;
                    const dayEntries = Object.entries(plan.days || {});
                    return (
                      <div
                        key={plan.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setMessPlanId(plan.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setMessPlanId(plan.id);
                          }
                        }}
                        className={`cursor-pointer rounded-xl border p-3 text-left text-xs transition ${isPlanSelected ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 hover:border-indigo-300 dark:border-white/10"}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <b className="block text-sm">{plan.name}</b>
                            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                              Rs. {Number(plan.monthlyFee).toLocaleString()}/month
                            </span>
                          </div>
                          {isPlanSelected && (
                            <CheckCircle2 size={15} className="shrink-0 text-indigo-600 dark:text-indigo-400" />
                          )}
                        </div>
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          {dayEntries.length || 7}-day B / L / D menu included
                        </p>
                        {dayEntries.length > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedPlanId(isExpanded ? null : plan.id);
                            }}
                            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            {isExpanded ? "Hide menu" : "Preview menu"}
                          </button>
                        )}
                        <AnimatePresence>
                          {isExpanded && dayEntries.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="mt-2 grid gap-1 overflow-hidden border-t border-slate-200/70 pt-2 text-[11px] text-slate-600 dark:border-white/10 dark:text-slate-300"
                            >
                              {dayEntries.map(([day, meals]) => (
                                <span key={day}>
                                  <b>{day.slice(0, 3)}:</b> B {meals.breakfast} · L {meals.lunch} · D {meals.dinner}
                                </span>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
            <label className="block text-sm font-medium">
              Remarks
              <textarea
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm dark:border-white/10 dark:bg-white/5"
                rows="3"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Any special preferences..."
              />
            </label>
          </div>
          <Button className="mt-5" onClick={submit}>
            Submit Request
          </Button>
        </Card>

        {/* Live Preview */}
        <Card className="overflow-hidden p-6">
          <p className="text-sm font-bold text-indigo-600">LIVE PREVIEW</p>
          <motion.div
            key={type}
            initial={{ opacity: 0.7, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="relative mt-3 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900"
          >
            <img
              src={getRoomImage(type)}
              alt={`${type} Room`}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-3 rounded-lg bg-slate-900/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              {type} Suite · {floor}
            </span>
          </motion.div>
          <h2 className="mt-4 font-display text-2xl font-bold">{type} Room</h2>
          {(() => {
            const previewInfo = ratesByFloor[floor]?.[type];
            const previewBeds =
              previewInfo?.beds || (type === "Single" ? 1 : type === "Double" ? 2 : 3);
            const previewPrice = loadingRates
              ? "Loading..."
              : previewInfo?.rent == null
                ? "Rate unavailable"
                : previewInfo.minRent != null &&
                    previewInfo.maxRent != null &&
                    previewInfo.minRent !== previewInfo.maxRent
                  ? `Rs. ${previewInfo.minRent.toLocaleString()}–${previewInfo.maxRent.toLocaleString()}/month`
                  : `Rs. ${Number(previewInfo.rent).toLocaleString()}/month`;
            return (
              <>
                <p className="mt-1 text-slate-500">
                  {floor} · {previewBeds} bed{previewBeds > 1 ? "s" : ""} · {previewPrice}
                </p>
                <div className="mt-4 grid gap-2">
                  {Array.from({ length: previewBeds }, (_, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 dark:bg-white/5"
                    >
                      <BedDouble size={16} className="text-indigo-500" />
                      <span className="text-sm font-medium">Bed {i + 1}</span>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
          <div className="mt-4 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
            ✓ Attached bath · Wi-Fi · Study desk · 24/7 security
          </div>
        </Card>
      </div>

      {/* Request History */}
      {myRequests.length > 0 && (
        <Card className="mt-6 overflow-hidden">
          <div className="border-b border-slate-100 p-5 dark:border-white/10">
            <h3 className="font-bold">My Request History</h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {myRequests.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{r.roomType} Room</p>
                  <p className="text-xs text-slate-500">
                    {r.floorPreference} · Requested {r.date}
                  </p>
                  {r.remarks && <p className="mt-0.5 text-xs text-slate-400 italic">{r.remarks}</p>}
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${statusColor(r.status)}`}
                >
                  {r.status}
                </span>
              </motion.div>
            ))}
          </div>
        </Card>
      )}
    </Shell>
  );
}
export function Bills() {
  const { data: billsList, summary } = useBills();
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All");

  const months = useMemo(() => ["All", ...new Set(billsList.map((b) => b.month))], [billsList]);

  const filtered = useMemo(() => {
    return billsList.filter((b) => {
      const matchStatus =
        statusFilter === "All" || b.status.toLowerCase() === statusFilter.toLowerCase();
      const matchMonth = selectedMonth === "All" || b.month === selectedMonth;
      const matchSearch =
        b.month.toLowerCase().includes(search.toLowerCase()) ||
        b.status.toLowerCase().includes(search.toLowerCase()) ||
        String(b.total).includes(search);
      return matchStatus && matchMonth && matchSearch;
    });
  }, [billsList, statusFilter, selectedMonth, search]);

  return (
    <Shell title="Bills" pattern={{ name: "Proxy", category: "Structural" }}>
      {/* KPI Cards with Count-up */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Due", summary.due, "text-amber-500", "border-amber-500/20 bg-amber-500/5"],
          ["Paid", summary.paid, "text-emerald-500", "border-emerald-500/20 bg-emerald-500/5"],
          ["Overdue", summary.overdue, "text-rose-500", "border-rose-500/20 bg-rose-500/5"],
        ].map(([label, amount, color, style]) => (
          <motion.div key={label} whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
            <Card className={`p-6 border transition-shadow hover:shadow-md ${style}`}>
              <p className="text-xs font-bold tracking-wider uppercase text-slate-400">
                {label} Balance
              </p>
              <div className="mt-2 flex items-baseline gap-1">
                <span className={`text-base font-bold ${color}`}>Rs.</span>
                <AnimatedCounter value={amount.toLocaleString()} />
              </div>
              <p className="mt-2 text-xs text-slate-500">Living fees & mess adjustments</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters Toolbar */}
      <Card className="mt-6 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase mr-1">Status:</span>
            {["All", "Due", "Paid", "Overdue"].map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`relative rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="bills-status-pill"
                      transition={{ duration: 0.2 }}
                      className="absolute inset-0 rounded-xl bg-indigo-600 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{st}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <div className="relative flex-1 sm:w-52">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search month or amount..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-white/10 dark:bg-white/5 dark:text-white"
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  {m === "All" ? "All Months" : m}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Mobile Bills Card List */}
      <div className="mt-4 space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-500">
            No bills matching your current filters.
          </Card>
        ) : (
          filtered.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{b.month}</p>
                    <p className="text-xs text-slate-400">INV-2026-{b.id.toUpperCase()}</p>
                  </div>
                  <Chip>{b.status}</Chip>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>Due: {b.due || "06 Nov 2026"}</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Rs. {b.total.toLocaleString()}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <Link
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
                    to={`/student/bills/${b.id}`}
                  >
                    View
                  </Link>
                  {b.status !== "Paid" && (
                    <Link
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                      to={`/student/bills/${b.id}/pay`}
                    >
                      Pay now
                    </Link>
                  )}
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Bills Table (Desktop) */}
      <Card className="mt-4 hidden overflow-hidden md:block">
        <div className="max-h-[540px] overflow-x-auto overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs font-bold uppercase tracking-wider text-slate-500 backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-400">
              <tr>
                <th className="p-4">Invoice / Month</th>
                <th>Due Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th className="text-right p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No bills matching your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((b, i) => (
                  <motion.tr
                    key={b.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="transition hover:bg-indigo-50/40 dark:hover:bg-white/[0.03]"
                  >
                    <td className="p-4 font-semibold text-slate-900 dark:text-white">
                      {b.month}
                      <span className="block text-xs font-normal text-slate-400">
                        INV-2026-{b.id.toUpperCase()}
                      </span>
                    </td>
                    <td className="text-slate-500">{b.due || "06 Nov 2026"}</td>
                    <td className="font-bold text-slate-900 dark:text-white">
                      Rs. {b.total.toLocaleString()}
                    </td>
                    <td>
                      <Chip>{b.status}</Chip>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
                          to={`/student/bills/${b.id}`}
                        >
                          View
                        </Link>
                        {b.status !== "Paid" && (
                          <Link
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                            to={`/student/bills/${b.id}/pay`}
                          >
                            Pay now
                          </Link>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </Shell>
  );
}

export function BillDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { room } = useRoomRequests();
  const { data: billsList, loading: billsLoading, error: billsError } = useBills();
  const bill =
    billsList.find((x) => x.id === id || x._id === id) ||
    (!id ? billsList[0] : null) ||
    null;

  if (billsLoading && !bill) {
    return (
      <Shell title="Bill Detail" pattern={{ name: "Decorator", category: "Structural" }}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10 lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />
        </div>
      </Shell>
    );
  }

  if (billsError && !bill) {
    return (
      <Shell title="Bill Detail" pattern={{ name: "Decorator", category: "Structural" }}>
        <Card className="mx-auto max-w-md p-8 text-center">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Unable to Load Invoice
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {billsError.response?.data?.message || billsError.message || "Please try again."}
          </p>
          <div className="mt-6 flex justify-center">
            <Link to="/student/bills">
              <Button variant="secondary">Back to Bills</Button>
            </Link>
          </div>
        </Card>
      </Shell>
    );
  }

  if (!bill) {
    return (
      <Shell title="Bill Detail" pattern={{ name: "Decorator", category: "Structural" }}>
        <Card className="mx-auto max-w-md p-8 text-center">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Invoice Not Found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            This invoice could not be found in your billing history.
          </p>
          <div className="mt-6 flex justify-center">
            <Link to="/student/bills">
              <Button variant="secondary">Back to Bills</Button>
            </Link>
          </div>
        </Card>
      </Shell>
    );
  }

  const rawItems = Array.isArray(bill.items) ? bill.items : [];
  const items = rawItems.map((item) =>
    Array.isArray(item)
      ? { name: item[0], amount: Number(item[1]) || 0, category: "Monthly residence itemized charge" }
      : {
          name: item?.name || item?.category || "Charge",
          amount: Number(item?.amount) || 0,
          category: item?.category || "Monthly residence itemized charge",
        },
  );

  const total =
    bill.totalAmount ?? bill.total ?? items.reduce((a, x) => a + x.amount, 0);
  const dueDisplay = bill.dueDate || bill.due || "—";

  // Status Stepper Steps
  const steps = [
    { key: "Generated", label: "Bill Generated", date: bill.month || "Current" },
    { key: "Due", label: "Payment Due", date: dueDisplay },
    {
      key: "Paid",
      label: "Paid & Settled",
      date: bill.status === "Paid" ? "Completed" : "Awaiting",
    },
  ];

  const currentStepIndex = bill.status === "Paid" ? 2 : 1;

  return (
    <Shell title="Bill Detail" pattern={{ name: "Decorator", category: "Structural" }}>
      {/* Animated Status Stepper */}
      <Card className="mb-6 p-6">
        <p className="text-xs font-bold tracking-wider uppercase text-slate-400 mb-4">
          Invoice Lifecycle
        </p>
        <div className="relative flex items-center justify-between">
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-200 dark:bg-white/10 -z-0">
            <motion.div
              className="h-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
            />
          </div>

          {steps.map((st, i) => {
            const isCompleted = i <= currentStepIndex;
            const isCurrent = i === currentStepIndex;
            return (
              <div key={st.key} className="relative z-10 flex flex-col items-center text-center">
                <motion.div
                  initial={false}
                  animate={{ scale: isCurrent ? 1.15 : 1 }}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-md transition-colors dark:border-[#111832] ${
                    isCompleted
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                  }`}
                >
                  {isCompleted ? (
                    <Check size={18} />
                  ) : (
                    <span className="text-xs font-semibold">{i + 1}</span>
                  )}
                </motion.div>
                <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">{st.label}</p>
                <p className="text-[11px] text-slate-400">{st.date}</p>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Itemized Invoice Breakdown */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between border-b pb-5">
            <div>
              <p className="text-xs font-bold tracking-wider uppercase text-slate-400">
                INVOICE · {bill.month}
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold">Rs. {total.toLocaleString()}</h2>
            </div>
            <Chip>{bill.status}</Chip>
          </div>

          <div className="mt-6 space-y-3">
            {items.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-white/5">
                No itemized breakdown available for this invoice.
              </p>
            ) : (
              items.map((item, i) => (
                <motion.div
                  key={`${item.name}-${i}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between rounded-xl p-3 hover:bg-slate-50 dark:hover:bg-white/[0.02] border-b border-slate-100 dark:border-white/5"
                >
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</p>
                    <p className="text-xs text-slate-400">{item.category}</p>
                  </div>
                  <b
                    className={`font-mono text-sm ${item.amount < 0 ? "text-emerald-600" : "text-slate-900 dark:text-white"}`}
                  >
                    {item.amount < 0
                      ? `- Rs. ${Math.abs(item.amount).toLocaleString()}`
                      : `Rs. ${item.amount.toLocaleString()}`}
                  </b>
                </motion.div>
              ))
            )}
          </div>

          <div className="mt-6 flex justify-between rounded-2xl bg-slate-100 p-4 font-bold text-slate-900 dark:bg-white/5 dark:text-white">
            <span>Total Payable</span>
            <span className="text-lg text-indigo-600 dark:text-indigo-400">
              Rs. {total.toLocaleString()}
            </span>
          </div>
        </Card>

        {/* Invoice Summary Card */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg">Payment Action</h3>
            <p className="mt-2 text-sm text-slate-500">
              Hostel bills are due by the 6th of each calendar month. Late fee applies past due
              date.
            </p>
            <div className="mt-6 space-y-3 rounded-2xl border border-slate-200/80 p-4 dark:border-white/10">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Student:</span>
                <b className="text-slate-700 dark:text-slate-200">{user?.name || bill.studentName || "Student"}</b>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Roll No:</span>
                <b className="text-slate-700 dark:text-slate-200">{user?.rollNo || bill.rollNo || "—"}</b>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Room:</span>
                <b className="text-slate-700 dark:text-slate-200">{room ? `${room.number} (${room.type})` : bill.roomNo || "—"}</b>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Due Date:</span>
                <b className="text-rose-500">{dueDisplay}</b>
              </div>
            </div>
          </div>

          <div className="mt-8">
            {bill.status === "Paid" ? (
              <Link to={`/student/receipt/${bill.id}`}>
                <Button className="w-full flex items-center justify-center gap-2">
                  <Printer size={16} /> View & Print Receipt
                </Button>
              </Link>
            ) : (
              <Link to={`/student/bills/${bill.id}/pay`}>
                <Button className="w-full flex items-center justify-center gap-2">
                  Pay Now (Rs. {total.toLocaleString()}) <ArrowRight size={16} />
                </Button>
              </Link>
            )}
          </div>
        </Card>
      </div>
    </Shell>
  );
}

export function Pay() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: billsList } = useBills();
  const { actions } = usePayments();
  const bill = billsList.find((x) => x.id === id) || billsList[0] || null;
  const billAmount = bill?.total || 0;

  const [method, setMethod] = useState("Card");
  const [processing, setProcessing] = useState(false);
  const [failed, setFailed] = useState(false);
  const go = useNavigate();

  // Card state
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState(user?.name || "");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isCvvFocused, setIsCvvFocused] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState({ name: "", cards: [], jazzCashNumber: "", easypaisaNumber: "" });
  const [editingCardId, setEditingCardId] = useState(null);
  const [savingMethod, setSavingMethod] = useState(false);
  const [methodStatus, setMethodStatus] = useState({ msg: "", ok: true });

  // Mobile wallet state
  const [mobileNumber, setMobileNumber] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState(["1", "2", "3", "4"]);
  const [formErrors, setFormErrors] = useState({});
  const cardTilt = useDesktopTilt(5);

  const rawCardDigits = cardNumber.replace(/\D/g, "");
  const editingSavedCard = editingCardId
    ? paymentMethods.cards.find((c) => c.id === editingCardId)
    : null;
  const cardBrand =
    rawCardDigits.startsWith("4")
      ? "VISA"
      : rawCardDigits.startsWith("5") || rawCardDigits.startsWith("2")
        ? "Mastercard"
        : editingSavedCard?.brand || "VISA";

  const formatCardNumber = (val) => {
    const raw = val.replace(/\D/g, "").slice(0, 16);
    return raw.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiry = (val) => {
    const raw = val.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 3) return raw.slice(0, 2) + "/" + raw.slice(2);
    return raw;
  };

  const showMethodStatus = (msg, ok = true) => {
    setMethodStatus({ msg, ok });
    setTimeout(() => setMethodStatus({ msg: "", ok: true }), 4000);
  };

  const loadPaymentMethods = () => paymentService.getPaymentMethods().then((methods) => {
    setPaymentMethods(methods);
    if (!cardHolder && (methods.name || user?.name)) {
      setCardHolder((methods.name || user?.name || "").toUpperCase());
    }
    setMobileNumber(method === "EasyPaisa" ? (methods.easypaisaNumber || "") : (methods.jazzCashNumber || ""));
  });

  useEffect(() => {
    loadPaymentMethods().catch(() => {});
  }, []);

  useEffect(() => {
    if (!editingCardId && (user?.name || paymentMethods.name)) {
      setCardHolder((user?.name || paymentMethods.name).toUpperCase());
    }
  }, [user?.name, paymentMethods.name, editingCardId]);

  useEffect(() => {
    setFormErrors({});
    if (method === "JazzCash") {
      setMobileNumber(paymentMethods.jazzCashNumber || "");
      setOtpStep(false);
    } else if (method === "EasyPaisa") {
      setMobileNumber(paymentMethods.easypaisaNumber || "");
      setOtpStep(false);
    }
  }, [method, paymentMethods.jazzCashNumber, paymentMethods.easypaisaNumber]);

  const saveCard = async () => {
    setSavingMethod(true);
    try {
      const payload = { cardholderName: cardHolder, cardNumber, expiry: cardExpiry, cvv: cardCvv };
      if (editingCardId) await paymentService.updateCard(editingCardId, payload);
      else await paymentService.addCard(payload);
      setCardNumber(""); setCardExpiry(""); setCardCvv(""); setEditingCardId(null);
      await loadPaymentMethods();
      showMethodStatus(editingCardId ? "Saved card updated securely." : "Card tokenized and saved securely.");
    } catch (err) {
      showMethodStatus(err.response?.data?.message || err.message || "Unable to save card.", false);
    } finally {
      setSavingMethod(false);
    }
  };

  const saveWallet = async () => {
    setSavingMethod(true);
    try {
      const wallets = method === "JazzCash"
        ? { jazzCashNumber: mobileNumber, easypaisaNumber: paymentMethods.easypaisaNumber }
        : { jazzCashNumber: paymentMethods.jazzCashNumber, easypaisaNumber: mobileNumber };
      const updated = await paymentService.updateWallets(wallets);
      setPaymentMethods((current) => ({ ...current, ...updated }));
      showMethodStatus(`${method} number saved to your profile.`);
    } catch (err) {
      showMethodStatus(err.response?.data?.message || err.message || `Unable to save ${method} number.`, false);
    } finally {
      setSavingMethod(false);
    }
  };

  const validatePayment = () => {
    const errs = {};
    if (method === "Card") {
      if ((!editingCardId && rawCardDigits.length !== 16) || (editingCardId && rawCardDigits.length > 0 && rawCardDigits.length !== 16)) {
        errs.cardNumber = "Enter a valid 16-digit card number.";
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        errs.cardExpiry = "Enter expiry as MM/YY.";
      }
      if (!/^\d{3,4}$/.test(cardCvv)) {
        errs.cardCvv = "Enter a 3 or 4-digit CVV.";
      }
    } else {
      const digits = mobileNumber.replace(/\D/g, "");
      if (!/^03\d{9}$/.test(digits)) {
        errs.mobileNumber = "Enter a valid 11-digit number (03XX-XXXXXXX).";
      }
      if (otpStep && otp.join("").replace(/\D/g, "").length !== 4) {
        errs.otp = "Enter the 4-digit OTP.";
      }
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePay = async () => {
    if (!validatePayment()) return;
    setProcessing(true);
    setFailed(false);

    // Random ~15% failure simulation
    const isFailure = Math.random() < 0.15;

    setTimeout(async () => {
      if (isFailure) {
        setProcessing(false);
        setFailed(true);
        return;
      }

      if (!bill) {
        setProcessing(false);
        setFailed(true);
        return;
      }

      const payment = await actions.payBill({
        billId: bill.id,
        method,
        amount: billAmount,
        reference: `TXN-${Date.now().toString().slice(-6)}`,
      });

      setProcessing(false);
      go(`/student/receipt/${payment.id}`);
    }, 1200);
  };

  return (
    <Shell title="Secure Payment" pattern={{ name: "Adapter", category: "Structural" }}>
      {failed ? (
        <Card className="mx-auto max-w-md p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20">
            <XCircle size={36} />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Payment Declined
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Provider gateway timeout or insufficient balance. No money was deducted from your
            account.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="secondary" onClick={() => go("/student/bills")}>
              Back to Bills
            </Button>
            <Button onClick={() => setFailed(false)}>
              <RefreshCw size={15} className="mr-1" /> Retry Payment
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Column: Summary & Interactive Card Preview */}
          <div className="space-y-6">
            <Card className="p-6">
              <span className="text-xs font-bold tracking-wider uppercase text-indigo-600 dark:text-indigo-400">
                Payment Amount
              </span>
              <h2 className="mt-1 font-display text-4xl font-bold">
                Rs. {billAmount.toLocaleString()}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {bill?.month || "No active invoice"} hostel charges · Resident: {user?.name || bill?.studentName || "Student"}
              </p>
            </Card>

            {/* 3D Animated Card Preview (Flips on CVV focus + desktop pointer tilt) */}
            <div style={cardTilt.enabled ? { perspective: 1000 } : undefined}>
              <motion.div style={cardTilt.tiltStyle} {...cardTilt.handlers}>
                <motion.div
                  animate={{ rotateY: isCvvFocused ? 180 : 0 }}
                  transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative h-52 w-full rounded-3xl bg-gradient-to-br from-indigo-700 via-violet-700 to-cyan-600 p-6 text-white shadow-xl"
                >
                  {/* Front Side */}
                  <div
                    style={{ backfaceVisibility: "hidden" }}
                    className="absolute inset-0 flex flex-col justify-between p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-black tracking-widest text-lg">
                        HOSTELOPS
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-extrabold tracking-wider uppercase backdrop-blur-sm">
                          {cardBrand}
                        </span>
                        <Sparkles size={18} className="text-amber-300" />
                      </div>
                    </div>
                    <div className="font-mono text-xl sm:text-2xl tracking-widest">
                      {cardNumber || (editingCardId ? `•••• •••• •••• ${editingSavedCard?.last4 || "••••"}` : "•••• •••• •••• ••••")}
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[10px] uppercase text-indigo-200">Cardholder</p>
                        <p className="text-sm font-semibold tracking-wider">
                          {cardHolder || paymentMethods.name || user?.name || "STUDENT NAME"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-indigo-200">Expires</p>
                        <p className="text-sm font-mono font-semibold">{cardExpiry || "MM/YY"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Back Side (Magnetic Strip & CVV) */}
                  <div
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                    className="absolute inset-0 flex flex-col justify-between rounded-3xl bg-slate-900 p-6 text-white"
                  >
                    <div className="mt-2 h-10 w-full bg-slate-950 rounded" />
                    <div className="flex items-center justify-end pr-4">
                      <div className="rounded bg-white px-3 py-1 font-mono text-sm font-bold text-slate-900">
                        {cardCvv || "•••"}
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Authorized signature · HostelOps verified gateway
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Right Column: Payment Form Tabs */}
          <Card className="p-6">
            <Tabs tabs={["Card", "JazzCash", "EasyPaisa"]} active={method} onChange={setMethod} />

            {methodStatus.msg && (
              <div className={`mt-4 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${methodStatus.ok ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"}`}>
                {methodStatus.msg}
              </div>
            )}

            <div className="mt-6">
              <AnimatePresence mode="wait">
                {method === "Card" ? (
                  <motion.div
                    key="Card"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                  {paymentMethods.cards.length > 0 && (
                    <div className="space-y-2">
                      {paymentMethods.cards.map((saved) => (
                        <div key={saved.id} className={`flex items-center justify-between rounded-xl p-3 text-xs ${editingCardId === saved.id ? "bg-indigo-50 ring-1 ring-indigo-400 dark:bg-indigo-500/10" : "bg-slate-50 dark:bg-white/5"}`}>
                          <button
                            type="button"
                            className="text-left"
                            onClick={() => {
                              setCardHolder(saved.cardholderName);
                              setCardExpiry(saved.expiry);
                              setCardNumber("");
                              setCardCvv("");
                              setEditingCardId(saved.id);
                            }}
                          >
                            <b>{saved.brand} •••• {saved.last4}</b>
                            <span className="ml-2 text-slate-500">{saved.cardholderName} · {saved.expiry}</span>
                          </button>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="text-indigo-600 dark:text-indigo-400 font-semibold"
                              onClick={() => {
                                setCardHolder(saved.cardholderName);
                                setCardExpiry(saved.expiry);
                                setCardNumber("");
                                setCardCvv("");
                                setEditingCardId(saved.id);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="text-rose-500 font-semibold"
                              onClick={async () => {
                                try {
                                  await paymentService.removeCard(saved.id);
                                  if (editingCardId === saved.id) {
                                    setEditingCardId(null);
                                    setCardNumber("");
                                    setCardExpiry("");
                                    setCardCvv("");
                                  }
                                  await loadPaymentMethods();
                                  showMethodStatus("Saved card removed.");
                                } catch (err) {
                                  showMethodStatus(err.response?.data?.message || err.message || "Unable to remove card.", false);
                                }
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {editingCardId && (
                    <div className="flex items-center justify-between rounded-xl bg-indigo-50 px-3 py-2 text-xs text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                      <span>Editing saved card — enter card number &amp; CVV to re-tokenize</span>
                      <button
                        type="button"
                        className="font-bold underline"
                        onClick={() => {
                          setEditingCardId(null);
                          setCardNumber("");
                          setCardExpiry("");
                          setCardCvv("");
                          setCardHolder((paymentMethods.name || user?.name || "").toUpperCase());
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  <div>
                    <Input
                      label="Card Number"
                      value={cardNumber}
                      placeholder="4532 8921 7840 9124"
                      onChange={(e) => {
                        setCardNumber(formatCardNumber(e.target.value));
                        setFormErrors((prev) => ({ ...prev, cardNumber: undefined }));
                      }}
                    />
                    {formErrors.cardNumber && (
                      <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.cardNumber}</p>
                    )}
                  </div>
                  <Input
                    label="Cardholder Name"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Input
                        label="Expiry (MM/YY)"
                        value={cardExpiry}
                        placeholder="08/28"
                        onChange={(e) => {
                          setCardExpiry(formatExpiry(e.target.value));
                          setFormErrors((prev) => ({ ...prev, cardExpiry: undefined }));
                        }}
                      />
                      {formErrors.cardExpiry && (
                        <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.cardExpiry}</p>
                      )}
                    </div>
                    <div>
                      <Input
                        label="CVV"
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        placeholder="•••"
                        onFocus={() => setIsCvvFocused(true)}
                        onBlur={() => setIsCvvFocused(false)}
                        onChange={(e) => {
                          setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4));
                          setFormErrors((prev) => ({ ...prev, cardCvv: undefined }));
                        }}
                      />
                      {formErrors.cardCvv && (
                        <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.cardCvv}</p>
                      )}
                    </div>
                  </div>

                  <Button
                    loading={processing}
                    disabled={!bill}
                    className="mt-6 w-full flex items-center justify-center gap-2"
                    onClick={handlePay}
                  >
                    Pay Rs. {billAmount.toLocaleString()}
                  </Button>
                  <Button variant="secondary" className="w-full" loading={savingMethod} onClick={saveCard}>
                    {editingCardId ? "Update saved card" : "Save card securely"}
                  </Button>
                  </motion.div>
                ) : (
                  /* JazzCash / EasyPaisa Flow */
                  <motion.div
                    key={method}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div className="rounded-2xl bg-indigo-50 p-4 text-xs text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                      Enter your registered {method} mobile account number to receive an instant OTP.
                    </div>

                    <div>
                      <Input
                        label={`${method} Account Number`}
                        placeholder="0300-1234567"
                        value={mobileNumber}
                        disabled={otpStep}
                        onChange={(e) => {
                          setMobileNumber(e.target.value);
                          setFormErrors((prev) => ({ ...prev, mobileNumber: undefined }));
                        }}
                      />
                      {formErrors.mobileNumber && (
                        <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.mobileNumber}</p>
                      )}
                    </div>

                    <Button variant="secondary" className="w-full" loading={savingMethod} disabled={otpStep} onClick={saveWallet}>
                      Save {method} number
                    </Button>

                    {!otpStep ? (
                      <Button
                        className="mt-6 w-full"
                        onClick={() => {
                          if (!validatePayment()) return;
                          setOtpStep(true);
                        }}
                      >
                        Send 4-Digit OTP
                      </Button>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 space-y-4"
                      >
                        <label className="block text-sm font-semibold">Enter 4-Digit OTP</label>
                        <div className="flex gap-3 justify-center">
                          {[0, 1, 2, 3].map((idx) => (
                            <input
                              key={idx}
                              id={`otp-${idx}`}
                              aria-label={`OTP digit ${idx + 1}`}
                              type="text"
                              maxLength={1}
                              value={otp[idx] || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                const next = [...otp];
                                next[idx] = val;
                                setOtp(next);
                                setFormErrors((prev) => ({ ...prev, otp: undefined }));
                                if (val && idx < 3) {
                                  document.getElementById(`otp-${idx + 1}`)?.focus();
                                }
                              }}
                              className="h-12 w-12 text-center text-lg font-bold rounded-xl border border-slate-300 dark:border-white/10 dark:bg-white/5"
                            />
                          ))}
                        </div>
                        {formErrors.otp && (
                          <p className="text-center text-xs font-medium text-rose-500">{formErrors.otp}</p>
                        )}
                        <p className="text-center text-xs text-slate-400">Demo Code: Enter 1234</p>

                        <Button loading={processing} disabled={!bill} className="w-full mt-4" onClick={handlePay}>
                          Authorize & Pay Rs. {billAmount.toLocaleString()}
                        </Button>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </div>
      )}
    </Shell>
  );
}

export function Receipt() {
  const { paymentId } = useParams();
  const { user } = useAuth();
  const { room } = useRoomRequests();
  const { data: billsList } = useBills();
  const { data: paymentsList } = usePayments();
  const [viewMode, setViewMode] = useState("Voucher View");

  const payment = paymentsList.find((p) => p.id === paymentId) || paymentsList[0] || null;
  const relatedBill = payment ? (billsList.find((b) => b.id === payment.billId) || billsList[0]) : null;
  const residentName = user?.name || relatedBill?.studentName || "Student";
  const residentRollNo = user?.rollNo || relatedBill?.rollNo || "—";
  const residentRoom = room ? `${room.number} (${room.type})` : relatedBill?.roomNo || "Unassigned";

  if (!payment) {
    return (
      <Shell title="Payment Receipt" pattern={{ name: "Bridge", category: "Structural" }}>
        <Card className="mx-auto max-w-md p-8 text-center">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            No Receipt Available
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            No settled payment record was found for your account yet.
          </p>
          <div className="mt-6 flex justify-center">
            <Link to="/student/payments">
              <Button variant="secondary">Back to Payments</Button>
            </Link>
          </div>
        </Card>
      </Shell>
    );
  }

  const breakdownRows = [
    ["Invoice Cycle", relatedBill?.month || "Hostel Charges"],
    ["Total Settled Amount", `Rs. ${payment.amount.toLocaleString()}`],
  ];

  const handleDownload = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt ${payment.reference || payment.id}</title>
        <style>
          body { font-family: sans-serif; padding: 40px; color: #1e293b; }
          .voucher { border: 2px solid #e2e8f0; border-radius: 16px; padding: 32px; max-width: 600px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
          .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #e2e8f0; }
          .total { font-size: 24px; font-weight: bold; color: #4f46e5; margin-top: 16px; }
          .stamp { color: #10b981; border: 3px solid #10b981; display: inline-block; padding: 4px 16px; font-weight: bold; border-radius: 8px; transform: rotate(-8deg); }
        </style>
      </head>
      <body>
        <div class="voucher">
          <div class="header">
            <h2>HOSTELOPS RESIDENCE RECEIPT</h2>
            <p>REF: ${payment.reference || payment.id?.toUpperCase()}</p>
            <div class="stamp">PAID</div>
          </div>
          <div style="margin-top: 24px;">
            <div class="row"><span>Resident:</span><b>${residentName} (${residentRollNo})</b></div>
            <div class="row"><span>Room:</span><b>${residentRoom}</b></div>
            <div class="row"><span>Date:</span><b>${payment.date}</b></div>
            <div class="row"><span>Method:</span><b>${payment.method}</b></div>
            <div class="row"><span>Invoice Cycle:</span><b>${relatedBill?.month || "Hostel Charges"}</b></div>
            <div class="row total"><span>Total Settled:</span><span>Rs. ${payment.amount.toLocaleString()}</span></div>
          </div>
        </div>
      </body>
      </html>
    `;
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${payment.reference || payment.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Shell title="Payment Receipt" pattern={{ name: "Bridge", category: "Structural" }}>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <Tabs tabs={["Voucher View", "Print View"]} active={viewMode} onChange={setViewMode} />
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => window.print()}
            className="flex items-center gap-1.5"
          >
            <Printer size={16} /> Print
          </Button>
          <Button onClick={handleDownload} className="flex items-center gap-1.5">
            <Download size={16} /> Download
          </Button>
        </div>
      </div>

      {/* Formatted Official Voucher */}
      <div className="mx-auto max-w-2xl">
        <Card
          className={`relative overflow-hidden p-8 sm:p-10 border-2 ${viewMode === "Print View" ? "border-slate-800 bg-white text-slate-900" : "border-indigo-500/20 shadow-2xl"}`}
        >
          {/* Animated PAID Stamp */}
          <motion.div
            initial={{ scale: 2.2, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 1, rotate: -12 }}
            transition={{ type: "spring", stiffness: 350, damping: 18, delay: 0.15 }}
            className="absolute right-8 top-8 z-10 rounded-2xl border-4 border-emerald-600 px-5 py-2 text-center font-black tracking-widest text-emerald-600 shadow-lg dark:border-emerald-400 dark:text-emerald-400"
          >
            <p className="text-2xl sm:text-3xl">PAID</p>
            <p className="text-[10px] tracking-normal font-semibold">VERIFIED & SETTLED</p>
          </motion.div>

          {/* Header */}
          <div className="border-b pb-6">
            <Logo />
            <h2 className="mt-4 font-display text-2xl font-bold">Official Residence Fee Receipt</h2>
            <p className="text-xs text-slate-400">
              Hostel Management Operations · National Campus Portal
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs border-b pb-6">
            <div>
              <span className="text-slate-400">Receipt No:</span>
              <p className="font-bold text-slate-900 dark:text-white">
                RCP-2026-{payment.id.toUpperCase()}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Transaction ID:</span>
              <p className="font-bold font-mono text-slate-900 dark:text-white">
                {payment.reference || payment.id.toUpperCase()}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Date & Time:</span>
              <p className="font-bold text-slate-900 dark:text-white">{payment.date}</p>
            </div>
            <div>
              <span className="text-slate-400">Payment Channel:</span>
              <p className="font-bold text-indigo-600 dark:text-indigo-400">{payment.method}</p>
            </div>
          </div>

          {/* Student Info */}
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 dark:bg-white/5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-400">Resident Name:</span>
              <p className="font-bold text-slate-900 dark:text-white">{residentName}</p>
            </div>
            <div>
              <span className="text-slate-400">Roll Number:</span>
              <p className="font-bold text-slate-900 dark:text-white">{residentRollNo}</p>
            </div>
            <div>
              <span className="text-slate-400">Allotted Room:</span>
              <p className="font-bold text-slate-900 dark:text-white">{residentRoom}</p>
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Itemized Breakdown
            </p>
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {breakdownRows.map(([label, val]) => (
                  <tr key={label}>
                    <td className="py-2.5 text-slate-600 dark:text-slate-300">{label}</td>
                    <td className="py-2.5 text-right font-bold">{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="mt-6 flex items-center justify-between rounded-2xl bg-indigo-50 p-5 dark:bg-indigo-500/10">
            <div>
              <p className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">
                Total Settled
              </p>
              <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300">
                Rs. {payment.amount.toLocaleString()}
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Payment Confirmed
            </span>
          </div>

          <p className="mt-8 text-center text-[11px] text-slate-400">
            This is a computer-generated voucher issued by HostelOps and requires no physical
            signature.
          </p>
        </Card>
      </div>
    </Shell>
  );
}

export function Payments() {
  const { data: paymentsList } = usePayments();
  const [methodFilter, setMethodFilter] = useState("All");
  const [search, setSearch] = useState("");

  const totalPaid = paymentsList
    .filter((p) => p.status === "Paid")
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const filtered = paymentsList.filter((p) => {
    const matchMethod =
      methodFilter === "All" || p.method.toLowerCase() === methodFilter.toLowerCase();
    const matchSearch =
      p.date.toLowerCase().includes(search.toLowerCase()) ||
      p.method.toLowerCase().includes(search.toLowerCase()) ||
      String(p.amount).includes(search) ||
      (p.reference && p.reference.toLowerCase().includes(search.toLowerCase()));
    return matchMethod && matchSearch;
  });

  // Monthly breakdown computed from actual payment records
  const monthlyData = useMemo(() => {
    const grouped = new Map();
    for (const p of paymentsList) {
      const label = p.date && p.date !== "—" ? p.date.slice(3) : "Recent";
      grouped.set(label, (grouped.get(label) || 0) + (p.amount || 0));
    }
    return Array.from(grouped.entries())
      .slice(-6)
      .map(([month, amount]) => ({ month, amount }));
  }, [paymentsList]);

  return (
    <Shell title="Payment History">
      {/* Top Summaries & Mini Monthly Chart */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <span className="text-xs font-bold tracking-wider uppercase text-slate-400">
            Total Settled Payments
          </span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-base font-bold text-emerald-600">Rs.</span>
            <AnimatedCounter value={totalPaid.toLocaleString()} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {paymentsList.length} verified transactions recorded
          </p>
        </Card>

        {/* Mini Monthly Chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider uppercase text-slate-400">
              Monthly Spending Trend
            </span>
            <span className="text-xs font-semibold text-indigo-600">Past 6 Months</span>
          </div>

          <div className="mt-5 flex items-end justify-between gap-3 h-28">
            {monthlyData.map((item) => {
              const heightPercent = Math.round((item.amount / 20000) * 100);
              return (
                <div key={item.month} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-[10px] font-mono font-semibold text-slate-500">
                    {(item.amount / 1000).toFixed(1)}k
                  </span>
                  <div className="w-full bg-slate-100 dark:bg-white/5 rounded-t-xl overflow-hidden h-20 flex items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPercent}%` }}
                      transition={{ duration: 0.6, delay: 0.1 }}
                      className="w-full bg-gradient-to-t from-indigo-600 to-violet-500 rounded-t-lg"
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Filters & Search */}
      <Card className="mt-6 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase mr-1">Method:</span>
            {["All", "JazzCash", "EasyPaisa", "Card"].map((m) => {
              const active = methodFilter === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethodFilter(m)}
                  className={`relative rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="payments-method-pill"
                      transition={{ duration: 0.2 }}
                      className="absolute inset-0 rounded-xl bg-indigo-600 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{m}</span>
                </button>
              );
            })}
          </div>

          <div className="relative sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search reference or date..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </div>
        </div>
      </Card>

      {/* Mobile Payment History List */}
      <div className="mt-4 space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-500">No transactions found.</Card>
        ) : (
          filtered.map((x, i) => (
            <motion.div
              key={x.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{x.date}</p>
                    <p className="text-xs font-mono text-slate-400">
                      {x.reference || `REF-${x.id.toUpperCase()}`}
                    </p>
                  </div>
                  <Chip>{x.status}</Chip>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold dark:border-white/10">
                    {x.method === "Card" ? (
                      <CreditCard size={13} className="text-cyan-500" />
                    ) : (
                      <Smartphone size={13} className="text-amber-500" />
                    )}
                    {x.method}
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Rs. {x.amount.toLocaleString()}
                  </span>
                </div>
                <div className="mt-3 flex justify-end">
                  <Link
                    to={`/student/receipt/${x.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                  >
                    <FileText size={14} /> View Receipt
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Payment History Table (Desktop) */}
      <Card className="mt-4 hidden overflow-hidden md:block">
        <div className="max-h-[540px] overflow-x-auto overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs font-bold uppercase tracking-wider text-slate-500 backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-400">
              <tr>
                <th className="p-4">Transaction / Date</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th className="text-right p-4">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((x, i) => (
                  <motion.tr
                    key={x.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="transition hover:bg-indigo-50/40 dark:hover:bg-white/[0.03]"
                  >
                    <td className="p-4">
                      <b className="text-slate-900 dark:text-white">{x.date}</b>
                      <span className="block text-xs font-mono text-slate-400">
                        {x.reference || `REF-${x.id.toUpperCase()}`}
                      </span>
                    </td>
                    <td>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold dark:border-white/10">
                        {x.method === "Card" ? (
                          <CreditCard size={13} className="text-cyan-500" />
                        ) : (
                          <Smartphone size={13} className="text-amber-500" />
                        )}
                        {x.method}
                      </span>
                    </td>
                    <td className="font-bold text-slate-900 dark:text-white">
                      Rs. {x.amount.toLocaleString()}
                    </td>
                    <td>
                      <Chip>{x.status}</Chip>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        to={`/student/receipt/${x.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                      >
                        <FileText size={14} /> View
                      </Link>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </Shell>
  );
}
