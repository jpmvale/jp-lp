"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A cena do hero: blocos escuros flutuando em volta de um orbe de luz âmbar que
 * segue o cursor. Os blocos são os serviços; a luz é quem passa por eles.
 *
 * three.js entra por import dinâmico, então não pesa no primeiro carregamento, e o
 * hero já é legível antes dele (o brilho em CSS de `.hero-glow` fica por baixo).
 * Só anima enquanto o canvas está na tela e a aba está visível; com
 * prefers-reduced-motion desenha um quadro parado.
 */
export default function OrbitScene({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return; // sem WebGL: fica o brilho em CSS
      }

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.innerWidth < 700;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x0a0c10, 9, 24);
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 13);

      const group = new THREE.Group();
      scene.add(group);
      const geometry = new THREE.BoxGeometry(1, 1, 1);
      const metal = new THREE.MeshStandardMaterial({ color: 0x1b2130, roughness: 0.32, metalness: 0.55 });
      const matte = new THREE.MeshStandardMaterial({ color: 0x2a3142, roughness: 0.5, metalness: 0.3 });

      // Semente fixa: a composição é a mesma em toda visita.
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const cubes: { mesh: import("three").Mesh; sx: number; sy: number; bob: number; y0: number }[] = [];
      const count = small ? 16 : 30;
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(geometry, i % 3 ? metal : matte);
        const size = 0.55 + rnd() * 1.5;
        mesh.scale.setScalar(size);
        const angle = rnd() * Math.PI * 2;
        const radius = 3.2 + rnd() * 4.2;
        const height = (rnd() - 0.5) * 6;
        mesh.position.set(
          Math.cos(angle) * radius * (small ? 0.7 : 1.25),
          height * (small ? 1.2 : 0.9) + 1,
          Math.sin(angle) * radius - 2,
        );
        mesh.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
        group.add(mesh);
        cubes.push({ mesh, sx: (rnd() - 0.5) * 0.004, sy: (rnd() - 0.5) * 0.004, bob: rnd() * 6, y0: mesh.position.y });
      }

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
      );
      orb.add(new THREE.PointLight(0xffb347, 22, 16, 1.4));

      // Halo do orbe: um gradiente radial desenhado num canvas e usado como sprite.
      const haloCanvas = document.createElement("canvas");
      haloCanvas.width = haloCanvas.height = 128;
      const hx = haloCanvas.getContext("2d")!;
      const gradient = hx.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, "rgba(255,200,120,.9)");
      gradient.addColorStop(0.25, "rgba(255,170,70,.35)");
      gradient.addColorStop(1, "rgba(255,170,70,0)");
      hx.fillStyle = gradient;
      hx.fillRect(0, 0, 128, 128);
      const haloTexture = new THREE.CanvasTexture(haloCanvas);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: haloTexture, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      halo.scale.set(4.2, 4.2, 1);
      orb.add(halo);
      scene.add(orb);

      scene.add(new THREE.AmbientLight(0x3a4560, 1.6));
      const rim = new THREE.DirectionalLight(0x7aa2ff, 1.6);
      rim.position.set(-6, 8, 4);
      scene.add(rim);

      const rest = new THREE.Vector3(1.8, 1.6, 1.5);
      const target = rest.clone();
      const current = rest.clone();
      const auto = new THREE.Vector3();
      const goal = new THREE.Vector3();

      const onMove = (e: PointerEvent) => {
        const b = canvas.getBoundingClientRect();
        const x = ((e.clientX - b.left) / b.width) * 2 - 1;
        const y = -(((e.clientY - b.top) / b.height) * 2 - 1);
        target.set(x * 5.2, y * 3.2 + 0.6, 1.5);
      };
      const onLeave = () => target.copy(rest);
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);

      const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();

      let t = 0;
      const frame = () => {
        t += 1;
        auto.set(Math.cos(t * 0.004) * 2.4, Math.sin(t * 0.006) * 1.2 + 1.2, 1.5);
        goal.copy(target).lerp(auto, 0.25);
        current.lerp(goal, 0.045);
        orb.position.copy(current);
        for (const c of cubes) {
          c.mesh.rotation.x += c.sx;
          c.mesh.rotation.y += c.sy;
          c.mesh.position.y = c.y0 + Math.sin(t * 0.01 + c.bob) * 0.18;
        }
        group.rotation.y = Math.sin(t * 0.0012) * 0.25 + window.scrollY * 0.0006;
        group.position.y = window.scrollY * 0.004;
        renderer.render(scene, camera);
      };

      let raf = 0;
      let onScreen = true;
      const run = () => {
        cancelAnimationFrame(raf);
        if (reduced || !onScreen || document.hidden) return;
        const step = () => {
          frame();
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };
      const io = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) run();
        else cancelAnimationFrame(raf);
      });
      io.observe(canvas);
      const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : run());
      document.addEventListener("visibilitychange", onVisibility);

      frame();
      setReady(true);
      run();

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        geometry.dispose();
        metal.dispose();
        matte.dispose();
        haloTexture.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} className="hero-canvas" data-ready={ready} aria-hidden="true" />;
}
