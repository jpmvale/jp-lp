"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Casca React da cena do hero. A cena em si (three.js, física, cometa, meteoros) vive
 * em `src/lib/orbit` e chega por import dinâmico: nada disso pesa no primeiro
 * carregamento, e o hero já é legível antes dela, com o brilho em CSS de `.hero-glow`
 * por baixo. Sem WebGL, fica só esse brilho.
 */
export default function OrbitScene({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    let disposed = false;
    let orbit: import("@/lib/orbit/scene").Orbit | null = null;

    (async () => {
      const { createOrbit } = await import("@/lib/orbit/scene");
      if (disposed) return;
      try {
        orbit = createOrbit(canvas, host, {
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
      } catch {
        return; // sem WebGL
      }
      orbit.start();
      setReady(true);
    })();

    return () => {
      disposed = true;
      orbit?.dispose();
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} className="hero-canvas" data-ready={ready} aria-hidden="true" />;
}
