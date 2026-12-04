// Pointer-driven 3D tilt for cards and panels.
//
// Wraps a single child surface and rotates it in real 3D (perspective +
// rotateX/rotateY) toward the pointer, with a gold glare that follows the
// pointer across the surface. Children marked with .tz-1 / .tz-2 / .tz-3
// lift off the surface at different depths while it tilts. Mouse-only:
// touch pointers and prefers-reduced-motion leave the surface flat.

import { useRef, type PointerEvent, type ReactNode } from "react";

export function Tilt({
  children,
  className = "",
  max = 7,
  scale = 1.015,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.transform =
        `perspective(950px) rotateX(${(-py * max).toFixed(2)}deg) ` +
        `rotateY(${(px * max).toFixed(2)}deg) ` +
        `scale3d(${scale}, ${scale}, ${scale})`;
      el.style.setProperty("--glare-x", `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${((py + 0.5) * 100).toFixed(1)}%`);
    });
  }

  function handleLeave() {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    el.style.transform = "";
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`tilt ${className}`}
    >
      {children}
    </div>
  );
}
