# HOSTELOPS: COMPLETE PROJECT SPECIFICATION

> **Is file ko AI coding tool (Codex / Claude Code / Cursor) ko dein.** Isme poora project, har screen, navigation, har page ka kaam, backend scope, aur design patterns ka mapping likha hai. Tool ko kehna: *"Is file ko poora parho aur isi ke mutabiq project banao. Pehle UI dummy data ke saath, phir ek ek module ka backend."*

---

## 0. AI TOOL KE LIYE GOLDEN RULES (pehle ye parho)

1. **Sirf GoF Design Patterns** use karne hain (Creational, Structural, Behavioral). Repository, HOC, MVC, Dependency Injection jaise patterns ko "pattern" ke tor par implement ya mention **nahi** karna.
2. **UI poori aur khoobsurat** hogi (~35 screens, responsive, animated).
3. **Backend sirf wahan real** jahan pattern dikhana ho. Baqi screens dummy/mock data se chalengi.
4. **Har screen par ek chhota badge** hoga, jaise `Pattern: State (Behavioral)`, jahan pattern use ho raha ho.
5. **Controller mein business logic nahi.** Flow: `Route → Controller (patla) → Service/Facade → Pattern classes → Mongoose Model`.
6. **Pattern Lab** (alag section) lazmi hai: har pattern ka live demo + code snippet.
7. Code TypeScript mein, folder structure neeche diya gaya hai usi ke mutabiq.
8. Har pattern class mein comment likhein: `// PATTERN: State | Category: Behavioral | Role: ConcreteState`.

---

## 1. PROJECT KYA HAI

**Naam:** HostelOps
**Type:** Hostel Management Web App (responsive: desktop + mobile, PWA installable)
**Real problem:** Hostels mein room allotment, mess billing aur maintenance complaints register aur WhatsApp par hote hain, jis se hisaab mein jhagde aur deri hoti hai.
**Users:** Student (hostel resident) aur Admin staff (Warden, Manager, Finance).
**Academic maqsad:** Design Patterns course (CSE354, COMSATS) ka final project, jisme GoF patterns ka asli use dikhana hai.

### Roles

| Role | Kaam |
|---|---|
| **Student** | Room request, bill dekhna/pay karna, complaint, mess meal on/off, notices |
| **Warden** | Room allotment, complaints ka pehla level (chhote masail) |
| **Manager** | Billing, reports, complaints ka doosra level (medium amount) |
| **Finance** | Payments, bill correction, complaints ka teesra level (bara amount) |
| **Admin (Super)** | Sab kuch + settings + audit log |

---

## 2. TECH STACK

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS |
| State | Redux Toolkit (client state), TanStack Query (server data) |
| Animations | Framer Motion, Lottie-react, react-countup, react-loading-skeleton |
| Charts | Recharts |
| Routing | React Router v6 |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB Atlas + Mongoose (cloud) |
| Auth | JWT (access + refresh), bcrypt |
| Realtime | Socket.io (sirf notifications demo) |
| File upload | multer + Cloudinary (complaint photos) |
| PDF | pdfkit ya react-pdf (receipt/report) |
| Validation | zod |
| Deploy | Vercel (frontend), Render (backend), Atlas (DB) |

**Skip karna hai:** Redis, BullMQ, Docker multi-service, asli payment gateway, asli email/SMS. (Fake gateway aur toast/socket notification kaafi hain.)

---

## 3. BACKEND SCOPE: 3 LEVELS

| Level | Matlab | Kin features ke liye |
|---|---|---|
| **Level 1: Real** | Asli API + MongoDB mein save | Auth, rooms, allotment, bills, complaints, audit log, settings |
| **Level 2: Pattern-only** | Pattern classes asli, data chhota ya in-memory | Billing strategies, state transitions, chain approval, reports, fake payment |
| **Level 3: Mock** | Sirf UI, dummy JSON (`/src/mock/*.json`) | Mess menu, notices, laundry, feedback, extra charts |

**Rule:** Jo feature kisi pattern ko dikhata hai wo Level 1 ya 2 ho. Baqi Level 3.

---

## 4. FOLDER STRUCTURE

### Frontend
```
client/src/
├── app/                 # store.ts, router.tsx, queryClient.ts
├── features/
│   ├── auth/            # Login, Register
│   ├── student/         # student screens
│   ├── admin/           # admin screens
│   └── patternLab/      # Pattern Lab demos
├── components/
│   ├── ui/              # Button, Card, Modal, Badge, Table, Toast
│   ├── layout/          # Sidebar, BottomNav, Topbar, PageWrapper
│   ├── charts/
│   └── PatternBadge.tsx # "Pattern: State (Behavioral)" badge
├── hooks/               # useSocket, useRole
├── lib/                 # apiClient.ts (Singleton axios instance)
├── mock/                # dummy JSON (Level 3)
└── main.tsx
```

