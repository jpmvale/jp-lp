"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { CHANNELS, PROFILE } from "@/lib/record";
import { sectionIndex } from "@/components/SectionHead";
import { evento } from "@/lib/pulso";

const email = CHANNELS.find((c) => c.id === "email")!;

export default function Contact() {
  const { d } = useLanguage();
  const s = d.s5;
  const mailRef = useRef<HTMLAnchorElement>(null);
  const [state, setState] = useState<"idle" | "copied" | "selected">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email.value);
      setState("copied");
    } catch {
      // Sem permissão de área de transferência: seleciona o endereço para copiar à mão.
      const node = mailRef.current;
      if (node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setState("selected");
    }
    window.setTimeout(() => setState("idle"), 1600);
  };

  return (
    <section className="contact" id="contato">
      <div className="wrap" style={{ position: "relative" }}>
        <p className="eyebrow">{`// ${sectionIndex("contato")} · ${d.nav.sections.contato}`}</p>
        <h2 className="big">{s.headline}</h2>
        <p className="lead">{s.lead}</p>
        <div className="mail">
          <a href={email.href} ref={mailRef} {...evento("contato", { canal: "email" })}>
            {email.value}
          </a>
          <button className="copy" type="button" onClick={copy} aria-live="polite" {...evento("contato", { canal: "copiar-email" })}>
            {state === "copied" ? s.copied : state === "selected" ? s.copyFallback : s.copy}
          </button>
        </div>
        <div className="channels">
          {CHANNELS.filter((c) => c.id !== "email").map((c) => (
            <a key={c.id} href={c.href} target="_blank" rel="noopener" {...evento("contato", { canal: c.id })}>
              <small>{s.channels[c.id]}</small>
              <span>{c.value} ↗</span>
            </a>
          ))}
        </div>
        <p className="avail">
          <span className="dot-live" />
          {PROFILE.location} · {s.availabilityNote}
        </p>
      </div>
    </section>
  );
}
