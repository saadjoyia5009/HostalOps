export const MEAL_IMAGE_MAP = {
  alooParatha: "/images/meals/aloo-paratha-chai.jpg",
  omeletteParatha: "/images/meals/omelette-paratha.jpg",
  chickenBiryani: "/images/meals/chicken-biryani.jpg",
  chickenKarahi: "/images/meals/chicken-karahi.jpg",
  chickenCurryRoti: "/images/meals/chicken-curry-roti.jpg",
  daalRoti: "/images/meals/daal-roti.jpg",
  sabziPalak: "/images/meals/sabzi-palak.jpg",
};

export function resolveMealPhoto(dish = "", mealType = "lunch") {
  const text = String(dish || "").toLowerCase();
  const type = String(mealType || "lunch").toLowerCase();

  if (
    text.includes("biryani") ||
    text.includes("pulao") ||
    text.includes("fried rice") ||
    text.includes("chow mein") ||
    text.includes("manchurian")
  ) {
    return MEAL_IMAGE_MAP.chickenBiryani;
  }
  if (
    text.includes("karahi") ||
    text.includes("handi") ||
    text.includes("tikka") ||
    text.includes("malai boti") ||
    text.includes("bbq")
  ) {
    return MEAL_IMAGE_MAP.chickenKarahi;
  }
  if (
    text.includes("curry") ||
    text.includes("shorba") ||
    text.includes("jalfrezi") ||
    text.includes("keema") ||
    text.includes("gosht") ||
    text.includes("kofta") ||
    text.includes("fish") ||
    text.includes("shami")
  ) {
    return MEAL_IMAGE_MAP.chickenCurryRoti;
  }
  if (text.includes("daal") || text.includes("dal") || (type !== "breakfast" && text.includes("chana"))) {
    return MEAL_IMAGE_MAP.daalRoti;
  }
  if (text.includes("palak") || text.includes("sabzi") || text.includes("vegetable")) {
    return MEAL_IMAGE_MAP.sabziPalak;
  }
  if (
    text.includes("omelette") ||
    text.includes("egg") ||
    text.includes("french toast") ||
    text.includes("waffle") ||
    text.includes("pancake")
  ) {
    return MEAL_IMAGE_MAP.omeletteParatha;
  }
  if (
    text.includes("paratha") ||
    text.includes("puri") ||
    text.includes("poori") ||
    text.includes("halwa") ||
    text.includes("chai") ||
    text.includes("breakfast") ||
    text.includes("roll") ||
    text.includes("sandwich")
  ) {
    return MEAL_IMAGE_MAP.alooParatha;
  }

  if (type === "breakfast") return MEAL_IMAGE_MAP.alooParatha;
  if (type === "dinner") return MEAL_IMAGE_MAP.chickenKarahi;
  return MEAL_IMAGE_MAP.daalRoti;
}

export function getMealImage(savedPhoto, dish, mealType) {
  const validSaved =
    savedPhoto &&
    savedPhoto !== "/images/common-area.webp" &&
    (savedPhoto.startsWith("/images/meals/") || savedPhoto.startsWith("http") || savedPhoto.startsWith("data:"));
  return validSaved ? savedPhoto : resolveMealPhoto(dish, mealType);
}
