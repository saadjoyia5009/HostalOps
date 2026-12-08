import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, Compass, Play } from "lucide-react";
import { Badge, Button, Container } from "../../../components/ui";

const TOTAL_FRAMES = 144;

function frameUrl(index) {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index + 1))).padStart(4, "0");
  return `/walkthrough/frame_${num}.jpg`;
}

// Shared in-memory cache so WalkthroughHero and AmbientWalkthroughBackdrop reuse loaded frames
const frameCache = new Array(TOTAL_FRAMES).fill(null);
let preloadStarted = false;
const progressListeners = new Set();

function notifyListeners(loadedCount) {
  progressListeners.forEach((cb) => cb(loadedCount));
}

function startProgressivePreload() {
  if (preloadStarted) return;
  preloadStarted = true;

  let loadedCount = 0;
  const loadIndex = (idx) =>
    new Promise((resolve) => {
      if (frameCache[idx]) {
        resolve();
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        frameCache[idx] = img;
        loadedCount += 1;
        notifyListeners(loadedCount);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = frameUrl(idx);
    });

  (async () => {
    // 1. Load frame 0 immediately for instant first paint
    await loadIndex(0);

    // 2. Load keyframes (every 4th frame) in parallel batches for immediate smooth scrubbing
    const keyIndices = [];
    for (let i = 4; i < TOTAL_FRAMES; i += 4) keyIndices.push(i);
    for (let i = 0; i < keyIndices.length; i += 8) {
      await Promise.all(keyIndices.slice(i, i + 8).map(loadIndex));
    }

    // 3. Fill in all remaining frames in background batches
    const remaining = [];
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      if (!frameCache[i]) remaining.push(i);
    }
    for (let i = 0; i < remaining.length; i += 10) {
      await Promise.all(remaining.slice(i, i + 10).map(loadIndex));
    }
  })();
}

function findNearestLoadedFrame(targetIdx) {
  const exact = Math.round(targetIdx);
  if (frameCache[exact]) return frameCache[exact];
  for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
    if (exact - offset >= 0 && frameCache[exact - offset]) return frameCache[exact - offset];
    if (exact + offset < TOTAL_FRAMES && frameCache[exact + offset]) return frameCache[exact + offset];
  }
  return null;
}

