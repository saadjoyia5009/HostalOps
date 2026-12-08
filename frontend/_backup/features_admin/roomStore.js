// Centralized Reactive Room Store (Proxy to Services Layer)
import { roomService, getRoomImage, calculateStats } from "../../services/roomService";
import { useRooms } from "../../store";

export { getRoomImage, calculateStats };

export const roomStore = {
  getRooms() {
    return roomService.getRooms();
  },
  getFloors() {
    return roomService.getFloors();
  },
  getStats() {
    return roomService.getStats();
  },
  getRoomById(id) {
    return roomService.getRoomById(id);
  },
  addRoom(data) {
    return roomService.addRoom(data);
  },
  updateRoom(id, updates) {
    return roomService.updateRoom(id, updates);
  },
  deleteRoom(id) {
    return roomService.deleteRoom(id);
  },
  transitionRoomState(id, action) {
    return roomService.transitionRoomState(id, action);
  },
  addFloor(name) {
    return roomService.addFloor(name);
  },
  renameFloor(oldN, newN) {
    return roomService.renameFloor(oldN, newN);
  },
  deleteFloor(name) {
    return roomService.deleteFloor(name);
  },
  subscribe(listener) {
    return roomService.subscribe ? roomService.subscribe(listener) : () => {};
  },
};

export function useRoomStore() {
  const { rooms, floors, stats, actions } = useRooms();
  return {
    rooms,
    floors,
    stats,
    getRoomById: actions.getRoomById,
    addRoom: actions.addRoom,
    updateRoom: actions.updateRoom,
    deleteRoom: actions.deleteRoom,
    transitionRoomState: actions.transitionRoomState,
    addFloor: actions.addFloor,
    renameFloor: actions.renameFloor,
    deleteFloor: actions.deleteFloor,
  };
}
