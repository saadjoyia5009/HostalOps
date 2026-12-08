import singleRoomImg from "../assets/Signle Bed Room Landscape.jpeg";
import doubleRoomImg from "../assets/Double Bed Room landscape.jpeg";
import tripleRoomImg from "../assets/Triple Bed Room LandScape.jpeg";

export const ROOM_IMAGES = {
  Single: singleRoomImg,
  Double: doubleRoomImg,
  Triple: tripleRoomImg,
};

export function getRoomImage(roomType) {
  const normalized = String(roomType || "").trim().toLowerCase();
  if (normalized === "single") return singleRoomImg;
  if (normalized === "triple") return tripleRoomImg;
  return doubleRoomImg;
}