### Backend
```
server/src/
├── modules/
│   ├── auth/
│   ├── hostel/          # Composite, State, Iterator, Command, Facade, Abstract Factory, Visitor
│   ├── billing/         # Builder, Factory Method, Strategy, Decorator, Template Method, Memento, Prototype
│   ├── complaints/      # Chain of Responsibility
│   └── payments/        # Adapter, Bridge
├── core/                # HostelConfig (Singleton), EventBus (Observer), RoleProxy (Proxy)
├── middlewares/         # auth, authorize, validate, errorHandler
├── sockets/
└── app.ts / server.ts
```
Har module mein: `model.ts`, `controller.ts`, `service.ts`, `routes.ts`, `patterns/`.

---

## 5. DESIGN PATTERNS: KAHAN AUR KYUN

### 5.1 Creational

| Pattern | Classes | Kahan use hoga |
|---|---|---|
| **Abstract Factory** | `RoomFactory` (interface) → `SingleRoomFactory`, `DoubleRoomFactory`, `TripleRoomFactory`; har ek `createRoom()`, `createBeds()`, `createRentPlan()` | Room type chunte hi Room + Beds + Rent plan ka compatible family. Screens: Room Request, Add Room |
| **Factory Method** | `BillFactory` → `RentBill`, `MessBill`, `FineBill`, `DepositBill` | Bill type se sahi bill object. Screen: Generate Bills |
| **Builder** | `BillBuilder`, `BillDirector` (`addRent()`, `addMess()`, `addFine()`, `applyDiscount()`, `build()`) | Bill step by step. Screens: Generate Bills, Pattern Lab |
| **Prototype** | `MessMenu.clone()`, `Bill.clone()` | Pichhle mahine ka menu/bill copy. Screen: Mess Manager ("Copy last month") |
| **Singleton** | `HostelConfig` | Fee rates, due date, late fee % ka ek hi instance. Screen: Admin Settings |

### 5.2 Structural

| Pattern | Classes | Kahan use hoga |
|---|---|---|
| **Composite** | `HostelComponent` → `Hostel`, `Floor`, `Room`, `Bed` (`getVacantCount()`, `getRevenue()`) | Tree structure. Screens: Hostel Structure, Dashboard |
| **Facade** | `AllotmentFacade.allotRoom()` | Ek call mein: bed check → state change → deposit bill → notification → audit log. Screen: Allotment |
| **Decorator** | `BillComponent` → `BaseBill`; `LateFeeDecorator`, `GuestMealDecorator`, `LaundryDecorator`, `DiscountDecorator` | Bill par charges layer. Screens: Bill Detail, Pattern Lab |
| **Proxy** | `BillAccessProxy`, `RoleProxy`, React `ProtectedRoute` | Access control: student sirf apna bill, roles ke alag rights |
| **Adapter** | `PaymentGateway` interface → `JazzCashAdapter`, `EasyPaisaAdapter`, `CardAdapter` | Alag gateway responses, ek unified format. Screen: Payment |
| **Bridge** | `Receipt` (abstraction) × `ReceiptRenderer` (`PdfRenderer`, `HtmlRenderer`) | Receipt type aur output format alag. Screen: Receipt |
| **Flyweight (optional)** | `RoomTypeData` factory | Hazaron beds ka shared data. Pattern Lab |

### 5.3 Behavioral

