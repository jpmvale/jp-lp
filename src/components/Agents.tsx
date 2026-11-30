"use client";

import { Fragment } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import SectionHead from "@/components/SectionHead";

export default function Agents() {
  const { d } = useLanguage();
  const s = d.s2;
  const b = s.blocks;

  // O caminho de uma execução; orquestrador e ferramentas são onde a engenharia mora.
  const flow = [
    { label: b.input, hot: false },
    { label: b.orchestrator, hot: true },
    { label: b.model, hot: false },
    { label: b.tools, hot: true },
    { label: b.systems, hot: false },
    { label: b.output, hot: false },
  ];
  // As notas vêm na ordem ferramentas, avaliação, observabilidade, guardrails.
  const noteTitles = [b.tools, b.evals, b.observability, b.guardrails];

  return (
    <section className="sec sec-tight" id="agentes">
      <div className="wrap agents">
        <SectionHead className="reveal" id="agentes" headline={s.headline} lead={s.lead} />
        <div className="reveal">
          <div className="flow" role="img" aria-label={`${s.diagramLabel}: ${flow.map((n) => n.label).join(" → ")}`}>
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
            {[b.guardrails, b.evals, b.observability].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </div>
        <div className="notes">
          {s.notes.map((note, i) => (
            <div className="note reveal" key={noteTitles[i]}>
              <h3>{noteTitles[i]}</h3>
              <p>{note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
