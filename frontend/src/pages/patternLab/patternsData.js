// Comprehensive Design Patterns Catalog for HostelOps
// 12 Design Patterns across Creational, Structural, and Behavioral categories used in HostelOps

const PROJECT_PATTERN_IDS = new Set([
  // Creational (4)
  "abstract-factory",
  "factory-method",
  "builder",
  "prototype",
  // Structural (4)
  "composite",
  "facade",
  "decorator",
  "proxy",
  // Behavioral (4)
  "state",
  "strategy",
  "observer",
  "memento",
]);

const ALL_PATTERNS = [
  // ==================== CREATIONAL PATTERNS ====================
  {
    id: "abstract-factory",
    name: "Abstract Factory",
    category: "Creational",
    intent:
      "Provide an interface for creating families of related or dependent objects without specifying their concrete classes.",
    problem:
      "Hostel rooms come in Single, Double, and Triple configurations, each requiring distinct bed specifications, furniture sets, and tiered rent formulas.\nHardcoding these variations across screens leads to fragmented instantiation and inconsistent room defaults.",
    solution:
      "RoomAbstractFactory declares interfaces for creating Bed, RentPlan, and Facility specifications.\nConcrete factories (SingleRoomFactory, DoubleRoomFactory, TripleRoomFactory) encapsulate full room family initialization.",
    pros: [
      "Ensures compatibility between room type, bed count, and pricing rules",
      "Isolates concrete product creation from presentation UI components",
      "Facilitates introducing new room classes without modifying client code",
    ],
    cons: [
      "Requires introducing multiple factory subclasses and abstract product interfaces",
      "Adding new room attributes requires modifying the base abstract factory interface",
    ],
    classes: [
      "RoomAbstractFactory",
      "SingleRoomFactory",
      "DoubleRoomFactory",
      "TripleRoomFactory",
      "BedSpec",
      "RentPlan",
    ],
    usedIn: [
      { label: "Admin Rooms (A4)", path: "/admin/rooms" },
      { label: "Admin Allotment (A6)", path: "/admin/allotment" },
      { label: "Student My Room (S2)", path: "/student/my-room" },
    ],
    similarTo: {
      pattern: "Factory Method",
      difference:
        "Abstract Factory produces entire families of related objects, whereas Factory Method focuses on creating a single product through inheritance.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      client: "RoomManager",
      factory: "RoomAbstractFactory",
      concreteFactories: ["SingleRoomFactory", "DoubleRoomFactory", "TripleRoomFactory"],
      products: ["BedSpec", "RentPlan", "Facilities"],
    },
  },

  {
    id: "factory-method",
    name: "Factory Method",
    category: "Creational",
    intent:
      "Define an interface for creating an object, but let subclasses decide which class to instantiate.",
    problem:
      "Hostel fee bill generation requires distinct invoice structures for Regular Monthly cycles, Security Deposits, and Damage Fines.\nInstantiating bill records using sprawling conditionals tightly couples the billing engine to concrete invoice types.",
    solution:
      "BillFactory defines createBill(type, data), delegating concrete creation to MonthlyBillFactory, DepositBillFactory, and PenaltyBillFactory.\nClient wizards call the creator interface without binding to invoice schema implementations.",
    pros: [
      "Eliminates tight coupling between invoice generation logic and concrete bill products",
      "Encapsulates invoice initialization defaults into cohesive creator methods",
      "Adheres cleanly to Open/Closed principle when adding semester fee types",
    ],
    cons: [
      "Requires subclassing or factory dispatchers for every minor invoice variation",
      "Slightly increases code structure overhead for simple fixed fee models",
    ],
    classes: [
      "BillCreator",
      "MonthlyBillCreator",
      "DepositBillCreator",
      "PenaltyBillCreator",
      "HostelBill",
    ],
    usedIn: [
      { label: "Generate Bills Wizard (A10)", path: "/admin/billing/generate" },
      { label: "Admin Billing Dashboard (A9)", path: "/admin/billing" },
      { label: "Student Bills (S4)", path: "/student/bills" },
    ],
    similarTo: {
      pattern: "Template Method",
      difference:
        "Factory Method is creational and varies object instantiation; Template Method is behavioral and defines invariant algorithm structure.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      client: "BillingService",
      factory: "BillCreator",
      concreteFactories: ["MonthlyBillCreator", "DepositBillCreator", "PenaltyBillCreator"],
      products: ["MonthlyBill", "DepositBill", "PenaltyBill"],
    },
  },

  {
    id: "builder",
    name: "Builder",
    category: "Creational",
    intent:
      "Separate the construction of a complex object from its representation so that the same construction process can create different representations.",
    problem:
      "Constructing a student billing invoice requires multi-step composition: base room rent, dining plan, internet tier, laundry add-ons, and late penalties.\nUsing telescoping constructors or flat payloads causes errors when optional charges are omitted or miscalculated.",
    solution:
      "BillBuilder constructs invoice items incrementally with fluent methods (.setPeriod(), .addRent(), .addMess(), .applyDiscount()).\nBillDirector defines standardized invoice configurations for Regular Semester and Short-stay packages.",
    pros: [
      "Enables step-by-step invoice generation matching the 5-step admin billing wizard",
      "Provides fine-grained control over complex itemized bill construction",
      "Separates construction logic from immutable generated invoice snapshots",
    ],
    cons: [
      "Requires creating dedicated builder classes alongside domain bill representations",
      "Increases memory footprint during active wizard assembly cycles",
    ],
    classes: ["BillBuilder", "InvoiceDirector", "ItemizedBill", "BillItem"],
    usedIn: [
      { label: "Generate Bills (A10)", path: "/admin/billing/generate" },
      { label: "Student Invoice Detail (S5)", path: "/student/bills" },
    ],
    similarTo: {
      pattern: "Abstract Factory",
      difference:
        "Builder specializes in constructing a single complex composite object step by step, whereas Abstract Factory produces families of distinct objects at once.",
    },
    solid: ["Single Responsibility Principle", "Interface Segregation Principle"],
    diagram: {
      client: "GenerateBillsWizard",
      director: "InvoiceDirector",
      builder: "BillBuilder",
      product: "ItemizedBill",
    },
  },

  {
    id: "prototype",
    name: "Prototype",
    category: "Creational",
    intent:
      "Specify the kinds of objects to create using a prototypical instance, and create new objects by copying this prototype.",
    problem:
      "Re-entering the 7-day 3-meal hostel dining schedule every month is tedious and error-prone for hostel administrators.\nCloning past month menus without proper deep copying risks unintentional side effects on historical menu records.",
    solution:
      "MenuPrototype defines a clone() method performing deep structured duplication of daily dishes, item details, and dietary flags.\nAdmin 'Copy last month menu' creates a cloned working copy that can be adjusted before publishing.",
    pros: [
      "Eliminates repetitive manual data entry for weekly recurring hostel dining menus",
      "Guarantees deep isolation between current and historical dining cycles",
      "Simplifies creating slight menu variants for exam weeks or holidays",
    ],
    cons: [
      "Cloning complex circular structures in JS requires robust deep-copy logic",
      "Subtle reference sharing can occur if nested arrays are copied shallowly",
    ],
    classes: ["MenuPrototype", "WeeklyMenu", "DailyMealPlan", "MealDetail"],
    usedIn: [
      { label: "Admin Mess Manager (A16)", path: "/admin/mess" },
      { label: "Student Mess Menu (S8)", path: "/student/mess" },
    ],
    similarTo: {
      pattern: "Memento",
      difference:
        "Prototype clones an object to spawn new active entities; Memento captures an object's internal snapshot solely for rollback and undo.",
    },
    solid: ["Open/Closed Principle"],
    diagram: {
      client: "MessManager",
      prototype: "MenuPrototype",
      concretePrototype: "WeeklyMenuClone",
      operation: "clone()",
    },
  },

  {
    id: "singleton",
    name: "Singleton",
    category: "Creational",
    intent: "Ensure a class only has one instance, and provide a global point of access to it.",
    problem:
      "Hostel fee rules (late fee %, grace days, due day, room rates) must remain consistent across billing calculations, student portals, and room managers.\nInstantiating independent settings instances leads to drift where different screens calculate late penalties inconsistently.",
    solution:
      "SettingsManager enforces a single shared configuration instance accessible globally via SettingsManager.getInstance().\nAll administrative updates sync to this instance, guaranteeing single-source-of-truth billing rules.",
    pros: [
      "Guarantees consistent late fee calculations and due dates across the entire application",
      "Provides controlled global access without polluting the global window scope",
      "Lazy-loads configuration state on initial retrieval from persistent storage",
    ],
    cons: [
      "Introduces global state which requires careful synchronization across mock stores",
      "Can complicate isolated unit testing if instance state is not reset between runs",
    ],
    classes: ["SettingsManager", "HostelConfigInstance", "StorageEventEmitter"],
    usedIn: [
      { label: "Admin Settings (A18)", path: "/admin/settings" },
      { label: "Generate Bills (A10)", path: "/admin/billing/generate" },
      { label: "Admin Bill Detail (A11)", path: "/admin/billing" },
    ],
    similarTo: {
      pattern: "Flyweight",
      difference:
        "Singleton guarantees a single global instance for system management; Flyweight creates shared immutable instances to optimize memory across thousands of fine-grained objects.",
    },
    solid: ["Single Responsibility Principle"],
    diagram: {
      client: "Billing & Settings Services",
      singleton: "SettingsManager",
      method: "getInstance(): HostelConfig",
      proof: "RefA === RefB (HC-7f3a9)",
    },
  },

  // ==================== STRUCTURAL PATTERNS ====================
  {
    id: "composite",
    name: "Composite",
    category: "Structural",
    intent:
      "Compose objects into tree structures to represent part-whole hierarchies. Composite lets clients treat individual objects and compositions of objects uniformly.",
    problem:
      "Hostel facilities are organized hierarchically: Hostel → Wings/Floors → Rooms → Beds.\nCalculating vacant bed counts, maintenance alerts, or total rent requires custom traversal code at each level of the hierarchy.",
    solution:
      "HostelComponent base class defines getVacantCount() and getDetails().\nHostelComposite (floors/wings) aggregates child components, while BedLeaf and RoomNode implement leaf-level metrics identically.",
    pros: [
      "Allows uniform tree traversal for computing total occupancy, vacant beds, and revenue",
      "Simplifies adding new floors or wings without changing client dashboard calculations",
      "Matches real-world hostel architectural tree structure naturally",
    ],
    cons: [
      "Can make design overly general when rooms require specialized constraints not shared by beds",
      "Type checking is sometimes required when distinguishing floor nodes from individual bed leaves",
    ],
    classes: ["HostelComponent", "HostelComposite", "FloorNode", "RoomNode", "BedLeaf"],
    usedIn: [
      { label: "Hostel Structure (A2)", path: "/admin/structure" },
      { label: "Room Map (A3)", path: "/admin/room-map" },
      { label: "Admin Dashboard (A1)", path: "/admin/dashboard" },
    ],
    similarTo: {
      pattern: "Decorator",
      difference:
        "Composite models structural part-whole tree hierarchies; Decorator dynamically adds responsibilities to single objects without altering structure.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      client: "StructureView",
      component: "HostelComponent",
      composite: "HostelComposite (Floors)",
      leaf: "RoomNode / BedLeaf",
    },
  },

  {
    id: "facade",
    name: "Facade",
    category: "Structural",
    intent:
      "Provide a unified interface to a set of interfaces in a subsystem. Facade defines a higher-level interface that makes the subsystem easier to use.",
    problem:
      "Allotting a room involves coordinating multiple independent subsystems: RoomService, AllotmentService, BillingService (deposit generation), and AuditService.\nCalling these subsystems directly in UI components creates massive glue code and high coupling.",
    solution:
      "AllotmentFacade coordinates room status transition, student bed assignment, initial security deposit bill creation, and audit logging.\nUI screens invoke a single clean method: AllotmentFacade.allotRoom(studentId, roomId).",
    pros: [
      "Shields UI components from multi-step coordination across room, billing, and audit subsystems",
      "Enforces atomic multi-system cross-effects (e.g. room becomes Occupied, deposit bill issued)",
      "Reduces dependencies between presentation layers and internal service stores",
    ],
    cons: [
      "A facade can risk becoming a 'god object' if overloaded with unrelated application actions",
      "Does not prevent sophisticated clients from bypassing the facade if direct access is allowed",
    ],
    classes: ["AllotmentFacade", "RoomService", "BillingService", "AuditService"],
    usedIn: [
      { label: "Room Allotment (A6)", path: "/admin/allotment" },
      { label: "Room Requests (A5)", path: "/admin/room-requests" },
      { label: "Student My Room (S2)", path: "/student/my-room" },
    ],
    similarTo: {
      pattern: "Adapter",
      difference:
        "Facade creates a new, simpler interface for an entire subsystem; Adapter converts an existing incompatible interface into one the client expects.",
    },
    solid: ["Single Responsibility Principle", "Loose Coupling"],
    diagram: {
      client: "AllotmentScreen",
      facade: "AllotmentFacade",
      subsystems: ["RoomService", "BillingService", "AuditService", "NotificationService"],
    },
  },

  {
    id: "decorator",
    name: "Decorator",
    category: "Structural",
    intent:
      "Attach additional responsibilities to an object dynamically. Decorators provide a flexible alternative to subclassing for extending functionality.",
    problem:
      "Hostel room rent starts with a base tier but residents dynamically add elective facilities: High-speed Wi-Fi, AC usage, and Attached Bath.\nCreating subclasses for every combination (e.g. DoubleRoomWithACAndWifi) causes combinatorial class explosion.",
    solution:
      "BaseRentPlan provides standard room rent. FeatureDecorator wraps the rent plan, chaining dynamic add-on charges (ACDecorator, WifiDecorator, LaundryDecorator).\nEach decorator wraps getCost() and getDescription() seamlessly.",
    pros: [
      "Allows dynamic runtime combination of hostel room amenities without class explosion",
      "Adheres cleanly to Single Responsibility by isolating facility surcharges into distinct decorators",
      "Enables students to customize boarding fee packages with transparent itemized totals",
    ],
    cons: [
      "Order of decorators can matter when calculating percentage-based utility taxes",
      "Decorated instances are harder to debug due to deep wrapper nesting layers",
    ],
    classes: [
      "RentPlanComponent",
      "BaseRentPlan",
      "FacilityDecorator",
      "ACDecorator",
      "WifiDecorator",
      "AttachedBathDecorator",
    ],
    usedIn: [
      { label: "Admin Rooms (A4)", path: "/admin/rooms" },
      { label: "Generate Bills (A10)", path: "/admin/billing/generate" },
      { label: "Student Bills (S4)", path: "/student/bills" },
    ],
    similarTo: {
      pattern: "Strategy",
      difference:
        "Decorator changes the outer skin of an object by wrapping dynamic features; Strategy changes the object's internal algorithm or execution behavior.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      component: "RentPlanComponent",
      concrete: "BaseRentPlan",
      decorator: "FacilityDecorator",
      concreteDecorators: ["ACDecorator", "WifiDecorator", "LaundryDecorator"],
    },
  },

  {
    id: "proxy",
    name: "Proxy",
    category: "Structural",
    intent: "Provide a surrogate or placeholder for another object to control access to it.",
    problem:
      "High-resolution room inspection photos and proof-of-payment bank deposit slips consume significant bandwidth and storage.\nRendering entire uncompressed image payloads instantly across grid tables causes layout stutter and lag.",
    solution:
      "SmartImageProxy intercepts image rendering, providing lazy intersection loading, SVG blur-up placeholders, and access control validation.\nHeavy assets are requested only when entering viewport bounds.",
    pros: [
      "Controls lazy fetching of expensive hostel photographic assets",
      "Protects student identity by verifying authentication proxy headers before payload delivery",
      "Improves perceived responsiveness on low-end mobile devices",
    ],
    cons: [
      "Introduces an intermediate wrapper layer between DOM image elements and raw URLs",
      "Image state transitions (loading, error, cached) require dedicated state management",
    ],
    classes: ["ImageProxy", "RealImage", "SmartImage", "AssetCacheProxy"],
    usedIn: [
      { label: "Complaint Detail (A13)", path: "/admin/complaints" },
      { label: "Student Complaints Tracker (S10)", path: "/student/complaints/track" },
      { label: "Mess Photos (A16)", path: "/admin/mess" },
    ],
    similarTo: {
      pattern: "Adapter",
      difference:
        "Proxy provides the identical interface to its subject to control or defer access; Adapter provides a different interface to resolve incompatibility.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      client: "SmartImage",
      proxy: "ImageProxy",
      realSubject: "RealRemoteImage",
      control: "LazyLoad & Cache",
    },
  },

  {
    id: "adapter",
    name: "Adapter",
    category: "Structural",
    intent:
      "Convert the interface of a class into another interface clients expect. Adapter lets classes work together that couldn't otherwise because of incompatible interfaces.",
    problem:
      "Students pay hostel fees via varied third-party channels: 1Link bank transfer, KuickPay, JazzCash, and cash challans.\nEach payment gateway emits disparate transaction payloads incompatible with the internal HostelOps payment ledger schema.",
    solution:
      "PaymentGatewayAdapter converts third-party transaction payloads into standard HostelPaymentTransaction objects.\nBillingService processes payments through an invariant IPaymentGateway interface.",
    pros: [
      "Decouples internal financial ledger from external banking API structures",
      "Permits onboarding new payment gateways (e.g. Easypaisa) without altering billing models",
      "Standardizes payment status, transaction codes, and timestamp formats",
    ],
    cons: [
      "Increases complexity by introducing translation layers for each banking vendor",
      "Edge-case gateway errors might lose semantic meaning when mapped into unified statuses",
    ],
    classes: [
      "IPaymentGateway",
      "OneLinkAdapter",
      "JazzCashAdapter",
      "ChallanAdapter",
      "HostelPayment",
    ],
    usedIn: [
      { label: "Student Pay Bill (S6)", path: "/student/bills" },
      { label: "Admin Billing (A9)", path: "/admin/billing" },
    ],
    similarTo: {
      pattern: "Facade",
      difference:
        "Adapter makes two existing incompatible interfaces work together; Facade introduces a brand-new simpler interface over multiple complex subsystems.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      client: "BillingService",
      target: "IPaymentGateway",
      adapter: "BankPaymentAdapter",
      adaptee: "OneLink / JazzCash API",
    },
  },

  {
    id: "bridge",
    name: "Bridge",
    category: "Structural",
    intent:
      "Decouple an abstraction from its implementation so that the two can vary independently.",
    problem:
      "Hostel notifications (Payment Reminders, Room Notices, Maintenance Alerts) must be delivered through multiple channels: In-App, Email, and SMS.\nHardcoding channel variants into notice classes causes an M x N combinatorial explosion of classes.",
    solution:
      "Notice abstraction defines the content and audience; NotificationSender bridge interface handles physical delivery (InAppSender, EmailSender, SmsSender).\nNotice types and transport channels can vary independently without cross-coupling.",
    pros: [
      "Decouples notification message logic from physical delivery mechanisms",
      "Allows adding new communication channels (e.g. WhatsApp) without modifying notice templates",
      "Enables runtime channel switching based on recipient student preference settings",
    ],
    cons: [
      "Requires establishing an initial bridge abstraction hierarchy with clear boundaries",
      "May feel excessive if the system only ever utilizes a single in-app notification pipeline",
    ],
    classes: [
      "NoticeAbstraction",
      "UrgentNotice",
      "RoutineNotice",
      "NotificationSender",
      "InAppSender",
      "EmailSender",
      "SmsSender",
    ],
    usedIn: [
      { label: "Notices Manager (A15)", path: "/admin/notices" },
      { label: "Student Notifications (S13)", path: "/student/notifications" },
    ],
    similarTo: {
      pattern: "Strategy",
      difference:
        "Bridge is a structural pattern separating an abstraction from its implementation hierarchy; Strategy is behavioral and swaps interchangeable algorithms inside one context.",
    },
    solid: ["Open/Closed Principle", "Single Responsibility Principle"],
    diagram: {
      abstraction: "NoticeAbstraction",
      refinedAbstraction: "UrgentNotice / BillNotice",
      implementor: "NotificationSender",
      concreteImplementor: "InAppSender / EmailSender / SmsSender",
    },
  },

  // ==================== BEHAVIORAL PATTERNS ====================
  {
    id: "state",
    name: "State",
    category: "Behavioral",
    intent:
      "Allow an object to alter its behavior when its internal state changes. The object will appear to change its class.",
    problem:
      "Hostel rooms transition through strict states: Vacant → Booked → Occupied → Maintenance.\nUsing sprawling if-else ladders across Room Map, Allotment, and Complaints risks illegal transitions (e.g. Occupied directly to Vacant without checkout).",
    solution:
      "RoomState base class encapsulates permissible transitions. Concrete state classes (VacantState, BookedState, OccupiedState, MaintenanceState) govern their own actions.\nAttempting an invalid transition throws an IllegalTransitionError.",
    pros: [
      "Eliminates monolithic state machine conditionals across room controllers",
      "Protects hostel room integrity by forbidding illegal state hops",
      "Enforces explicit state entry and exit side effects (e.g. restoring Maintenance to Vacant upon complaint resolution)",
    ],
    cons: [
      "Requires instantiating dedicated state classes for each room lifecycle phase",
      "Slightly overhead-heavy if a room only has two trivial binary states",
    ],
    classes: [
      "RoomContext",
      "RoomState",
      "VacantState",
      "BookedState",
      "OccupiedState",
      "MaintenanceState",
      "IllegalTransitionError",
    ],
    usedIn: [
      { label: "Room Map (A3)", path: "/admin/room-map" },
      { label: "Admin Allotment (A6)", path: "/admin/allotment" },
      { label: "Complaint Detail (A13)", path: "/admin/complaints" },
    ],
    similarTo: {
      pattern: "Strategy",
      difference:
        "State classes know about other states and trigger transitions based on context lifecycle; Strategy algorithms are independent and unaware of each other.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      context: "RoomContext",
      state: "RoomState",
      concreteStates: ["VacantState", "BookedState", "OccupiedState", "MaintenanceState"],
      transitions: "allot() / book() / checkout() / markRepair()",
    },
  },

  {
    id: "strategy",
    name: "Strategy",
    category: "Behavioral",
    intent:
      "Define a family of algorithms, encapsulate each one, and make them interchangeable. Strategy lets the algorithm vary independently from clients that use it.",
    problem:
      "Hostel dining fees vary based on student selections: Flat Monthly billing, Per-Meal billing based on biometric attendance, or Guest Voucher billing.\nEmbedding all billing formulas in one calculation loop causes code bloat and complicates policy adjustments.",
    solution:
      "DiningBillingStrategy interface defines calculateFee(resident, days, meals).\nConcrete strategies (FlatRateStrategy, PerMealRateStrategy, GuestMealStrategy) are selected dynamically in the 5-step billing wizard.",
    pros: [
      "Isolates dining cost calculation algorithms from invoice generation models",
      "Allows admins to switch billing strategies on the fly during wizard execution",
      "Facilitates easy unit testing of each rate calculation formula in isolation",
    ],
    cons: [
      "Clients must be aware of strategy differences to select the appropriate billing mode",
      "Increases the number of small strategy classes in the billing domain",
    ],
    classes: [
      "DiningBillingStrategy",
      "FlatRateStrategy",
      "PerMealRateStrategy",
      "GuestMealStrategy",
      "BillingEngine",
    ],
    usedIn: [
      { label: "Generate Bills (A10)", path: "/admin/billing/generate" },
      { label: "Admin Billing Dashboard (A9)", path: "/admin/billing" },
      { label: "Student Mess (S8)", path: "/student/mess" },
    ],
    similarTo: {
      pattern: "State",
      difference:
        "Strategy configures a client with an interchangeable algorithm selected upfront; State dynamically alters internal behavior as its lifecycle evolves.",
    },
    solid: ["Open/Closed Principle", "Single Responsibility Principle"],
    diagram: {
      context: "BillingEngine",
      strategy: "DiningBillingStrategy",
      concreteStrategies: ["FlatRateStrategy", "PerMealRateStrategy", "GuestMealStrategy"],
    },
  },

  {
    id: "chain-of-responsibility",
    name: "Chain of Responsibility",
    category: "Behavioral",
    intent:
      "Avoid coupling the sender of a request to its receiver by giving more than one object a chance to handle the request. Chain the receiving objects and pass the request along the chain until an object handles it.",
    problem:
      "Student complaints incur repair expenditures that require approval based on monetary thresholds.\nHardcoding role checks creates tight coupling and obscures whether an expense requires supervisor, management, or committee sign-off.",
    solution:
      "ComplaintApprovalHandler links approval levels in sequence: SupervisorHandler (cost ≤ Rs. 5,000), ManagementHandler (cost ≤ Rs. 25,000), CommitteeHandler (cost > Rs. 25,000).\nComplaints automatically advance along the chain until reaching authorized clearance.",
    pros: [
      "Decouples complaint submission from statutory administrative authorization tiers",
      "Controls approval routing dynamically based on estimated repair expenditure",
      "Enforces required documentation (e.g. written quote & reference number at Committee level)",
    ],
    cons: [
      "A request can fall off the end of the chain unhandled if no default handler catches it",
      "Tracking chain traversal can become harder to debug if handler linkages are dynamic",
    ],
    classes: [
      "ComplaintApprovalHandler",
      "SupervisorHandler",
      "ManagementHandler",
      "CommitteeHandler",
      "ComplaintRequest",
    ],
    usedIn: [
      { label: "Complaints Board (A12)", path: "/admin/complaints" },
      { label: "Complaint Detail (A13)", path: "/admin/complaints" },
      { label: "Student Complaints Tracker (S10)", path: "/student/complaints/track" },
    ],
    similarTo: {
      pattern: "Command",
      difference:
        "Chain of Responsibility passes a request along a sequence of potential handlers until handled; Command encapsulates a request as a standalone object to execute or queue.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      client: "ComplaintService",
      handler: "ComplaintApprovalHandler",
      chain: "Supervisor (≤5k) → Management (≤25k) → Committee (>25k)",
    },
  },

  {
    id: "observer",
    name: "Observer",
    category: "Behavioral",
    intent:
      "Define a one-to-many dependency between objects so that when one object changes state, all its dependents are notified and updated automatically.",
    problem:
      "When an admin publishes a notice, updates room status, or resolves a complaint, multiple parts of the app must react immediately: in-app notifications, dashboard counters, and persistent audit logs.\nDirectly coupling event creators to every listening screen creates an unmaintainable web of dependencies.",
    solution:
      "StorageEventEmitter acts as the Subject. UI hooks (useRooms, useNotices, useAudit) register as Observers.\nPublishing an update triggers a 3-subscriber fanout (Notification, Socket, Audit) and dispatches live events to all active views.",
    pros: [
      "Establishes clean broadcast decoupling between state mutations and UI consumers",
      "Powers real-time reactive updates between admin actions and student portal screens",
      "Allows adding new reactive listeners (e.g. audit logger) without modifying business logic",
    ],
    cons: [
      "Subscribers must remember to unsubscribe on unmount to prevent memory leaks",
      "Notifications are broadcast in arbitrary order which might cause brief render flicker",
    ],
    classes: [
      "StorageEventEmitter",
      "NotificationSubscriber",
      "AuditLogSubscriber",
      "SocketPushSubscriber",
    ],
    usedIn: [
      { label: "Notices Manager (A15)", path: "/admin/notices" },
      { label: "Room Requests (A5)", path: "/admin/room-requests" },
      { label: "Student Notifications (S13)", path: "/student/notifications" },
      { label: "Audit Log (A17)", path: "/admin/audit-log" },
    ],
    similarTo: {
      pattern: "Publish/Subscribe",
      difference:
        "Observer subjects directly know and maintain lists of observer subscribers; Pub/Sub introduces an independent message broker between publishers and subscribers.",
    },
    solid: ["Open/Closed Principle", "Loose Coupling"],
    diagram: {
      subject: "StorageEventEmitter",
      observers: ["useRoomsHook", "NotificationFeed", "AuditLogService", "StudentPortalWatcher"],
      event: "emit(event, payload)",
    },
  },

  {
    id: "command",
    name: "Command",
    category: "Behavioral",
    intent:
      "Encapsulate a request as an object, thereby letting you parameterize clients with different requests, queue or log requests, and support undoable operations.",
    problem:
      "Room allotment and bed swaps are high-stakes operations. If an administrator accidentally allocates the wrong bed or transfers a student, reversing the change manually corrupts room metrics.\nDirectly modifying room tables lacks undo/redo audit capability.",
    solution:
      "AllotRoomCommand and TransferBedCommand encapsulate target student, room, bed, and previous state into executable command objects.\nCommandInvoker maintains execution history stacks, supporting reversible execute() and undo() operations.",
    pros: [
      "Provides reliable multi-level Undo and Redo for critical room allocation actions",
      "Decouples UI invocation triggers from business logic execution",
      "Serializes allotment actions into animated 5-step transaction execution logs",
    ],
    cons: [
      "Requires instantiating command wrapper objects for every state mutation",
      "Deep state rollback requires careful snapshot preservation of previous room states",
    ],
    classes: [
      "Command",
      "AllotRoomCommand",
      "TransferBedCommand",
      "CancelAllotmentCommand",
      "CommandInvoker",
      "CommandHistory",
    ],
    usedIn: [
      { label: "Room Allotment (A6)", path: "/admin/allotment" },
      { label: "Hostel Structure (A2)", path: "/admin/structure" },
    ],
    similarTo: {
      pattern: "Memento",
      difference:
        "Command encapsulates an executable operation with execute() and undo() methods; Memento stores the internal state snapshot of an object without executable logic.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      invoker: "CommandInvoker",
      command: "Command",
      concreteCommands: ["AllotRoomCommand", "TransferBedCommand", "CancelAllotmentCommand"],
      receiver: "RoomService / Storage",
    },
  },

  {
    id: "memento",
    name: "Memento",
    category: "Behavioral",
    intent:
      "Without violating encapsulation, capture and externalize an object's internal state so that the object can be restored to this state later.",
    problem:
      "During student bill corrections (discounts, penalty waivers, retroactive adjustments), administrators need a complete version history.\nDirectly mutating bill records destroys previous versions, making audit rollback impossible if a correction is disputed.",
    solution:
      "BillMemento captures immutable snapshots of bill totals, line items, and applied discounts at each revision.\nBillCaretaker preserves revision history, allowing one-click rollback to any historical invoice state.",
    pros: [
      "Enables clean rollback of disputed invoice corrections without breaking encapsulation",
      "Maintains transparent revision audit logs showing who modified the bill and why",
      "Provides side-by-side version comparison and diff calculation in bill details",
    ],
    cons: [
      "Consumes additional storage when saving complete invoice snapshots for numerous revisions",
      "Caretaker must manage lifecycle and memory cleanup of ancient historical mementos",
    ],
    classes: ["BillOriginator", "BillMemento", "BillCaretaker", "InvoiceRevision"],
    usedIn: [
      { label: "Admin Bill Detail (A11)", path: "/admin/billing" },
      { label: "Student Invoice Detail (S5)", path: "/student/bills" },
    ],
    similarTo: {
      pattern: "Command",
      difference:
        "Memento solely captures and holds state snapshots; Command actively executes and reverses business operations.",
    },
    solid: ["Single Responsibility Principle"],
    diagram: {
      originator: "BillOriginator",
      memento: "BillMemento (Snapshot)",
      caretaker: "BillCaretaker (RevisionStack)",
      action: "saveToMemento() / restore()",
    },
  },

  {
    id: "template-method",
    name: "Template Method",
    category: "Behavioral",
    intent:
      "Define the skeleton of an algorithm in an operation, deferring some steps to subclasses. Template Method lets subclasses redefine certain steps of an algorithm without changing the algorithm's structure.",
    problem:
      "Onboarding a student requires a mandatory sequence: Validate Profile → Check Eligibility → Verify Guarantor → Allocate Registration Code → Issue Welcome Notification.\nDifferent student quotas (Regular Boarder, Sports Scholar, International Resident) vary specific verification rules, but the onboarding workflow skeleton must remain invariant.",
    solution:
      "StudentOnboardingWorkflow defines the invariant template method onboardStudent().\nSubclasses (RegularOnboarding, ScholarshipOnboarding, InternationalOnboarding) override specific hook steps while preserving the overall onboarding sequence.",
    pros: [
      "Guarantees standard execution order for critical multi-step registration pipelines",
      "Eliminates duplicate boilerplate by sharing invariant workflow steps in the base class",
      "Allows specialized student categories to customize verification rules cleanly",
    ],
    cons: [
      "Inheritance structure can become rigid if fundamental workflow sequence changes",
      "Subclasses must adhere strictly to base class hook expectations to prevent workflow halts",
    ],
    classes: [
      "StudentOnboardingWorkflow",
      "RegularOnboarding",
      "ScholarshipOnboarding",
      "InternationalOnboarding",
    ],
    usedIn: [
      { label: "Students List (A7)", path: "/admin/students" },
      { label: "Student Profile (S12)", path: "/student/profile" },
    ],
    similarTo: {
      pattern: "Strategy",
      difference:
        "Template Method alters portions of an algorithm via class inheritance; Strategy alters the entire algorithm via object composition.",
    },
    solid: ["Open/Closed Principle", "Template/Hook Principle"],
    diagram: {
      abstractClass: "StudentOnboardingWorkflow",
      templateMethod: "onboardStudent() [final]",
      subclasses: ["RegularOnboarding", "ScholarshipOnboarding", "InternationalOnboarding"],
    },
  },

  {
    id: "iterator",
    name: "Iterator",
    category: "Behavioral",
    intent:
      "Provide a way to access the elements of an aggregate object sequentially without exposing its underlying representation.",
    problem:
      "Admin allotment needs to cycle through available vacant beds across multiple floors without exposing underlying nested room arrays.\nWriting manual loop counters directly in UI components creates fragile traversal code that breaks when floors are filtered.",
    solution:
      "VacantBedIterator encapsulates traversal across the hostel room collection.\nIt exposes clean next(), hasNext(), current(), and reset() methods, powering the 'Next vacant bed' UI button effortlessly.",
    pros: [
      "Simplifies client UI traversal across complex nested hostel room hierarchies",
      "Enables multiple independent iterators traversing the room collection simultaneously",
      "Adheres to Single Responsibility by decoupling traversal algorithms from room storage",
    ],
    cons: [
      "Applying an iterator is unnecessary overhead if only iterating a simple flat list",
      "Modifying the underlying room list during active iteration requires synchronization",
    ],
    classes: ["Iterator", "VacantBedIterator", "RoomAggregate", "HostelCollection"],
    usedIn: [
      { label: "Room Allotment (A6)", path: "/admin/allotment" },
      { label: "Room Map (A3)", path: "/admin/room-map" },
    ],
    similarTo: {
      pattern: "Composite",
      difference:
        "Iterator provides sequential traversal over collections; Composite organizes objects into hierarchical part-whole tree structures.",
    },
    solid: ["Single Responsibility Principle"],
    diagram: {
      aggregate: "HostelRoomCollection",
      iterator: "VacantBedIterator",
      methods: "hasNext(): boolean, next(): Bed",
    },
  },

  {
    id: "visitor",
    name: "Visitor",
    category: "Behavioral",
    intent:
      "Represent an operation to be performed on the elements of an object structure. Visitor lets you define a new operation without changing the classes of the elements on which it operates.",
    problem:
      "Generating reports across hostel rooms and bills requires calculating disparate metrics: Occupancy breakdown by floor, Overdue defaulter penalties, and Revenue ledger summaries.\nPumping calculation methods directly into Room and Bill entity classes pollutes the domain models.",
    solution:
      "ReportVisitor interface declares visitRoom(room) and visitBill(bill).\nConcrete visitors (OccupancyReportVisitor, DefaulterReportVisitor, RevenueVisitor) traverse room and bill collections to compute distinct analytical reports cleanly.",
    pros: [
      "Gathers related analytical calculations into dedicated visitor classes",
      "Permits adding new analytical reports (e.g. UtilityConsumptionVisitor) without changing Room or Bill classes",
      "Maintains clean, uncluttered domain entities focused solely on business state",
    ],
    cons: [
      "Adding a new element type (e.g. DiningVoucher) requires updating every visitor interface",
      "Visitors often require deep access to internal element properties, risking encapsulation leak",
    ],
    classes: [
      "ReportVisitor",
      "OccupancyReportVisitor",
      "DefaulterReportVisitor",
      "RevenueVisitor",
      "HostelReportRunner",
    ],
    usedIn: [
      { label: "Hostel Reports (A14)", path: "/admin/reports" },
      { label: "Admin Dashboard (A1)", path: "/admin/dashboard" },
    ],
    similarTo: {
      pattern: "Iterator",
      difference:
        "Iterator sequentially visits elements to access data; Visitor visits elements to execute specialized external operations on them.",
    },
    solid: ["Single Responsibility Principle", "Open/Closed Principle"],
    diagram: {
      visitor: "ReportVisitor",
      concreteVisitors: ["OccupancyReportVisitor", "DefaulterReportVisitor", "RevenueVisitor"],
      elements: ["RoomElement", "BillElement"],
    },
  },
];

export const PATTERNS = ALL_PATTERNS.filter((p) => PROJECT_PATTERN_IDS.has(p.id));