| Pattern | Classes | Kahan use hoga |
|---|---|---|
| **State** | `RoomState` → `VacantState`, `BookedState`, `OccupiedState`, `MaintenanceState` | Room lifecycle, ghalat transition par `IllegalTransitionError`. Screens: Room Map, Allotment |
| **Strategy** | `BillingStrategy` → `PerMealBilling`, `FlatBilling`, `GuestBilling` | Mess bill calculation. Screens: Generate Bills, Pattern Lab |
| **Chain of Responsibility** | `ApprovalHandler` → `WardenHandler` → `ManagerHandler` → `FinanceHandler` | Complaint approval cost/severity ke hisaab se. Screens: Complaint Detail, Tracker |
| **Observer** | `EventBus` (Subject), `NotificationObserver`, `SocketObserver`, `AuditObserver` | `bill.created`, `room.allotted` par 3 subscribers. Screens: Notifications, Audit Log |
| **Command** | `Command` → `AllotRoomCommand`, `TransferRoomCommand`, `CancelRoomCommand`; `CommandHistory` | Undo/Redo. Screen: Allotment |
| **Memento** | `BillMemento`, `BillCaretaker` | Bill correction history aur rollback. Screen: Bill Detail (revision history) |
| **Template Method** | `AbstractBillingRun` → `MonthlyBillingRun`, `SemesterBillingRun` | `collect → compute → applyFines → save → notify`. Screen: Generate Bills |
| **Iterator** | `VacantBedIterator` | Composite tree par vacant beds. Screens: Allotment, "Next vacant bed" |
| **Visitor** | `HostelVisitor` → `OccupancyReportVisitor`, `DefaulterReportVisitor`, `RevenueVisitor` | Ek tree, alag reports. Screens: Reports, Dashboard |
| **Mediator (optional)** | `HostelMediator` | Student, warden, mess coordination |
| **Interpreter (optional)** | `FineRuleParser` (jaise `IF daysLate > 5 THEN fine 5%`) | Late-fee rules. Screen: Settings |

**Must-have: 19 patterns. Optional ko time bachne par.**

---

## 6. SCREENS KI POORI LIST AUR ROUTES

### 6.1 PUBLIC (3)

#### P1. Landing Page: `/`
- **Kaam:** Project ka introduction, features, screenshots, "Login" aur "Register" buttons.
- **Content:** Hero section (animated), features grid, how-it-works steps, FAQ, footer.
- **Animation:** Hero fade+slide, scroll reveal (`whileInView`).
- **Navigates to:** `/login`, `/register`, `/pattern-lab` (public demo link).

#### P2. Login: `/login`
- **Kaam:** Email + password se login. Role ke hisaab se redirect.
- **Elements:** Form, "Remember me", demo credentials buttons (Student / Warden / Manager / Finance).
- **API:** `POST /api/auth/login` (Level 1).
- **Pattern:** Proxy (ProtectedRoute guard).
- **Navigates to:** Student → `/student/dashboard`; Admin roles → `/admin/dashboard`; link to `/register`.

#### P3. Register: `/register`
- **Kaam:** Naya student account (name, email, phone, CNIC/roll no, password).
- **API:** `POST /api/auth/register` (Level 1).
- **Navigates to:** `/login` (success ke baad), ya seedha `/student/dashboard`.

---

### 6.2 STUDENT (13): prefix `/student`

Layout: Desktop par left Sidebar, mobile par BottomNav. Topbar mein notification bell + profile menu.

#### S1. Dashboard: `/student/dashboard`
- **Kaam:** Ek nazar mein summary.
- **Cards:** My Room (room no, bed), Bill Due (amount + due date), Active Complaints count, Latest Notices (3).
- **Quick actions:** "Pay Bill", "New Complaint", "Request Room".
- **API:** `GET /api/students/me/summary` (Level 1). Notices Level 3.
- **Navigates to:** S2, S4/S5, S9, S12, S3.

#### S2. My Room: `/student/my-room`
- **Kaam:** Allotted room, bed, roommates, room status.
- **Content:** Room card, bed list, roommates (naam, department), allotment dates.
- **API:** `GET /api/allotments/me` (Level 1). **Pattern:** Composite (data tree se).
- **Navigates to:** S3 (agar room nahi mila), S9 (room issue complaint).

#### S3. Room Request: `/student/room-request`
- **Kaam:** Room ki request bhejna.
- **Form:** Room type (Single/Double/Triple), floor preference, start date, remarks.
- **Live preview:** Type chunne par rent plan + beds ka preview dikhana (**Abstract Factory**).
- **API:** `POST /api/room-requests` (Level 1).
- **Navigates to:** S1 (submit ke baad, status "Pending" dikhta hai).

#### S4. Bills List: `/student/bills`
- **Kaam:** Saare bills (month, amount, status Paid/Unpaid/Overdue). Filters: month, status.
- **API:** `GET /api/bills/me` (Level 1). **Pattern:** Proxy (`BillAccessProxy`).
- **Navigates to:** S5 (row click).

#### S5. Bill Detail: `/student/bills/:id`
- **Kaam:** Bill ka itemized breakup: rent, mess, guest meals, laundry, late fee, discount, total.
- **Elements:** "Pay Now" button, "Download Receipt" (agar paid).
- **Pattern badge:** Decorator, Builder.
- **Navigates to:** S6 (Pay Now), S7 (Receipt).

