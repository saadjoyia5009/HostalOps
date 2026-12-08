import { lazy, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Routes, Route, useLocation } from "react-router-dom";
import { Landing } from "../pages/Landing";
import { Login } from "../pages/Auth/Login";
import { Register } from "../pages/Auth/Register";
import { ComingSoon } from "../pages/ComingSoon";
import { NotFound } from "../pages/NotFound";
import { Forbidden } from "../pages/Forbidden";
import { ProtectedRoute } from "./ProtectedRoute";
import { StudentLayout } from "../components/layout/StudentLayout";
import { AdminLayout } from "../components/layout/AdminLayout";
import { StudentDashboard } from "../pages/student/Dashboard";
import {
  MyRoom,
  RoomRequest,
  Bills,
  BillDetail,
  Pay,
  Receipt,
  Payments,
} from "../pages/student/BatchScreens";
import {
  Complaints,
  ComplaintTracker,
  Mess,
  Notifications,
  Profile,
} from "../pages/student/Batch2Screens";
import { AdminDashboard } from "../pages/admin/Dashboard";
import { Structure } from "../pages/admin/Structure";
import { RoomMap } from "../pages/admin/RoomMap";
import { Rooms } from "../pages/admin/Rooms";
import { RoomRequests } from "../pages/admin/RoomRequests";
import { Allotment } from "../pages/admin/Allotment";
const Students = lazy(() =>
  import("../pages/admin/Students").then((module) => ({
    default: module.Students || module.default,
  })),
);
const StudentDetail = lazy(() =>
  import("../pages/admin/StudentDetail").then((module) => ({
    default: module.StudentDetail || module.default,
  })),
);
const Billing = lazy(() =>
  import("../pages/admin/Billing").then((module) => ({
    default: module.Billing || module.default,
  })),
);
const GenerateBills = lazy(() =>
  import("../pages/admin/GenerateBills").then((module) => ({
    default: module.GenerateBills || module.default,
  })),
);
const AdminBillDetail = lazy(() =>
  import("../pages/admin/BillDetail").then((module) => ({
    default: module.BillDetail || module.default,
  })),
);
const AdminComplaints = lazy(() =>
  import("../pages/admin/Complaints").then((module) => ({
    default: module.Complaints || module.default,
  })),
);
const AdminComplaintDetail = lazy(() =>
  import("../pages/admin/ComplaintDetail").then((module) => ({
    default: module.ComplaintDetail || module.default,
  })),
);
const Reports = lazy(() =>
  import("../pages/admin/Reports").then((module) => ({
    default: module.Reports || module.default,
  })),
);
const Notices = lazy(() =>
  import("../pages/admin/Notices").then((module) => ({
    default: module.Notices || module.default,
  })),
);
const AdminMess = lazy(() =>
  import("../pages/admin/Mess").then((module) => ({ default: module.Mess || module.default })),
);
const AdminSettings = lazy(() =>
  import("../pages/admin/Settings").then((module) => ({
    default: module.Settings || module.default,
  })),
);
const PatternLabLayout = lazy(() =>
  import("../pages/patternLab/PatternLabLayout").then((module) => ({
    default: module.PatternLabLayout || module.default,
  })),
);
const PatternLabHome = lazy(() =>
  import("../pages/patternLab/PatternLabHome").then((module) => ({
    default: module.PatternLabHome || module.default,
  })),
);
const PatternDetail = lazy(() =>
  import("../pages/patternLab/PatternDetail").then((module) => ({
    default: module.PatternDetail || module.default,
  })),
);
const AdminSkeleton = () => (
  <div className="m-8 grid gap-4 sm:grid-cols-3">
    {[1, 2, 3, 4, 5, 6].map((item) => (
      <div key={item} className="h-36 animate-pulse rounded-3xl bg-slate-200 dark:bg-white/10" />
    ))}
  </div>
);
const student = [
  "dashboard",
  "my-room",
  "room-request",
  "bills",
  "bills/:id",
  "bills/:id/pay",
  "receipt/:paymentId",
  "payments",
  "complaints",
  "complaints/:id",
  "mess",
  "notifications",
  "profile",
];
const admin = [
  "dashboard",
  "structure",
  "room-map",
  "rooms",
  "rooms/new",
  "rooms/:id/edit",
  "room-requests",
  "allotment",
  "students",
  "students/:id",
  "billing",
  "billing/generate",
  "billing/:id",
  "complaints",
  "complaints/:id",
  "reports",
  "notices",
  "mess",
  "settings",
];
function AnimatedRoutes() {
  const location = useLocation();
  const S = ({ children }) => (
    <ProtectedRoute role="student">
      <StudentLayout>{children}</StudentLayout>
    </ProtectedRoute>
  );
  const A = ({ children }) => (
    <ProtectedRoute role="admin">
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <Page>
              <Landing />
            </Page>
          }
        />
        <Route
          path="/login"
          element={
            <Page>
              <Login />
            </Page>
          }
        />
        <Route
          path="/register"
          element={
            <Page>
              <Register />
            </Page>
          }
        />
        <Route
          path="/pattern-lab"
          element={
            <Suspense fallback={<AdminSkeleton />}>
              <PatternLabLayout />
            </Suspense>
          }
        >
          <Route
            index
            element={
              <Suspense fallback={<AdminSkeleton />}>
                <PatternLabHome />
              </Suspense>
            }
          />
          <Route
            path=":patternName"
            element={
              <Suspense fallback={<AdminSkeleton />}>
                <PatternDetail />
              </Suspense>
            }
          />
        </Route>
        <Route
          path="/student/dashboard"
          element={
            <S>
              <StudentDashboard />
            </S>
          }
        />
        <Route
          path="/student/my-room"
          element={
            <S>
              <MyRoom />
            </S>
          }
        />
        <Route
          path="/student/room-request"
          element={
            <S>
              <RoomRequest />
            </S>
          }
        />
        <Route
          path="/student/bills"
          element={
            <S>
              <Bills />
            </S>
          }
        />
        <Route
          path="/student/bills/:id"
          element={
            <S>
              <BillDetail />
            </S>
          }
        />
        <Route
          path="/student/bills/:id/pay"
          element={
            <S>
              <Pay />
            </S>
          }
        />
        <Route
          path="/student/receipt/:paymentId"
          element={
            <S>
              <Receipt />
            </S>
          }
        />
        <Route
          path="/student/payments"
          element={
            <S>
              <Payments />
            </S>
          }
        />
        <Route
          path="/student/complaints"
          element={
            <S>
              <Complaints />
            </S>
          }
        />
        <Route
          path="/student/complaints/:id"
          element={
            <S>
              <ComplaintTracker />
            </S>
          }
        />
        <Route
          path="/student/mess"
          element={
            <S>
              <Mess />
            </S>
          }
        />
        <Route
          path="/student/notifications"
          element={
            <S>
              <Notifications />
            </S>
          }
        />
        <Route
          path="/student/profile"
          element={
            <S>
              <Profile />
            </S>
          }
        />
        {student
          .filter(
            (path) =>
              ![
                "dashboard",
                "my-room",
                "room-request",
                "bills",
                "bills/:id",
                "bills/:id/pay",
                "receipt/:paymentId",
                "payments",
                "complaints",
                "complaints/:id",
                "mess",
                "notifications",
                "profile",
              ].includes(path),
          )
          .map((path) => (
            <Route
              key={path}
              path={`/student/${path}`}
              element={
                <S>
                  <ComingSoon title="Student workspace" />
                </S>
              }
            />
          ))}
        <Route
          path="/admin/dashboard"
          element={
            <A>
              <AdminDashboard />
            </A>
          }
        />
        <Route
          path="/admin/structure"
          element={
            <A>
              <Structure />
            </A>
          }
        />
        <Route
          path="/admin/room-map"
          element={
            <A>
              <RoomMap />
            </A>
          }
        />
        <Route
          path="/admin/rooms/*"
          element={
            <A>
              <Rooms />
            </A>
          }
        />
        <Route
          path="/admin/room-requests"
          element={
            <A>
              <RoomRequests />
            </A>
          }
        />
        <Route
          path="/admin/allotment"
          element={
            <A>
              <Allotment />
            </A>
          }
        />
        <Route
          path="/admin/students"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <Students />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/students/:id"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <StudentDetail />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/billing"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <Billing />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/billing/generate"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <GenerateBills />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/billing/:id"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <AdminBillDetail />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <AdminComplaints />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/complaints/:id"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <AdminComplaintDetail />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <Reports />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/notices"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <Notices />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/mess"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <AdminMess />
              </Suspense>
            </A>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <A>
              <Suspense fallback={<AdminSkeleton />}>
                <AdminSettings />
              </Suspense>
            </A>
          }
        />
        {admin
          .filter(
            (path) =>
              ![
                "dashboard",
                "structure",
                "room-map",
                "rooms",
                "rooms/new",
                "rooms/:id/edit",
                "room-requests",
                "allotment",
                "students",
                "students/:id",
                "billing",
                "billing/generate",
                "billing/:id",
                "complaints",
                "complaints/:id",
                "reports",
                "notices",
                "mess",
                "settings",
              ].includes(path),
          )
          .map((path) => (
            <Route
              key={path}
              path={`/admin/${path}`}
              element={
                <A>
                  <ComingSoon title="Admin workspace" />
                </A>
              }
            />
          ))}
        <Route
          path="/403"
          element={
            <Page>
              <Forbidden />
            </Page>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}
function Page({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
    >
      {children}
    </motion.div>
  );
}
export function AppRouter() {
  return <AnimatedRoutes />;
}