function drawImageCover(ctx, img, canvasW, canvasH) {
  const imgRatio = img.naturalWidth / img.naturalHeight || 16 / 9;
  const canvasRatio = canvasW / canvasH;
  let drawW = canvasW;
  let drawH = canvasH;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawH = canvasW / imgRatio;
    offsetY = (canvasH - drawH) / 2;
  } else {
    drawW = canvasH * imgRatio;
    offsetX = (canvasW - drawW) / 2;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

const CHAPTERS = [
  { threshold: 0, label: "01 · Entrance & Lobby" },
  { threshold: 0.33, label: "02 · Interior Corridor" },
  { threshold: 0.68, label: "03 · Resident Living Suites" },
];

export function WalkthroughHero() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [loadedFrames, setLoadedFrames] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    startProgressivePreload();
    const onProgress = (count) => setLoadedFrames(count);
    progressListeners.add(onProgress);
    return () => progressListeners.delete(onProgress);
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      targetFrameRef.current = raw * (TOTAL_FRAMES - 1);
      setScrollProgress(raw);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  useEffect(() => {
    let rafId;
    let lastDrawn = -1;

    const render = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w > 0 && h > 0) {
          if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            lastDrawn = -1;
          }

          currentFrameRef.current += (targetFrameRef.current - currentFrameRef.current) * 0.2;
          const frameIdx = Math.round(currentFrameRef.current);

          if (frameIdx !== lastDrawn || !canvasReady) {
            const img = findNearestLoadedFrame(frameIdx);
            if (img) {
              const ctx = canvas.getContext("2d");
              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = "high";
              drawImageCover(ctx, img, w, h);
              lastDrawn = frameIdx;
              if (!canvasReady) setCanvasReady(true);
            }
          }
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [canvasReady]);

  const activeChapter =
    [...CHAPTERS].reverse().find((c) => scrollProgress >= c.threshold)?.label || CHAPTERS[0].label;
  const heroTextOpacity = Math.max(0.15, 1 - scrollProgress * 1.45);
  const heroTranslateY = -scrollProgress * 36;

  return (
    <section
      ref={containerRef}
      aria-label="3D Hostel Interior Walkthrough"
      className="relative z-20 h-[220vh] w-full bg-slate-950"
    >
      <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden bg-slate-950">
        {/* Instant first-frame fallback while canvas initializes */}
        {!canvasReady && (
          <img
            src={frameUrl(0)}
            alt="Hostel interior walkthrough"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* High-FPS 3D Scroll Walkthrough Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full block"
        />

        {/* Subtle Dark Scrims only on text side & bottom for crisp contrast without washing out the room */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/35 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />

        {/* Foreground Branding & Hero Content */}
        <Container className="relative z-10 flex h-full flex-col justify-between py-10 sm:py-14">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <Compass size={14} className="text-indigo-400" />
              <span>3D Interior Walkthrough</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            {loadedFrames < TOTAL_FRAMES && (
              <div className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-1 text-[11px] font-medium text-slate-300 backdrop-blur-md">
                Loading frames {Math.round((loadedFrames / TOTAL_FRAMES) * 100)}%
              </div>
            )}
          </div>

          <motion.div
            style={{
              opacity: heroTextOpacity,
              transform: `translate3d(0, ${heroTranslateY}px, 0)`,
            }}
            className="max-w-2xl"
          >
            <Badge className="bg-indigo-500/25 text-indigo-200 border border-indigo-400/30 backdrop-blur-md">
              Built for modern hostels
            </Badge>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
              Run your hostel{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                without the chaos.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-200 sm:text-lg sm:leading-8">
              Experience HostelOps Campus Residence in 3D—a calmer way to manage rooms, bills,
              requests, and everyday resident life.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register">
                <Button className="shadow-glow">Get Started</Button>
              </Link>
              <Link to="/pattern-lab">
                <Button
                  variant="secondary"
                  className="border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
                >
                  View Pattern Lab
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Bottom Walkthrough HUD & Scroll Progress */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                {activeChapter}
              </p>
              <div className="h-1.5 w-56 overflow-hidden rounded-full bg-white/20 backdrop-blur">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 transition-[width] duration-75"
                  style={{ width: `${Math.max(4, Math.round(scrollProgress * 100))}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
              <Play size={12} className="text-indigo-300" />
              <span>Scroll to walk through</span>
              <ChevronDown size={15} className="animate-bounce text-indigo-300" />
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}

/**
 * Subtle ambient hostel walkthrough video backdrop behind the lower Residence & Dashboard sections.
 * Reuses the already-cached walkthrough frames with zero extra network traffic.
 */
export function AmbientWalkthroughBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    startProgressivePreload();
    let rafId;
    let frameFloat = 0;
    let direction = 1;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min(100, now - lastTime);
      lastTime = now;

      // Gentle 12fps ping-pong playback for calm ambient motion
      frameFloat += direction * (dt / 1000) * 12;
      if (frameFloat >= TOTAL_FRAMES - 1) {
        frameFloat = TOTAL_FRAMES - 1;
        direction = -1;
      } else if (frameFloat <= 0) {
        frameFloat = 0;
        direction = 1;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w > 0 && h > 0) {
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          const img = findNearestLoadedFrame(Math.round(frameFloat));
          if (img) {
            const ctx = canvas.getContext("2d");
            drawImageCover(ctx, img, w, h);
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full opacity-20 blur-[2px] saturate-125 dark:opacity-25"
      />
      <div className="absolute inset-0 bg-white/85 dark:bg-[#0b1020]/85" />
    </div>
  );
}
