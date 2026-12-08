import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";
import { Container, SectionHeading } from "../../../components/ui";
import { SmartImage } from "../../../components/ui/SmartImage";
import { getRoomImage } from "../../../lib/roomImages";
import diningHallImg from "../../../assets/Dining hall.png";
import snackBarImg from "../../../assets/Snack Bar.png";
import laundryAreaImg from "../../../assets/Laundary area.jpeg";
import readingRoomImg from "../../../assets/Reading room.jpeg";
import tvHallImg from "../../../assets/Tv hall.jpeg";

const galleryData = {
  Rooms: [
    {
      id: "r1",
      title: "Premium Shared Dorm",
      subtitle: "Spacious layout with personal storage & desk",
      src: getRoomImage("Triple"),
      span: "md:col-span-2 md:row-span-2",
    },
    {
      id: "r2",
      title: "Single Private Room",
      subtitle: "Focus-oriented quiet room with attached bath",
      src: getRoomImage("Single"),
      span: "col-span-1",
    },
    {
      id: "r3",
      title: "Double Deluxe Suite",
      subtitle: "Natural ventilation and personal study carrels",
      src: getRoomImage("Double"),
      span: "col-span-1",
    },
    
    {
      id: "r5",
      title: "Triple Economy Room",
      subtitle: "Budget-friendly shared living with secure lockers",
      src: getRoomImage("Triple"),
      span: "col-span-1",
    },
    {
      id: "r6",
      title: "Resident Workspace",
      subtitle: "Dedicated reading lamps & charging ports",
      src: readingRoomImg,
      span: "col-span-1",
    },
  ],
  Mess: [
    {
      id: "m1",
      title: "Central Dining Hall",
      subtitle: "Seating capacity of 300+ with climate control",
      src: diningHallImg,
      span: "md:col-span-2 md:row-span-2",
    },
    {
      id: "m3",
      title: "Hygienic Food Station",
      subtitle: "Daily inspected nutrition-first balanced meals",
      src: diningHallImg,
      span: "col-span-1",
    },
    {
      id: "m4",
      title: "Evening Snack Bar",
      subtitle: "Tea, samosas and snacks during study hours",
      src: snackBarImg,
      span: "md:col-span-2",
    },
  ],
  "Common Areas": [
    {
      id: "c1",
      title: "Student Lounge & TV Hall",
      subtitle: "Plush seating, indoor games and social area",
      src: tvHallImg,
      span: "md:col-span-2 md:row-span-2",
    },
    {
      id: "c2",
      title: "Quiet Reading Room",
      subtitle: "24/7 silence zone for exam preparation",
      src: readingRoomImg,
      span: "col-span-1",
    },
    {
      id: "c6",
      title: "Laundry & Utility Area",
      subtitle: "Automated washing machines & drying racks",
      src: laundryAreaImg,
      span: "col-span-1",
    },
  ],
};

const tabs = ["Rooms", "Mess", "Common Areas"];

export function Gallery() {
  const [activeTab, setActiveTab] = useState("Rooms");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const currentItems = galleryData[activeTab];

  const handleNext = useCallback(() => {
    setLightboxIndex((idx) => (idx + 1) % currentItems.length);
  }, [currentItems.length]);

  const handlePrev = useCallback(() => {
    setLightboxIndex((idx) => (idx - 1 + currentItems.length) % currentItems.length);
  }, [currentItems.length]);

  const closeLightbox = () => setLightboxIndex(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, handleNext, handlePrev]);

  return (
    <section id="gallery" className="py-20 sm:py-28 relative">
      <Container>
        <SectionHeading eyebrow="Campus Life" title="Designed for focus, comfort, and community." />

        {/* Tab Buttons with Sliding Indicator */}
        <div className="mt-8 flex justify-center">
          <div className="inline-flex rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1.5 backdrop-blur dark:border-white/10 dark:bg-white/5">
            {tabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setLightboxIndex(null);
                  }}
                  className={`relative z-10 px-5 py-2 text-sm font-semibold transition-colors duration-200 ${
                    active
                      ? "text-indigo-600 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {tab}
                  {active && (
                    <motion.span
                      layoutId="gallery-tab"
                      className="absolute inset-0 -z-10 rounded-xl bg-white shadow-soft dark:bg-indigo-600"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bento / Masonry Grid */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, staggerChildren: 0.08 }}
          className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[220px]"
        >
          {currentItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              onClick={() => setLightboxIndex(index)}
              className={`group relative overflow-hidden rounded-3xl cursor-pointer border border-slate-200/60 dark:border-white/10 bg-slate-100 dark:bg-[#111832] ${item.span}`}
            >
              <SmartImage
                src={item.src}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
              />

              {/* Gradient Overlay & Captions */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-100" />

              <div className="absolute inset-x-0 bottom-0 p-5 text-white transition-transform duration-300">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md">
                  <Maximize2 size={11} /> View
                </span>
                <h3 className="mt-2 font-display text-lg font-bold leading-tight">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-200 line-clamp-1">{item.subtitle}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </Container>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={closeLightbox}
          >
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute top-5 right-5 z-20 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
              aria-label="Close"
            >
              <X size={24} />
            </button>

            {/* Previous Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:left-8"
              aria-label="Previous image"
            >
              <ChevronLeft size={28} />
            </button>

            {/* Next Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:right-8"
              aria-label="Next image"
            >
              <ChevronRight size={28} />
            </button>

            {/* Lightbox Content Container */}
            <motion.div
              key={lightboxIndex}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85vh] max-w-4xl overflow-hidden rounded-3xl bg-slate-900 border border-white/15 shadow-2xl"
            >
              <div className="max-h-[65vh] overflow-hidden flex items-center justify-center bg-slate-950">
                <img
                  src={currentItems[lightboxIndex].src}
                  alt={currentItems[lightboxIndex].title}
                  className="max-h-[65vh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="p-6 text-white bg-slate-900/95 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                    {activeTab} · {lightboxIndex + 1} of {currentItems.length}
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold">
                    {currentItems[lightboxIndex].title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-300">
                    {currentItems[lightboxIndex].subtitle}
                  </p>
                </div>
                <div className="text-xs text-slate-400">
                  Use arrow keys ← → or buttons to navigate
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
