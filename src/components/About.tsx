"use client";

import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import { sectionIndex } from "@/components/SectionHead";

export default function About() {
  const { d } = useLanguage();
  const s = d.s1;

  // A luz âmbar do retrato acompanha o cursor, como o orbe do hero.
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const b = el.getBoundingClientRect();
    el.style.setProperty("--gx", `${((e.clientX - b.left) / b.width) * 100}%`);
    el.style.setProperty("--gy", `${((e.clientY - b.top) / b.height) * 100}%`);
  };

  return (
    <section className="sec" id="sobre">
      <div className="wrap about">
        <div className="about-text reveal">
          <p className="eyebrow">{`// ${sectionIndex("sobre")} · ${d.nav.sections.sobre}`}</p>
          {s.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <ul className="feats">
            {s.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <figure className="photo reveal" onPointerMove={onMove}>
          <Image src="/portrait.jpg" alt={s.photoAlt} fill sizes="(max-width: 900px) 340px, 420px" />
          <figcaption>{s.photoNote}</figcaption>
        </figure>
      </div>
    </section>
  );
}
