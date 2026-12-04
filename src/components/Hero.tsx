"use client";

import { useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { CHANNELS, ROLES } from "@/lib/record";
import OrbitScene from "@/components/OrbitScene";
import { evento } from "@/lib/pulso";

const NAME_LINES = ["João Pedro", "Vale"];
const cv = CHANNELS.find((c) => c.id === "cv")!;

/** Anos completos desde o início da primeira posição (ROLES vem da mais nova para a mais antiga). */
function yearsOfExperience(now = new Date()) {
  const [y, m] = ROLES[ROLES.length - 1].from.split("-").map(Number);
  const months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
  return Math.floor(months / 12);
}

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
              {/* Conta do primeiro trabalho até hoje; o HTML estático pode ter sido gerado num ano anterior. */}
              <strong suppressHydrationWarning>{yearsOfExperience()}</strong> {h.experience}
            </span>
          </p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="#contato" {...evento("cta", { alvo: "contato" })}>
              {h.contact} →
            </a>
            <a className="btn btn-ghost" href={cv.href} target="_blank" rel="noopener" {...evento("cta", { alvo: "cv" })}>
              {h.downloadCv} ↓
            </a>
            <a className="btn btn-ghost" href="#projetos" {...evento("cta", { alvo: "projetos" })}>
              {h.seeProjects}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
