const STORAGE_KEY = "hostelops_storage_v1";
const STORAGE_VERSION_KEY = "hostelops_storage_version";
const STORAGE_VERSION = "real-api-v1";
const listeners = new Set();

export const storageEmitter = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  emit(event, data) {
    listeners.forEach((listener) => listener(event, data));
  },
};

export function getInitialSeed() {
  return {
    bills: [], billItems: [], payments: [], floors: [], rooms: [], students: [], notices: [],
    notifications: [], roomRequests: [], auditLogs: [], room: null, allotment: null,
    mess: { days: {}, rates: {} }, settings: {},
  };
}

export function loadStore() {
  try {
    if (localStorage.getItem(STORAGE_VERSION_KEY) !== STORAGE_VERSION) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
      return getInitialSeed();
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...getInitialSeed(), ...JSON.parse(saved) } : getInitialSeed();
  } catch {
    return getInitialSeed();
  }
}

export function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  storageEmitter.emit("changed", store);
}

export function resetStore() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
  const empty = getInitialSeed();
  storageEmitter.emit("reset", empty);
  return empty;
}
