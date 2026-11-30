"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { sectionIndex } from "@/components/SectionHead";

export default function About() {
  const { d } = useLanguage();
  const s = d.s1;

  return (
    <section className="sec" id="sobre">
      <div className="wrap">
        <p className="eyebrow">{`// ${sectionIndex("sobre")} · ${d.nav.sections.sobre}`}</p>
        <div className="about">
          <div className="about-text reveal">
            {s.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <ul className="feats reveal">
            {s.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
