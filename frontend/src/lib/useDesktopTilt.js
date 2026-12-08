import { useEffect, useState } from "react";
import { useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

/**
 * Lightweight desktop-only 3D pointer tilt using Framer Motion values.
 * Disabled automatically on touch devices and when prefers-reduced-motion is enabled.
 */
export function useDesktopTilt(maxDeg = 4) {
  const prefersReduced = useReducedMotion();
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  const enabled = canHover && !prefersReduced;
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 24, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 260, damping: 24, mass: 0.5 });

  const rotateX = useTransform(y, [-0.5, 0.5], [maxDeg, -maxDeg]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-maxDeg, maxDeg]);

  const onMouseMove = (e) => {
    if (!enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return {
    enabled,
    tiltStyle: enabled ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined,
    handlers: enabled ? { onMouseMove, onMouseLeave } : {},
  };
}
