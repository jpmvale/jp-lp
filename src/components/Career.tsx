"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ROLES, type Role } from "@/lib/record";
import SectionHead from "@/components/SectionHead";
import { evento } from "@/lib/pulso";

/** "2024-05" → "05/2024" */
const month = (ym: string) => {
  const [y, m] = ym.split("-");
  return `${m}/${y}`;
};

/** A partir dessa proporção o logo já é o nome escrito, então o texto ao lado só repetiria. */
const WORDMARK_ASPECT = 2.5;
const isWordmark = (role: Role) => (role.logo?.aspect ?? 0) >= WORDMARK_ASPECT;

function OrgMark({ role }: { role: Role }) {
  if (!role.logo) return <span className="org-txt">{role.initials}</span>;
  const height = isWordmark(role) ? 18 : 20;
  return (
    <span
      className="org"
      aria-hidden="true"
      style={
        {
          "--m": `url(${role.logo.src})`,
          width: `${Math.round(role.logo.aspect * height)}px`,
          height: `${height}px`,
        } as React.CSSProperties
      }
    />
  );
}

export default function Career() {
  const { d } = useLanguage();
  const s = d.s4;
  const listRef = useRef<HTMLOListElement>(null);
  // A posição atual começa aberta; as outras, fechadas.
  const [open, setOpen] = useState<Set<string>>(() => new Set([ROLES[0].id]));

  // A linha da trajetória se preenche conforme a leitura avança.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = list.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      list.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section className="sec" id="trajetoria">
      <div className="wrap career">
        <SectionHead className="career-head" id="trajetoria" headline={s.headline} lead={s.lead} />
        <ol className="tl" ref={listRef}>
          {ROLES.map((role, i) => {
            const copy = s.roles[role.id];
            const isOpen = open.has(role.id);
            const panelId = `cargo-${role.id}`;
            return (
              <li className="tl-item" key={role.id} data-current={i === 0 && role.to === null}>
                <button
                  className="tl-btn"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(role.id)}
                  {...(!isOpen && evento("cargo", { cargo: role.id }))}
                >
                  <span className="tl-when">
                    {month(role.from)} – {role.to ? month(role.to) : s.present}
                  </span>
                  <span className="tl-who">
                    <OrgMark role={role} />
                    <span className={isWordmark(role) ? "sr" : undefined}>{role.company}</span>
                    <span className="tl-plus" aria-hidden="true">
                      +
                    </span>
                  </span>
                  <span className="tl-what">{copy.title}</span>
                </button>
                <div className="tl-panel" id={panelId} hidden={!isOpen}>
                  <p>{copy.summary}</p>
                  <div className="chips">
                    {role.tech.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
