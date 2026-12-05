import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Approved Vercel-style hero 3D focal object: a single faceted obsidian
 * icosahedron edged in fine Imperial Gold (#D4AF37), rotating slowly with
 * a gentle float and soft floor shadow. Respects prefers-reduced-motion and
 * pauses rendering whenever scrolled out of the viewport.
 */
export function HeroPolyhedron() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFallback(true);
      return;
    }

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const width = mount.clientWidth || 300;
    const height = mount.clientHeight || 300;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.06, 5.45);

    // Monochrome neutral studio lighting + warm gold rim (zero cyan)
    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 3.1);
    key.position.set(3.2, 4.6, 4.2);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xdbe4f0, 1.15);
    fill.position.set(-4, -2.5, 3);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xd4af37, 1.25);
    rim.position.set(-2.5, 3.5, -3.5);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    const geo = new THREE.IcosahedronGeometry(1.24, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1d232f,
      metalness: 0.62,
      roughness: 0.36,
      flatShading: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    const edgesGeo = new THREE.EdgesGeometry(geo);
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.88,
    });
    const edges = new THREE.LineSegments(edgesGeo, edgesMat);
    edges.scale.setScalar(1.003);
    group.add(edges);

    // Initial poised composition matching the approved mockup angle
    group.rotation.set(0.28, 0.42, 0.06);

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 300;
      const h = mount.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    let isVisible = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (!isVisible || reduceMotion) {
        rafId = 0;
        return;
      }
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      group.rotation.y += dt * 0.24;
      group.rotation.x = 0.28 + Math.sin(elapsed * 0.45) * 0.07;
      group.position.y = Math.sin(elapsed * 0.95) * 0.075;
      renderFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    renderFrame();

    let observer: IntersectionObserver | null = null;
    if (!reduceMotion && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0]?.isIntersecting);
          if (isVisible && !rafId) {
            clock.getDelta();
            rafId = window.requestAnimationFrame(tick);
          }
        },
        { threshold: 0.05 },
      );
      observer.observe(mount);
    }

    if (!reduceMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
      geo.dispose();
      mat.dispose();
      edgesGeo.dispose();
      edgesMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className="flex h-full w-full items-center justify-center" aria-hidden>
        <svg viewBox="0 0 220 220" className="h-56 w-56 sm:h-64 sm:w-64">
          <polygon
            points="110,16 190,62 190,158 110,204 30,158 30,62"
            fill="#101319"
            stroke="#D4AF37"
            strokeWidth="1.5"
          />
          <polyline
            points="30,62 110,98 190,62 110,16 110,98 110,204 30,158 110,98 190,158"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="1.2"
            opacity="0.85"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-hero-3d="threejs"
      aria-hidden="true"
      className="h-full w-full"
    />
  );
}
