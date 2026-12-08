import apiClient from "../lib/apiClient";

const unwrap = (response) => response.data?.data ?? response.data;

const toRoom = (room) => ({
  id: room._id,
  no: room.roomNo,
  floor: room.floorName,
  floorId: room.floorId,
  type: room.type,
  rent: room.rent,
  beds: room.capacity,
  occupied: room.occupiedBeds || 0,
  status: room.status,
  facilities: room.facilities || [],
  bedSlots: room.beds || [],
});

const toRequest = (request) => ({
  id: request._id,
  studentId: request.studentId,
  studentName: request.studentName,
  roomType: request.roomTypePref,
  floorPreference: request.floorPref,
  billingCategory: request.billingCategory || "Room Only",
  messPlanId: request.messPlanId?._id || request.messPlanId || null,
  messPlan: request.messPlanId?.name || request.messPlanName || null,
  messMonthlyFee: request.messPlanId?.monthlyFee || request.messMonthlyFee || null,
  remarks: request.remarks,
  status: request.status,
  date: request.createdAt,
});

export function calculateStats(rooms = []) {
  const byStatus = (status) => rooms.filter((room) => room.status === status).length;
  const occupied = byStatus("Occupied");
  const booked = byStatus("Booked");
  return {
    total: rooms.length,
    vacant: byStatus("Vacant"),
    booked,
    occupied,
    maintenance: byStatus("Maintenance"),
    occupancyRate: rooms.length ? Math.round(((occupied + booked) / rooms.length) * 100) : 0,
    totalRevenue: rooms
      .filter((room) => room.status === "Occupied" || room.status === "Booked")
      .reduce((sum, room) => sum + Number(room.rent || 0), 0),
  };
}

let inFlightRooms = null;
let inFlightFloors = null;

const clearCache = () => {
  inFlightRooms = null;
  inFlightFloors = null;
};

async function floorForName(name) {
  const floors = await roomService.getFloorConfigurations();
  const floor = floors.find((item) => item.name === name);
  if (!floor) throw new Error("Select a valid floor before saving this room.");
  return floor;
}

export const roomService = {
  async getRooms(force = false) {
    if (force || !inFlightRooms) {
      inFlightRooms = apiClient
        .get("/hostel/rooms")
        .then((res) => unwrap(res).map(toRoom))
        .finally(() => {
          setTimeout(() => {
            inFlightRooms = null;
          }, 300);
        });
    }
    return inFlightRooms;
  },
  async getFloors() {
    const configs = await this.getFloorConfigurations();
    return configs.map((floor) => floor.name);
  },
  async getFloorConfigurations(force = false) {
    if (force || !inFlightFloors) {
      inFlightFloors = apiClient
        .get("/hostel/floors")
        .then((res) => unwrap(res))
        .finally(() => {
          setTimeout(() => {
            inFlightFloors = null;
          }, 300);
        });
    }
    return inFlightFloors;
  },
  async getFloorRentRates() {
    return unwrap(await apiClient.get("/hostel/rent-rates"));
  },
  async getStats() {
    const rooms = await this.getRooms();
    return calculateStats(rooms);
  },
  async getRoomById(id) {
    const rooms = await this.getRooms();
    return rooms.find((room) => room.id === id) || null;
  },
  async addRoom(data) {
    clearCache();
    const floor = await floorForName(data.floor);
    const capacity = Number(data.beds);
    if (!data.no?.trim() || !capacity || Number(data.rent) <= 0) {
      throw new Error("Room number, rent, and bed capacity are required.");
    }
    const beds = Array.from({ length: capacity }, (_, index) => ({
      bedNo: `Bed ${String(index + 1).padStart(2, "0")}`,
      isVacant: true,
    }));
    return toRoom(
      unwrap(
        await apiClient.post("/hostel/rooms", {
          roomNo: data.no.trim(),
          floorId: floor._id,
          floorName: floor.name,
          type: data.type || "Single",
          rent: Number(data.rent),
          capacity,
          status: data.status || "Vacant",
          facilities: data.facilities || [],
          beds,
        }),
      ),
    );
  },
  async updateRoom(id, data) {
    clearCache();
    const floor = await floorForName(data.floor);
    return toRoom(
      unwrap(
        await apiClient.patch(`/hostel/rooms/${id}`, {
          roomNo: data.no,
          floorId: floor._id,
          floorName: floor.name,
          type: data.type,
          rent: Number(data.rent),
          capacity: Number(data.beds),
          facilities: data.facilities || [],
        }),
      ),
    );
  },
  async deleteRoom(id) {
    clearCache();
    return toRoom(unwrap(await apiClient.delete(`/hostel/rooms/${id}`)));
  },
  async transitionRoomState(id, action) {
    clearCache();
    const states = { book: "Booked", occupy: "Occupied", maintenance: "Maintenance", vacate: "Vacant" };
    const status = states[action];
    if (!status) throw new Error("Unsupported room state transition.");
    const updated = unwrap(await apiClient.patch(`/hostel/rooms/${id}`, { status }));
    return { success: true, newStatus: updated.status, message: `Room is now ${updated.status}.` };
  },
  async addFloor({ name, floorNumber, wing, roomCapacity }) {
    clearCache();
    return unwrap(
      await apiClient.post("/hostel/floors", {
        name: name.trim(),
        floorNumber: Number(floorNumber),
        wing: wing || "Disbuddies Hostel North",
        roomCapacity: Number(roomCapacity),
      }),
    );
  },
  async updateFloor(id, updates) {
    clearCache();
    return unwrap(await apiClient.patch(`/hostel/floors/${id}`, updates));
  },
  async renameFloor(oldName, newName) {
    clearCache();
    const floor = await floorForName(oldName);
    return this.updateFloor(floor._id, { name: newName });
  },
  async deleteFloor(id) {
    clearCache();
    return unwrap(await apiClient.delete(`/hostel/floors/${id}`));
  },
  async getMyRoom() {
    const room = unwrap(await apiClient.get("/hostel/my-room"));
    return room ? { ...room, bed: room.bedNo } : null;
  },
  async getRoomRequests() {
    return unwrap(await apiClient.get("/hostel/room-requests")).map(toRequest);
  },
  async createRoomRequest({ roomType, floorPreference, remarks, billingCategory, messPlanId }) {
    return toRequest(
      unwrap(
        await apiClient.post("/hostel/room-requests", {
          roomTypePref: roomType,
          floorPref: floorPreference || "Ground Floor",
          remarks: remarks || "",
          billingCategory: billingCategory || "Room Only",
          ...(billingCategory === "Room + Mess" ? { messPlanId } : {}),
        }),
      ),
    );
  },
  async updateRoomRequestStatus(id, status) {
    return toRequest(unwrap(await apiClient.patch(`/hostel/room-requests/${id}`, { status })));
  },
  async getAvailableRooms(roomType, floorName) {
    const params = {};
    if (roomType) params.roomType = roomType;
    if (floorName) params.floorName = floorName;
    return unwrap(await apiClient.get("/hostel/rooms/available", { params })).map(toRoom);
  },
  async getRoomOffers() {
    return unwrap(await apiClient.get("/hostel/room-offers"));
  },
  async createRoomOffer(payload) {
    clearCache();
    return unwrap(await apiClient.post("/hostel/room-offers", payload));
  },
  async acceptRoomOffer(offerId) {
    clearCache();
    return unwrap(await apiClient.post(`/hostel/room-offers/${offerId}/accept`));
  },
  async rejectRoomOffer(offerId) {
    clearCache();
    return unwrap(await apiClient.post(`/hostel/room-offers/${offerId}/reject`));
  },
};
