import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BedDouble, Building2, Check, ChevronDown, Users } from "lucide-react";
import { Button, Card, Tabs } from "../../components/ui";
import { PatternBadge } from "../../components/PatternBadge";
import { useMockData } from "../../hooks/useMockData";
import { adminKpis, floors, rooms, students } from "../../mock/admin";
import { useRoomRequests } from "../../store";
const Shell = ({ title, pattern, children }) => {
  const { loading } = useMockData(true);
  return (
    <div className="mx-auto max-w-7xl p-5 sm:p-8">
      <header className="mb-6 rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white">
        <p className="text-indigo-100">Admin control centre</p>
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        {pattern && <PatternBadge {...pattern} />}
      </header>
      {loading ? (
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((x) => (
            <div key={x} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        children
      )}
    </div>
  );
};
export function AdminDashboard() {
  return (
    <Shell title="Hostel Dashboard" pattern={{ name: "Visitor", category: "Behavioral" }}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {adminKpis.map((x) => (
          <Card className="p-5" key={x[0]}>
            <p className="text-sm text-slate-500">{x[0]}</p>
            <b className="font-display text-2xl">{x[1]}</b>
            <i className="mt-4 block h-1 rounded bg-gradient-to-r from-indigo-500 to-cyan-400" />
          </Card>
        ))}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="font-bold">Occupancy by floor</h2>
          {floors.map((x, i) => (
            <div className="mt-5" key={x}>
              <span>{x}</span>
              <i
                className="mt-2 block h-4 rounded bg-indigo-500"
                style={{ width: `${70 - i * 12}%` }}
              />
            </div>
          ))}
        </Card>
        <Card className="p-6">
          <h2 className="font-bold">Quick actions</h2>
          {["Allot room", "Generate bills", "New notice"].map((x) => (
            <Button className="mt-3 w-full" key={x}>
              {x}
            </Button>
          ))}
        </Card>
      </div>
    </Shell>
  );
}
export { Structure } from "./structure/Structure";
export { RoomMap } from "./roomMap/RoomMap";
export function Rooms() {
  return (
    <Shell title="Rooms" pattern={{ name: "Abstract Factory", category: "Creational" }}>
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          {rooms.map((x) => (
            <tr className="border-b" key={x.id}>
              <td className="p-3">{x.no}</td>
              <td>{x.floor}</td>
              <td>{x.type}</td>
              <td>Rs. {x.rent}</td>
              <td>{x.status}</td>
            </tr>
          ))}
        </table>
      </Card>
    </Shell>
  );
}
export function RoomRequests() {
  const { data: requests, actions } = useRoomRequests();
  const pendingRequests = requests.filter((x) => x.status === "Pending");

  return (
    <Shell title="Room Requests" pattern={{ name: "Observer", category: "Behavioral" }}>
      <div className="grid gap-4 md:grid-cols-2">
        {pendingRequests.length === 0 ? (
          <p className="p-6 text-slate-500 col-span-2">No pending room requests.</p>
        ) : (
          pendingRequests.map((x) => (
            <Card className="p-5" key={x.id}>
              <Users className="text-indigo-600" />
              <h2 className="mt-3 font-bold">{x.studentName || x.name}</h2>
              <p>
                {x.rollNo} · {x.roomType || "Double"} · {x.floorPreference || "Second floor"}
              </p>
              {x.remarks && <p className="mt-1 text-xs text-slate-400">"{x.remarks}"</p>}
              <div className="mt-4 flex gap-2">
                <Button onClick={() => actions.updateRoomRequestStatus(x.id, "Approved")}>
                  Approve & allot
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => actions.updateRoomRequestStatus(x.id, "Rejected")}
                >
                  Reject
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </Shell>
  );
}
export { Allotment } from "./allotment/Allotment";
