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
  // Guardrails, avaliação e observabilidade.
  const support = [b.guardrails, b.evals, b.observability];
  // No enxame, guardrails e avaliação ficam presos ao portal onde agem.
  const subs: Record<number, { kind: "guard" | "eval"; label: string }> = {
    3: { kind: "guard", label: b.guardrails },
    5: { kind: "eval", label: b.evals },
  };
  const aria = `${s.diagramLabel}: ${flow.map((n) => n.label).join(" → ")}. ${support.join(", ")}.`;

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gateRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const railRef = useRef<HTMLSpanElement>(null);
  const guardRef = useRef<HTMLElement>(null);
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
              rail: railRef.current,
              guard: guardRef.current,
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
                  <span className="swarm-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="swarm-name">
                    {n.label.split(" · ")[0]}
                    {n.label.includes(" · ") && <span className="swarm-q">{n.label.split(" · ").slice(1).join(" · ")}</span>}
                  </span>
                  {subs[i] && (
                    <span className="swarm-sub" data-kind={subs[i].kind}>
                      <i ref={subs[i].kind === "guard" ? guardRef : undefined} />
                      {subs[i].label}
                    </span>
                  )}
                </span>
              ))}
              <span className="swarm-rail" ref={railRef}>
                {b.observability}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