#### S6. Payment: `/student/bills/:id/pay`
- **Kaam:** Gateway chunna aur pay karna (fake).
- **Elements:** JazzCash / EasyPaisa / Card tabs, number/card field, "Pay" button, processing animation.
- **API:** `POST /api/payments` (Level 2). **Pattern:** Adapter (alag raw response, ek unified result).
- **Navigates to:** S7 (success), wapas S5 (failure).

#### S7. Payment Success / Receipt: `/student/receipt/:paymentId`
- **Kaam:** Success checkmark animation (Lottie) aur receipt.
- **Elements:** Receipt details, "Download PDF", "Print", format toggle (PDF/HTML).
- **Pattern:** Bridge (Receipt × Renderer).
- **Navigates to:** S8, S1.

#### S8. Payment History: `/student/payments`
- **Kaam:** Saari payments ki list (date, method, amount, reference, receipt link).
- **API:** `GET /api/payments/me` (Level 1).
- **Navigates to:** S7.

#### S9. Complaints: `/student/complaints`
- **Kaam:** Apni complaints ki list + "New Complaint" button.
- **New complaint form (modal ya page):** category (Electric, Plumbing, Furniture, Internet, Other), description, photo upload, priority.
- **API:** `GET/POST /api/complaints` (Level 1), image Cloudinary par.
- **Navigates to:** S10 (row click).

#### S10. Complaint Tracker: `/student/complaints/:id`
- **Kaam:** Complaint ka status timeline: Submitted → Warden → Manager → Finance → Resolved.
- **Elements:** Animated step progress, har level ke remarks, photo, "Give feedback/rating" (resolve ke baad).
- **Pattern badge:** Chain of Responsibility.
- **Navigates to:** S9.

