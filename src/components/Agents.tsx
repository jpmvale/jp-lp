"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import SectionHead from "@/components/SectionHead";

type SceneState = "waiting" | "ready" | "failed";

export default function Agents() {
  const { d } = useLanguage();
  const s = d.s2;
  const b = s.blocks;

  // As seis etapas de uma execução, na ordem dos portais do enxame.
  const flow = [
    { label: b.input, hot: false },
    { label: b.orchestrator, hot: true },
    { label: b.model, hot: false },
    { label: b.tools, hot: true },
    { label: b.systems, hot: false },
    { label: b.output, hot: false },
  ];
  // Guardrails, avaliação e observabilidade, na ordem que swarm.ts espera.
  const support = [b.guardrails, b.evals, b.observability];
  const aria = `${s.diagramLabel}: ${flow.map((n) => n.label).join(" → ")}. ${support.join(", ")}.`;

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gateRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const supportRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [state, setState] = useState<SceneState>("waiting");

  // A cena (e o three.js) só carrega quando a seção se aproxima da tela.
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let disposed = false;
    let swarm: { dispose(): void } | null = null;

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || swarm) return;
        io.disconnect();
        const { createSwarm } = await import("@/lib/orbit/swarm");
        if (disposed) return;
        try {
          swarm = createSwarm(
            canvas,
            {
              gates: gateRefs.current.filter((el): el is HTMLSpanElement => !!el),
              support: supportRefs.current.filter((el): el is HTMLSpanElement => !!el),
            },
            { reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches },
          );
          setState("ready");
        } catch {
          setState("failed"); // sem WebGL: fica o diagrama em HTML
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(stage);

    return () => {
      disposed = true;
      io.disconnect();
      swarm?.dispose();
    };
  }, []);

  return (
    <section className="sec sec-tight" id="agentes">
      <div className="wrap agents">
        <SectionHead className="reveal" id="agentes" headline={s.headline} lead={s.lead} />

        {state === "failed" ? (
          <div className="reveal">
            <div className="flow" role="img" aria-label={aria}>
              {flow.map((n, i) => (
                <Fragment key={n.label}>
                  <div className="node" data-hot={n.hot}>
                    {n.label}
                  </div>
                  {i < flow.length - 1 && (
                    <div className="wire" style={{ "--d": `${i * 0.4}s` } as React.CSSProperties} />
                  )}
                </Fragment>
              ))}
            </div>
            <div className="support">
              {support.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
          </div>
        ) : (
          <div className="swarm" ref={stageRef} role="img" aria-label={aria} data-ready={state === "ready"}>
            <canvas ref={canvasRef} aria-hidden="true" />
            <div className="swarm-labels" aria-hidden="true">
              {flow.map((n, i) => (
                <span
                  key={i}
                  className="swarm-lbl"
                  data-hot={n.hot}
                  ref={(el) => {
                    gateRefs.current[i] = el;
                  }}
                >
                  {n.label}
                </span>
              ))}
              {support.map((x, i) => (
                <span
                  key={`s${i}`}
                  className="swarm-lbl"
                  data-support="true"
                  ref={(el) => {
                    supportRefs.current[i] = el;
                  }}
                >
                  {x}
                </span>
              ))}
            </div>
            {/* No celular os rótulos de suporte não cabem ao lado do fluxo: viram legenda. */}
            <div className="swarm-legend">
              {support.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
