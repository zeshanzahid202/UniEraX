// Interactive 3D Bloch Sphere built directly on Three.js (no @react-three/fiber dependency).
// Styled in UniEraX v24 palette: Obsidian Black #080A0F, Electric Cyan #00D9FF, Imperial Gold #D4AF37.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function ThreeBlochSphere({
  x = 0,
  y = 0,
  z = 1,
}: {
  x?: number;
  y?: number;
  z?: number;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const arrowRef = useRef<THREE.ArrowHelper | null>(null);
  const tipRef = useRef<THREE.Mesh | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = host.clientWidth || 480;
    const h = host.clientHeight || 340;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    let sphericalTheta = 0.72;
    let sphericalPhi = 1.08;
    let distance = 7.0;

    const updateCamera = () => {
      camera.position.set(
        distance * Math.sin(sphericalPhi) * Math.sin(sphericalTheta),
        distance * Math.cos(sphericalPhi),
        distance * Math.sin(sphericalPhi) * Math.cos(sphericalTheta),
      );
      camera.lookAt(0, 0, 0);
    };
    updateCamera();

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const keyLight = new THREE.PointLight(0x00d9ff, 1.4);
    keyLight.position.set(8, 8, 8);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0xd4af37, 0.9);
    fillLight.position.set(-8, -6, -8);
    scene.add(fillLight);

    const radius = 2.4;
    const sphereGroup = new THREE.Group();
    scene.add(sphereGroup);

    // Translucent Obsidian sphere
    sphereGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(radius, 32, 24),
        new THREE.MeshStandardMaterial({
          color: 0x131820,
          transparent: true,
          opacity: 0.38,
          roughness: 0.25,
          metalness: 0.6,
          side: THREE.DoubleSide,
        }),
      ),
    );

    // Wireframe lattice
    sphereGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(radius, 16, 12),
        new THREE.MeshBasicMaterial({
          color: 0x00d9ff,
          wireframe: true,
          transparent: true,
          opacity: 0.14,
        }),
      ),
    );

    // Equator ring (Gold) + Meridian rings (Cyan)
    const eqRing = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.015, radius + 0.015, 64),
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      }),
    );
    eqRing.rotation.x = Math.PI / 2;
    sphereGroup.add(eqRing);

    const m1 = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.01, radius + 0.01, 64),
      new THREE.MeshBasicMaterial({
        color: 0x00d9ff,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
      }),
    );
    sphereGroup.add(m1);

    const m2 = m1.clone();
    m2.rotation.y = Math.PI / 2;
    sphereGroup.add(m2);

    // Axes
    const makeAxis = (a: THREE.Vector3, b: THREE.Vector3, color: number, opacity: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([a, b]),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
      );

    sphereGroup.add(
      makeAxis(new THREE.Vector3(0, -2.9, 0), new THREE.Vector3(0, 2.9, 0), 0xffffff, 0.45),
    );
    sphereGroup.add(
      makeAxis(new THREE.Vector3(-2.9, 0, 0), new THREE.Vector3(2.9, 0, 0), 0x94a3b8, 0.35),
    );
    sphereGroup.add(
      makeAxis(new THREE.Vector3(0, 0, -2.9), new THREE.Vector3(0, 0, 2.9), 0x94a3b8, 0.35),
    );

    // Origin bead
    sphereGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x94a3b8 }),
      ),
    );

    // State vector arrow + glowing tip
    const initDir = new THREE.Vector3(x, z, -y);
    if (initDir.lengthSq() === 0) initDir.set(0, 1, 0);
    initDir.normalize();

    const arrow = new THREE.ArrowHelper(
      initDir,
      new THREE.Vector3(0, 0, 0),
      radius,
      0x00d9ff,
      0.42,
      0.2,
    );
    arrowRef.current = arrow;
    sphereGroup.add(arrow);

    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0x00d9ff,
        emissive: 0x00d9ff,
        emissiveIntensity: 0.7,
      }),
    );
    tip.position.copy(initDir).multiplyScalar(radius);
    tipRef.current = tip;
    sphereGroup.add(tip);

    // Pointer drag + button zoom (never trap the page scroll wheel)
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let isVisible = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderOnce = () => {
      renderer.render(scene, camera);
    };

    const onPointerDown = (ev: PointerEvent) => {
      dragging = true;
      lastX = ev.clientX;
      lastY = ev.clientY;
      host.setPointerCapture?.(ev.pointerId);
    };
    const onPointerMove = (ev: PointerEvent) => {
      if (!dragging) return;
      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      sphericalTheta -= dx * 0.008;
      sphericalPhi = Math.max(0.18, Math.min(Math.PI - 0.18, sphericalPhi - dy * 0.008));
      updateCamera();
      if (reducedMotion || !isVisible) renderOnce();
    };
    const onPointerUp = () => {
      dragging = false;
    };

    host.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      const rw = host.clientWidth || 480;
      const rh = host.clientHeight || 340;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
      renderOnce();
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const renderLoop = () => {
      if (!isVisible || reducedMotion) return;
      rafId = requestAnimationFrame(renderLoop);
      if (!dragging) {
        sphericalTheta += 0.0018;
        updateCamera();
      }
      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        cancelAnimationFrame(rafId);
        if (isVisible && !reducedMotion) {
          renderLoop();
        } else {
          renderOnce();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(host);
    renderOnce();
    if (!reducedMotion) {
      renderLoop();
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      host.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const dir = new THREE.Vector3(x, z, -y);
    if (dir.lengthSq() === 0) dir.set(0, 1, 0);
    dir.normalize();
    arrowRef.current?.setDirection(dir);
    tipRef.current?.position.copy(dir).multiplyScalar(2.4);
  }, [x, y, z]);

  if (webglFailed) {
    return (
      <div className="flex h-80 w-full items-center justify-center rounded-xl border border-white/10 bg-[#080A0F] p-6 text-center text-xs text-[#94A3B8]">
        WebGL is unavailable in this browser context. Switch to 2D Projection above.
      </div>
    );
  }

  return (
    <div className="relative h-80 w-full overflow-hidden rounded-xl border border-white/10 bg-[#080A0F]/95 sm:h-96">
      <div ref={hostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-2.5 left-3 rounded border border-white/10 bg-[#131820]/90 px-2.5 py-1 font-mono text-xs text-[#94A3B8]">
        3D Bloch Sphere · Drag to Rotate
      </div>
      <div className="pointer-events-none absolute top-2.5 right-3 flex flex-wrap gap-1.5 font-mono text-xs">
        <span className="rounded border border-[rgba(0,217,255,0.4)] bg-[#131820]/90 px-1.5 py-0.5 text-[#00D9FF]">
          |0⟩ (+Z)
        </span>
        <span className="rounded border border-[rgba(212,175,55,0.4)] bg-[#131820]/90 px-1.5 py-0.5 text-[#D4AF37]">
          |1⟩ (−Z)
        </span>
      </div>
    </div>
  );
}
