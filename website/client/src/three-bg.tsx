// Full-site 3D backdrop — a live three.js scene fixed behind every page.
//
// A gold geometric "ecosystem" (faceted core, orbit rings, orbiting nodes),
// a field of floating glass/gold shapes at different depths, a soft gold
// particle field and a fading perspective grid floor. The camera drifts
// with the pointer and travels as the page scrolls, so the whole website
// sits inside one continuous 3D space. Purely decorative: pointer-events
// are off, it is aria-hidden, and if WebGL is unavailable the site simply
// keeps its flat dark-gold background. Honors prefers-reduced-motion by
// rendering one still frame.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function makeDotTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 225, 150, 1)");
    grad.addColorStop(0.4, "rgba(255, 195, 0, 0.55)");
    grad.addColorStop(1, "rgba(255, 195, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type Floater = {
  mesh: THREE.Object3D;
  baseY: number;
  speed: number;
  phase: number;
  rx: number;
  ry: number;
};

export function ThreeBackground({ variant = "classic" }: { variant?: "classic" | "calm" }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const narrow = window.innerWidth < 640;
    const lowPower =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;
    const isCalm = variant === "calm";

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isCalm ? 1.25 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isCalm ? 0.88 : 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(isCalm ? 0x10151e : 0x0a0a0a, isCalm ? 0.032 : 0.026);

    let pmrem: THREE.PMREMGenerator | null = null;
    if (!isCalm) {
      pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    }

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      220,
    );
    camera.position.set(0, 0.6, 15);

    // ---- lights: warm key, soft fill, calm cyan/gold accents ----
    const key = new THREE.DirectionalLight(isCalm ? 0xd4af37 : 0xffc300, isCalm ? 0.9 : 2.4);
    key.position.set(6, 9, 8);
    scene.add(key);
    const fill = new THREE.DirectionalLight(isCalm ? 0x00d9ff : 0xffe9b0, isCalm ? 0.35 : 0.55);
    fill.position.set(-9, -3, 5);
    scene.add(fill);
    const rim = new THREE.PointLight(isCalm ? 0xd4af37 : 0xffb800, isCalm ? 220 : 900, 90, 1.8);
    rim.position.set(-7, 5, -7);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(isCalm ? 0x1e293b : 0x33270f, isCalm ? 0.8 : 1.4));

    // ---- materials (calm mode uses 12-18% barely-there crystal opacity) ----
    const goldSolid = new THREE.MeshStandardMaterial({
      color: isCalm ? 0xd4af37 : 0xffc300,
      metalness: 0.9,
      roughness: 0.35,
      transparent: isCalm,
      opacity: isCalm ? 0.16 : 1,
      depthWrite: !isCalm,
    });
    const goldDark = new THREE.MeshStandardMaterial({
      color: 0x9a7208,
      metalness: 0.9,
      roughness: 0.45,
      transparent: isCalm,
      opacity: isCalm ? 0.14 : 1,
      depthWrite: !isCalm,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: isCalm ? 0x00d9ff : 0xffe9a8,
      metalness: isCalm ? 0.35 : 0.55,
      roughness: 0.16,
      transparent: true,
      opacity: isCalm ? 0.16 : 0.72,
      depthWrite: false,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: isCalm ? 0x00d9ff : 0xffc300,
      wireframe: true,
      transparent: true,
      opacity: isCalm ? 0.14 : 0.32,
    });

    const world = new THREE.Group();
    scene.add(world);

    // ---- hero cluster: faceted core + orbit rings + orbiting nodes ----
    const heroGroup = new THREE.Group();
    if (narrow) {
      heroGroup.position.set(isCalm ? 1.8 : 0, isCalm ? 3.4 : 2.6, isCalm ? -5.5 : -2.5);
      heroGroup.scale.setScalar(isCalm ? 0.62 : 0.85);
    } else {
      heroGroup.position.set(isCalm ? 4.4 : 3.6, 0.3, isCalm ? -3.5 : -1.5);
      heroGroup.scale.setScalar(isCalm ? 0.84 : 1.0);
    }
    world.add(heroGroup);

    const coreGroup = new THREE.Group();
    const coreGeo = new THREE.IcosahedronGeometry(1.7, 0);
    const core = new THREE.Mesh(coreGeo, goldSolid);
    const coreEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(coreGeo),
      new THREE.LineBasicMaterial({
        color: isCalm ? 0x00d9ff : 0xffe27a,
        transparent: true,
        opacity: isCalm ? 0.18 : 0.85,
      }),
    );
    coreEdges.scale.setScalar(1.02);
    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.15, 1),
      wireMat,
    );
    coreGroup.add(core, coreEdges, coreWire);
    heroGroup.add(coreGroup);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.7, isCalm ? 0.025 : 0.045, isCalm ? 10 : 16, isCalm ? 64 : 140),
      goldSolid,
    );
    ring1.rotation.x = Math.PI / 2.35;
    ring1.rotation.y = 0.35;
    heroGroup.add(ring1);
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.25, isCalm ? 0.018 : 0.028, isCalm ? 10 : 16, isCalm ? 64 : 140),
      goldDark,
    );
    ring2.rotation.x = Math.PI / 1.8;
    ring2.rotation.y = -0.5;
    heroGroup.add(ring2);

    const orbiters: Array<{
      pivot: THREE.Group;
      speed: number;
      bobPhase: number;
      node: THREE.Mesh;
    }> = [];
    const orbiterSpecs = [
      { radius: 2.7, size: 0.17, speed: 0.55, tilt: Math.PI / 2.35 },
      { radius: 2.7, size: 0.13, speed: 0.55, tilt: Math.PI / 2.35 },
      { radius: 3.25, size: 0.15, speed: -0.38, tilt: Math.PI / 1.8 },
      { radius: 3.25, size: 0.11, speed: -0.38, tilt: Math.PI / 1.8 },
    ];
    orbiterSpecs.forEach((spec, i) => {
      const pivot = new THREE.Group();
      pivot.rotation.x = spec.tilt;
      pivot.rotation.z = (i / orbiterSpecs.length) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(spec.size, 0),
        i % 2 === 0 ? goldSolid : glassMat,
      );
      node.position.set(spec.radius, 0, 0);
      pivot.add(node);
      heroGroup.add(pivot);
      orbiters.push({
        pivot,
        speed: spec.speed,
        bobPhase: i * 1.7,
        node,
      });
    });

    // ---- floating shapes spread through the depth of the scene ----
    const floaters: Floater[] = [];
    const shapeSpecs: Array<{
      geo: THREE.BufferGeometry;
      mat: THREE.Material;
      pos: [number, number, number];
      scale: number;
    }> = [
      { geo: new THREE.OctahedronGeometry(0.85, 0), mat: glassMat, pos: [-6.4, 2.6, -2.5], scale: 1 },
      { geo: new THREE.TetrahedronGeometry(0.8, 0), mat: goldSolid, pos: [-8.6, -1.8, -5], scale: 1 },
      { geo: new THREE.IcosahedronGeometry(0.65, 0), mat: goldDark, pos: [8.8, 3.4, -6], scale: 1 },
      { geo: new THREE.TorusGeometry(0.75, 0.2, 14, 40), mat: goldSolid, pos: [-4.2, -3.6, -3], scale: 1 },
      { geo: new THREE.OctahedronGeometry(0.55, 0), mat: goldSolid, pos: [7.4, -3.2, -4], scale: 1 },
      { geo: new THREE.IcosahedronGeometry(0.5, 0), mat: glassMat, pos: [-9.5, 4.6, -8], scale: 1 },
      { geo: new THREE.TetrahedronGeometry(0.55, 0), mat: glassMat, pos: [10.5, -0.6, -9], scale: 1 },
      { geo: new THREE.OctahedronGeometry(0.4, 0), mat: goldDark, pos: [-2.8, 4.9, -6.5], scale: 1 },
      { geo: new THREE.TorusGeometry(0.5, 0.13, 14, 40), mat: goldDark, pos: [3.2, -5.2, -7], scale: 1 },
      { geo: new THREE.IcosahedronGeometry(0.38, 0), mat: goldSolid, pos: [-11, 0.8, -11], scale: 1 },
      { geo: new THREE.OctahedronGeometry(0.3, 0), mat: glassMat, pos: [12, 4.8, -12], scale: 1 },
      { geo: new THREE.TetrahedronGeometry(0.34, 0), mat: goldSolid, pos: [0.5, 6.2, -10], scale: 1 },
    ];
    const activeSpecs = isCalm ? shapeSpecs.slice(0, 6) : shapeSpecs;
    activeSpecs.forEach((spec, i) => {
      const mesh = new THREE.Mesh(spec.geo, spec.mat);
      mesh.position.set(spec.pos[0], spec.pos[1], isCalm ? spec.pos[2] - 3.0 : spec.pos[2]);
      mesh.scale.setScalar(isCalm ? spec.scale * 0.65 : spec.scale);
      mesh.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      world.add(mesh);
      floaters.push({
        mesh,
        baseY: spec.pos[1],
        speed: isCalm ? 0.14 + (i % 3) * 0.04 : 0.5 + (i % 4) * 0.13,
        phase: i * 1.31,
        rx: (isCalm ? 0.00035 : 0.0016) + (i % 3) * (isCalm ? 0.0002 : 0.0011),
        ry: (isCalm ? 0.00045 : 0.0022) + (i % 4) * (isCalm ? 0.0002 : 0.0009),
      });
    });

    // ---- soft glowing particle field ----
    const particleCount = isCalm
      ? (narrow || lowPower ? 80 : 160)
      : (narrow ? 500 : 1100);
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 95;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 52;
      positions[i * 3 + 2] = -6 - Math.random() * 42;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: isCalm ? 0.25 : 0.32,
        map: makeDotTexture(),
        color: isCalm ? 0x00d9ff : 0xffd76a,
        transparent: true,
        opacity: isCalm ? 0.22 : 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    );
    scene.add(particles);

    // ---- perspective grid floor (classic/admin mode only; omitted in calm mode to keep focus on content) ----
    if (!isCalm) {
      const grid = new THREE.GridHelper(150, 75, 0xffc300, 0x4a3a10);
      const gridMat = grid.material as THREE.Material;
      gridMat.transparent = true;
      gridMat.opacity = 0.14;
      grid.position.y = -7.5;
      scene.add(grid);
    }

    // ---- interaction state ----
    const stillOnly = reduced || (isCalm && (narrow || lowPower));
    let targetX = 0;
    let targetY = 0;
    let mouseX = 0;
    let mouseY = 0;
    let scrollP = 0;
    let heroVisible = true;
    let raf = 0;
    let running = true;
    const timer = new THREE.Timer();
    const onPointer = (e: PointerEvent) => {
      if (isCalm && !heroVisible) return;
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => {
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      scrollP = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (isCalm) {
        const nextVisible = window.scrollY <= window.innerHeight * 0.9;
        if (nextVisible !== heroVisible) {
          heroVisible = nextVisible;
          if (heroVisible && !stillOnly && !document.hidden && running) {
            cancelAnimationFrame(raf);
            loop();
          }
        }
      }
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    const renderFrame = () => {
      timer.update();
      const t = timer.getElapsed();
      const rate = isCalm ? 0.22 : 1.0;
      mouseX += (targetX - mouseX) * (isCalm ? 0.025 : 0.045);
      mouseY += (targetY - mouseY) * (isCalm ? 0.025 : 0.045);

      coreGroup.rotation.y = t * 0.22 * rate;
      coreGroup.rotation.x = Math.sin(t * 0.3 * rate) * 0.18;
      coreWire.rotation.y = -t * 0.12 * rate;
      coreWire.rotation.z = t * 0.07 * rate;
      ring1.rotation.z = t * 0.28 * rate;
      ring2.rotation.z = -t * 0.19 * rate;
      heroGroup.position.y = isCalm
        ? (narrow ? 3.4 : 0.3) + Math.sin(t * 0.25) * 0.1
        : (narrow ? 2.6 : 0.3) + Math.sin(t * 0.6) * 0.22;
      for (const o of orbiters) {
        o.pivot.rotation.y += o.speed * (isCalm ? 0.002 : 0.008);
        o.node.position.y = Math.sin(t * 0.8 + o.bobPhase) * (isCalm ? 0.06 : 0.12);
        o.node.rotation.y += isCalm ? 0.005 : 0.02;
      }
      for (const f of floaters) {
        f.mesh.position.y =
          f.baseY + Math.sin(t * f.speed + f.phase) * (isCalm ? 0.18 : 0.55);
        f.mesh.rotation.x += f.rx;
        f.mesh.rotation.y += f.ry;
      }
      particles.rotation.y = t * (isCalm ? 0.002 : 0.008);

      if (isCalm) {
        // Calm mode: no scroll-driven camera surge (prevents parallax jank)
        camera.position.x = mouseX * 0.5;
        camera.position.y = 0.6 - mouseY * 0.35;
        camera.lookAt(0, 0, 0);
        world.rotation.y = mouseX * 0.025;
        world.rotation.x = mouseY * 0.015;
      } else {
        camera.position.x = mouseX * 1.7;
        camera.position.y = 0.6 - mouseY * 1.1 + scrollP * 7;
        camera.lookAt(0, scrollP * 3.4, 0);
        world.rotation.y = scrollP * 0.55 + mouseX * 0.05;
        world.rotation.x = mouseY * 0.03;
      }

      renderer.render(scene, camera);
    };

    const loop = () => {
      if (!running || document.hidden || (isCalm && !heroVisible)) return;
      raf = requestAnimationFrame(loop);
      renderFrame();
    };

    const onVis = () => {
      if (stillOnly) return;
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else if (running) {
        cancelAnimationFrame(raf);
        loop();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    // Pause continuous animation on reduced motion, and on mobile/low-power in calm mode
    if (stillOnly) {
      renderFrame();
    } else {
      loop();
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        const renderable = obj as {
          geometry?: THREE.BufferGeometry;
          material?: THREE.Material | THREE.Material[];
        };
        renderable.geometry?.dispose();
        const mat = renderable.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      pmrem?.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, [variant]);

  if (failed) return null;

  return (
    <div
      ref={mountRef}
      aria-hidden
      className="pointer-events-none fixed inset-0"
      style={{ zIndex: -1 }}
    />
  );
}