#### S11. Mess: `/student/mess`
- **Kaam:** Hafte ka menu dekhna, meal on/off toggle (breakfast/lunch/dinner), guest meal request.
- **Data:** Level 3 (mock). Guest meal count bill par asar dikhata hai (**Strategy**/**Decorator** ka link, Pattern Lab mein real).
- **Navigates to:** S5 (bill par asar dekhne ke liye).

#### S12. Notifications / Notices: `/student/notifications`
- **Kaam:** Notices aur system notifications (bill generated, room allotted, complaint updated). Read/unread.
- **Data:** Notices Level 3; live notifications Socket.io (**Observer**).
- **Navigates to:** Related screen (bill → S5, complaint → S10, room → S2).

#### S13. Profile / Settings: `/student/profile`
- **Kaam:** Profile edit, password change, Dark mode toggle, Language toggle (English/Urdu).
- **API:** `PATCH /api/students/me` (Level 1).

---

### 6.3 ADMIN (18): prefix `/admin`

Layout: Sidebar (collapsible) with sections: Overview, Hostel, Students, Billing, Complaints, Reports, Communication, System. Topbar mein **Role Switch** (demo: Warden/Manager/Finance) aur notification bell.

#### A1. Dashboard: `/admin/dashboard`
- **Kaam:** Poora hostel ek nazar mein.
- **KPIs (count-up):** Total beds, Occupied %, Monthly revenue, Pending complaints, Defaulters.
- **Charts:** Occupancy by floor (bar), Revenue last 6 months (line), Complaint categories (pie).
- **Recent activity feed** (audit log ke latest 10).
- **Pattern:** Visitor (`OccupancyReportVisitor`, `RevenueVisitor`), Composite.
- **API:** `GET /api/reports/dashboard` (Level 2).
- **Navigates to:** A2, A3, A12, A14, A17.

#### A2. Hostel Structure: `/admin/structure`
- **Kaam:** Tree view: Hostel → Floor → Room → Bed, har node par vacant count aur revenue.
- **Actions:** Add floor, add room, expand/collapse.
- **Pattern:** Composite (`getVacantCount()`).
- **API:** `GET /api/hostel/tree`, `POST /api/hostel/floors` (Level 1).
- **Navigates to:** A3, A4.

#### A3. Room Map: `/admin/room-map`
- **Kaam:** Floor-wise colour grid: green=Vacant, yellow=Booked, red=Occupied, grey=Maintenance. Rang smoothly animate hota hai.
- **Actions:** Room par click → side drawer: room details, state change buttons (Book, Occupy, Start Maintenance, Vacate).
- **Ghalat transition par laal error toast.**
- **Pattern:** State.
- **API:** `GET /api/rooms`, `PATCH /api/rooms/:id/state` (Level 1).
- **Navigates to:** A6 (Allot), A4.

#### A4. Rooms List / Add-Edit Room: `/admin/rooms`, `/admin/rooms/new`, `/admin/rooms/:id/edit`
- **Kaam:** Table of rooms (filter by floor, type, status). Add/Edit form: room no, type, rent, beds.
- **Pattern:** Abstract Factory (type chunne par beds + rent plan auto), Flyweight (optional).
- **API:** CRUD `/api/rooms` (Level 1).
- **Navigates to:** A3, A2.

#### A5. Room Requests: `/admin/room-requests`
- **Kaam:** Students ki requests (pending/approved/rejected). Approve/Reject buttons.
- **Approve par:** A6 par redirect jahan student pre-selected.
- **Pattern:** Observer (nayi request par live notification).
- **API:** `GET/PATCH /api/room-requests` (Level 1).
- **Navigates to:** A6, A8.

#### A6. Allotment: `/admin/allotment`
- **Kaam:** Student ko bed allot, transfer ya cancel karna.
- **Elements:** Student selector, vacant beds list (**Iterator**: "Next vacant bed" button), Allot / Transfer / Cancel buttons, **Undo / Redo buttons**, command history list.
- **Allot dabane par (Facade):** bed check → state Vacant→Booked → deposit bill (Builder) → notification → audit log. UI par 5 steps ka animated log.
- **Pattern:** Command, Facade, Iterator, State, Observer.
- **API:** `POST /api/allotments`, `POST /api/allotments/undo` (Level 1).
- **Navigates to:** A3, A8, A11.

#### A7. Students List: `/admin/students`
- **Kaam:** Table (name, room, bill status), search, filter, "Add Student".
- **API:** `GET /api/students` (Level 1).
- **Navigates to:** A8.

#### A8. Student Detail: `/admin/students/:id`
- **Kaam:** Ek student ka poora profile: room, allotment history, bills, payments, complaints (tabs).
- **Actions:** Allot room (→ A6), Generate bill, view bill (→ A11).
- **Navigates to:** A6, A11, A13.

#### A9. Billing Dashboard: `/admin/billing`
- **Kaam:** Bills ka overview: total billed, collected, pending, overdue. Bills table (filter: month/status/student).
- **Actions:** "Generate Bills" button.
- **API:** `GET /api/bills` (Level 1).
- **Navigates to:** A10, A11.

#### A10. Generate Bills: `/admin/billing/generate`
- **Kaam:** Mahine ke bills ek click mein banana.
- **Steps (wizard):**
  1. Month/semester chunna (Template Method: Monthly vs Semester)
  2. Billing strategy chunna: Per-meal / Flat / Guest (**Strategy**)
  3. Charges (late fee, laundry) tick karna (**Decorator**)
  4. Preview table (student-wise amount)
  5. "Generate" → animated 5 steps: collect → compute → applyFines → save → notify (**Template Method**)
- **Pattern:** Template Method, Strategy, Builder, Decorator, Factory Method.
- **API:** `POST /api/bills/generate` (Level 2/1).
- **Navigates to:** A9.

#### A11. Bill Detail + Correction + History: `/admin/billing/:id`
- **Kaam:** Bill ka breakup, correction (amount badalna, discount/fine lagana), revision history.
- **Elements:** Items table, "Add Discount / Fine / Late Fee" (Decorator), **Revision History timeline** (har correction ka snapshot), "Rollback to this version" button.
- **Pattern:** Memento (Caretaker), Decorator, Proxy (sirf Finance correct kar sakta hai).
- **API:** `PATCH /api/bills/:id/correct`, `POST /api/bills/:id/rollback` (Level 1).
- **Navigates to:** A9, A8.

#### A12. Complaints Board: `/admin/complaints`
- **Kaam:** Kanban: **New | In Review | Approved | Resolved**. Cards par category, student, priority, estimated cost.
- **Filters:** category, priority, level.
- **Pattern:** Chain of Responsibility.
- **API:** `GET /api/complaints` (Level 1).
- **Navigates to:** A13.

#### A13. Complaint Detail: `/admin/complaints/:id`
- **Kaam:** Complaint ki detail, photo, **Approval Chain visual**: Warden → Manager → Finance (current level highlighted).
- **Actions:** Approve / Escalate / Reject + remarks. Estimated cost field: chhota amount Warden par, medium Manager par, bara Finance par rukta hai.
- **Resolve par:** Room agar kharab ho to State `Maintenance`, kaam ke baad `Vacant`.
- **API:** `POST /api/complaints/:id/approve` (Level 1).
- **Navigates to:** A12, A3, A8.

#### A14. Reports: `/admin/reports`
- **Kaam:** Reports: Occupancy, Defaulters, Revenue. Charts + table + "Export PDF".
- **Switch:** Report type chunne par naya Visitor tree par chalta hai.
- **Pattern:** Visitor.
- **API:** `GET /api/reports/:type` (Level 2).
- **Navigates to:** A1.

#### A15. Notices Manager: `/admin/notices`
- **Kaam:** Notice banana (title, body, target: all/floor/student) aur bhejna. Past notices list.
- **Data:** Level 3. Send par Observer demo (toast + student ko socket notification).

#### A16. Mess Manager: `/admin/mess`
- **Kaam:** Hafte ka menu edit, per-meal rates, **"Copy Last Month Menu"** button.
- **Pattern:** Prototype (`MessMenu.clone()`).
- **Data:** Level 3 (mock).

#### A17. Audit Log: `/admin/audit-log`
- **Kaam:** Kisne kya, kab badla. Filters: user, action, date.
- **Pattern:** Observer (`AuditObserver` har event par entry likhta hai).
- **API:** `GET /api/audit` (Level 1).

#### A18. Settings: `/admin/settings`
- **Kaam:** Fee rates, due date, late fee %, tax, hostel info.
- **Proof of Singleton:** Page par "Config instance ID" dikhana, jo har jagah same hota hai.
- **(Optional) Interpreter:** Late fee rule text box (`IF daysLate > 5 THEN fine 5%`).
- **API:** `GET/PUT /api/config` (Level 1). **Pattern:** Singleton.

---

### 6.4 PATTERN LAB (2+): prefix `/pattern-lab`

Public ya admin ke andar, taake viva mein seedha dikhaya ja sake.

#### L1. Pattern Lab Home: `/pattern-lab`
- **Kaam:** 19+ pattern cards grid. Filter tabs: **Creational | Structural | Behavioral**. Har card: naam, category, ek line ka matlab, "Open Demo" button.
- **Navigates to:** L2.

#### L2. Pattern Detail: `/pattern-lab/:patternName`
- **Layout:** 3 panels: (1) **Live Demo**, (2) **Code snippet** (class code), (3) **UML class diagram** (image/SVG). Sath mein "Is project mein kahan use hua" (screen links).

| Pattern | Live Demo |
|---|---|
| Abstract Factory | Room type chunein, Room + Beds + Rent family banti dikhe |
| Factory Method | Bill type chunein, alag object bane |
| Builder | Step-by-step bill form, last par "Build" |
| Prototype | "Clone menu", original aur copy side by side |
| Singleton | Do jagah se config kholein, same instance ID |
| Composite | Tree view, har level ka vacant count |
| Facade | Ek button, peeche ke 5 steps ka log |
| Decorator | Checkboxes se charges, total live update |
| Proxy | Role badlein, access allow/deny |
| Adapter | JazzCash vs EasyPaisa raw response, ek unified response |
| Bridge | Receipt type × format matrix |
| State | Room buttons, ghalat transition par error |
| Strategy | Dropdown se billing method, amount turant badle |
| Chain of Responsibility | Amount slider, dekhein kis level par ruka |
| Observer | Ek event, 3 subscribers ka log |
| Command | Undo/Redo buttons |
| Memento | Version history slider |
| Template Method | Billing run ke 5 steps animate |
| Iterator | "Next vacant bed" button |
| Visitor | Ek tree, 2 reports |

**Total screens: 3 + 13 + 18 + 2 = 36.**

---

## 7. NAVIGATION MAP (kaun si screen kis se connected hai)

```
PUBLIC
  / (Landing) ──► /login ──► (role check)
        │                    ├─ Student ──► /student/dashboard
        │                    └─ Admin   ──► /admin/dashboard
        ├──► /register ──► /login
        └──► /pattern-lab

STUDENT
  S1 Dashboard ─┬─► S2 My Room ──► S3 Room Request
                ├─► S4 Bills ──► S5 Bill Detail ──► S6 Payment ──► S7 Receipt ──► S8 History
                ├─► S9 Complaints ──► S10 Tracker
                ├─► S11 Mess ──► S5 (bill par asar)
                ├─► S12 Notifications ──► (S5 / S10 / S2)
                └─► S13 Profile

ADMIN
  A1 Dashboard ─┬─► A2 Structure ◄──► A3 Room Map ──► A4 Rooms (CRUD)
                ├─► A5 Room Requests ──► A6 Allotment ──► A3
                ├─► A7 Students ──► A8 Student Detail ─┬─► A6
                │                                      ├─► A11
                │                                      └─► A13
                ├─► A9 Billing ─┬─► A10 Generate ──► A9
                │               └─► A11 Bill Detail (Memento)
                ├─► A12 Complaints Board ──► A13 Detail ──► (A3 agar room maintenance)
                ├─► A14 Reports
                ├─► A15 Notices, A16 Mess, A17 Audit Log, A18 Settings
                └─► Pattern Lab

PATTERN LAB
  L1 Home ──► L2 Detail ──► (related screen link, jaise State → A3)
```

### Cross-screen flows (end-to-end)

**Flow 1: Room allotment**
`S3 (student request)` → `A5 (admin approve)` → `A6 (allot, Facade+Command)` → bed state change `A3` → deposit bill `S4/S5` → student ko notification `S12` → pay `S6` → bed `Booked→Occupied`.

**Flow 2: Monthly billing**
`A10 (generate)` → bills create (Strategy+Builder+Decorator, Template Method) → `Observer` notification `S12` → student `S4→S5→S6→S7` → admin `A9` mein status Paid → galti ho to `A11` correction (Memento) → rollback.

**Flow 3: Complaint**
`S9 (submit)` → `A12 (Kanban)` → `A13 (Warden → Manager → Finance, Chain)` → student `S10` par live timeline → resolve → room state `A3` Maintenance→Vacant → student feedback.

**Flow 4: Reporting**
`A1/A14` → Visitor Composite tree par chalta hai → charts + PDF export.

---

## 8. DATA MODELS (MongoDB / Mongoose)

| Collection | Fields |
|---|---|
| `users` | name, email, phone, role (student/warden/manager/finance/admin), passwordHash, rollNo |
| `hostels` | name, address |
| `rooms` | hostelId, floor, roomNo, type, status, rent, `beds: [{bedNo, status}]` |
| `roomRequests` | studentId, roomType, floorPref, startDate, status, remarks |
| `allotments` | studentId, roomId, bedNo, startDate, endDate, status |
| `bills` | studentId, month, type, status, dueDate, `items: [{description, amount}]`, total |
| `billRevisions` | billId, snapshot (poora purana bill), changedBy, reason, createdAt (**Memento**) |
| `payments` | billId, method, amount, reference, status, rawResponse |
| `complaints` | studentId, category, description, imageUrl, priority, estimatedCost, status, currentLevel, `approvals: [{level, approver, decision, remarks, at}]` |
| `auditLogs` | userId, action, entity, entityId, timestamp |
| `config` | lateFeePercent, dueDay, rates, hostelInfo (**Singleton**, ek hi document) |

**Transactions:** Allotment (bed state + deposit bill + audit log) ek `session.withTransaction()` mein. Atlas replica set support karta hai.

---

## 9. API ENDPOINTS

| Method | Endpoint | Role | Level |
|---|---|---|---|
| POST | `/api/auth/register`, `/login`, `/refresh` | All | 1 |
| GET/PATCH | `/api/students/me` | Student | 1 |
| GET | `/api/students`, `/api/students/:id` | Admin | 1 |
| GET | `/api/hostel/tree` | Admin | 1 |
| GET/POST/PATCH | `/api/rooms`, `/api/rooms/:id/state` | Admin | 1 |
| POST/GET/PATCH | `/api/room-requests` | Student/Admin | 1 |
| POST | `/api/allotments`, `/api/allotments/undo`, `/redo` | Warden/Admin | 1 |
| GET | `/api/allotments/me` | Student | 1 |
| GET | `/api/bills/me`, `/api/bills`, `/api/bills/:id` | Student/Admin | 1 |
| POST | `/api/bills/generate` | Manager/Admin | 2 |
| PATCH/POST | `/api/bills/:id/correct`, `/rollback` | Finance/Admin | 1 |
| POST/GET | `/api/payments`, `/api/payments/me` | Student | 2 |
| POST/GET | `/api/complaints` | Student/Admin | 1 |
| POST | `/api/complaints/:id/approve` | Warden/Manager/Finance | 1 |
| GET | `/api/reports/dashboard`, `/api/reports/:type` | Admin | 2 |
| GET | `/api/audit` | Admin | 1 |
| GET/PUT | `/api/config` | Admin | 1 |

Notices aur mess menu: Level 3 (mock JSON), backend ki zaroorat nahi.

---

## 10. UI / UX REQUIREMENTS

- **Responsive:** Desktop (≥1024px): collapsible sidebar + multi-column. Mobile (<768px): bottom nav + single column, tables card list ban jayein.
- **PWA:** `vite-plugin-pwa` se installable.
- **Dark mode** aur **English/Urdu toggle** (Urdu mein RTL support).
- **Loading:** shimmer skeletons. **Errors:** toast + friendly message.
- **Animations:** Page transitions (`AnimatePresence`), staggered cards, count-up KPIs, room map colour transition, complaint timeline progress, sidebar collapse, Lottie success checkmark, hover effects.
- **Design tokens:** ek primary colour (indigo/teal), rounded cards, soft shadows, consistent spacing.
- **PatternBadge component:** har pattern-wali screen par `Pattern: <Name> (<Category>)`, click par Pattern Lab ka relevant demo khulta hai.

---

## 11. BUILD ORDER (AI tool ke liye step-by-step)

1. **Setup:** Vite + React + TS + Tailwind, Express + TS, Atlas connect, folder structure.
2. **UI foundation:** layouts (Sidebar/BottomNav/Topbar), theme, PatternBadge, router with all 36 routes (placeholder pages), mock data.
3. **Auth + Proxy:** register/login/JWT, ProtectedRoute, role guards.
4. **Hostel module:** Composite tree, State, Abstract Factory, Iterator, Visitor, Command + Facade, allotment transaction. Screens A2–A6, S2, S3.
5. **Billing module:** Strategy, Builder, Factory Method, Decorator, Template Method, Memento, Prototype. Screens A9–A11, S4, S5.
6. **Payments:** Adapter (fake gateways), Bridge (receipt). Screens S6–S8.
7. **Complaints:** Chain of Responsibility. Screens S9, S10, A12, A13.
8. **Core:** Singleton (HostelConfig), Observer (EventBus + Socket.io + AuditObserver). Screens A17, A18, S12.
9. **Reports:** Visitor. Screens A1, A14.
10. **Mock screens:** mess, notices (S11, A15, A16).
11. **Pattern Lab:** L1, L2 with all 19 demos.
12. **Polish:** animations, Urdu toggle, dark mode, PWA, tests, deploy.

---

## 12. TESTING (patterns ka saboot)

- **State:** ghalat transition (`Vacant → Occupied`) par error throw.
- **Strategy:** PerMeal vs Flat ka alag amount.
- **Chain:** cost ke hisaab se kis handler par ruka.
- **Memento:** correction ke baad rollback se purani value wapas.
- **Command:** allot → undo → bed phir Vacant.
- **Singleton:** `HostelConfig.getInstance() === HostelConfig.getInstance()`.
- **Observer:** ek event par 3 subscribers call hon.
- Tools: Jest + Supertest (backend), Vitest + React Testing Library (frontend).

---

## 13. DEMO / VIVA FLOW (5 minute)

1. Landing → Login as Student → bill dekhna → fake payment → receipt (Adapter, Bridge).
2. Login as Warden → room map → ghalat state change par error (State) → allotment → Undo (Command).
3. Manager → Generate Bills, strategy badalna, 5 steps animation (Template Method, Strategy).
4. Finance → bill correction → revision history → rollback (Memento).
5. Complaint → Warden → Manager → Finance (Chain).
6. Pattern Lab → 19 patterns ka summary, category-wise.

**Viva ke liye ready jawab:** State vs Strategy, Abstract Factory vs Factory Method, Decorator vs Proxy, Adapter vs Bridge.

---

## 14. DONE KI SHARTEIN (Acceptance Criteria)

- [ ] Saari 36 screens routable hain aur navigation map ke mutabiq connected hain.
- [ ] Mobile aur desktop dono par theek dikhti hain.
- [ ] 19 must-have patterns ki alag classes hain, comments ke saath.
- [ ] Har pattern Pattern Lab mein live demo ke saath maujood hai.
- [ ] Real backend (Level 1) wale flows DB mein data save karte hain.
- [ ] Teeno categories (Creational, Structural, Behavioral) clearly dikhti hain.
- [ ] README mein setup steps, demo credentials aur pattern-to-class table hai.
- [ ] Tests ne kam az kam State, Strategy, Chain, Memento, Command cover kiye hain.

**Demo credentials (seed data):**
`student@demo.com`, `warden@demo.com`, `manager@demo.com`, `finance@demo.com`, `admin@demo.com` (password: `Demo@1234`).
