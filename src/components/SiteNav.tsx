"use client";

import { useEffect, useState } from "react";
import { LANGUAGES, useLanguage } from "@/contexts/LanguageContext";
import { SECTIONS } from "@/lib/record";
import { sectionIndex } from "@/components/SectionHead";
import { evento } from "@/lib/pulso";

export default function SiteNav() {
  const { d, language, setLanguage } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a className="skip" href="#conteudo">
        {d.nav.skip}
      </a>
      <header className="nav" data-scrolled={scrolled || open}>
        <div className="wrap nav-in">
          <a className="nav-logo" href="#" aria-label="João Pedro Vale">
            jpvale<i>._</i>
          </a>
          <button
            className="nav-menu"
            type="button"
            aria-expanded={open}
            aria-controls="nav-links"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? d.nav.close : d.nav.menu}
          </button>
          <nav className="nav-links" id="nav-links" aria-label={d.nav.label} data-open={open}>
            {SECTIONS.map((id) => (
              <a
                key={id}
                className="nav-link"
                href={`#${id}`}
                onClick={() => setOpen(false)}
                {...evento("menu", { secao: id })}
              >
                {"// "}
                {d.nav.sections[id]}
                <sup>{sectionIndex(id)}</sup>
              </a>
            ))}
            <div className="langs" role="group" aria-label={d.nav.languageLabel}>
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  lang={l.htmlLang}
                  aria-pressed={language === l.code}
                  onClick={() => setLanguage(l.code)}
                  {...(language !== l.code && evento("idioma", { idioma: l.code }))}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
