"use client";

import { useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { CHANNELS, PROFILE, PROJECTS, ROLES } from "@/lib/record";
import OrbitScene from "@/components/OrbitScene";

const NAME_LINES = ["João Pedro", "Vale"];
const cv = CHANNELS.find((c) => c.id === "cv")!;

export default function Hero() {
  const { d } = useLanguage();
  const h = d.hero;
  const ref = useRef<HTMLElement>(null);

  // Cada letra sobe com um atraso pequeno; a contagem segue pelas duas linhas.
  let letter = 0;

  return (
    <section className="hero" ref={ref} aria-label="João Pedro Vale">
      <div className="hero-glow" aria-hidden="true" />
      <OrbitScene hostRef={ref} />
      <div className="hero-in">
        <div className="wrap">
          <p className="hero-kicker">{`// ${h.kicker}`}</p>
          <h1 className="hero-name" aria-label="João Pedro Vale">
            {NAME_LINES.map((line) => (
              <span className="ln" key={line} aria-hidden="true">
                {[...line].map((ch, i) => (
                  <span className="ch" key={i} style={{ animationDelay: `${120 + letter++ * 35}ms` }}>
                    {ch === " " ? " " : ch}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero-facts">
            <span>
              <strong>{ROLES.length}</strong> {h.facts.roles}
            </span>
            <span>
              <strong>{PROJECTS.length}</strong> {h.facts.products}
            </span>
            <span>
              {PROFILE.location} · {h.facts.remote}
            </span>
          </p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="#contato">
              {h.contact} →
            </a>
            <a className="btn btn-ghost" href={cv.href} target="_blank" rel="noopener">
              {h.downloadCv} ↓
            </a>
            <a className="btn btn-ghost" href="#projetos">
              {h.seeProjects}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
