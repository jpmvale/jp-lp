"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { SECTIONS } from "@/lib/record";
import { PULSO_DOMAINS, PULSO_SCRIPT, PULSO_WEBSITE, registrar } from "@/lib/pulso";

/**
 * Carrega o Umami e registra até onde o visitante rolou: um evento `secao` na primeira vez
 * que cada seção entra nos dois terços de cima da tela. Os cliques não passam por aqui: vão
 * pelos atributos de `evento()`, direto no link ou botão.
 *
 * O script chega depois da página (afterInteractive, sem atrasar a hero). Quem chega por um
 * link com âncora já vê uma seção antes dele: essas ficam na fila e saem quando ele carrega.
 */
export default function Pulso() {
  const fila = useRef<string[]>([]);

  useEffect(() => {
    const vistas = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id;
          if (!e.isIntersecting || vistas.has(id)) continue;
          vistas.add(id);
          io.unobserve(e.target);
          if (window.umami) registrar("secao", { secao: id });
          else fila.current.push(id);
        }
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    for (const id of SECTIONS) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  const esvaziar = () => {
    for (const id of fila.current.splice(0)) registrar("secao", { secao: id });
  };

  return (
    <Script
      src={PULSO_SCRIPT}
      strategy="afterInteractive"
      data-website-id={PULSO_WEBSITE}
      data-domains={PULSO_DOMAINS}
      // Quem chega por /#projetos visitou a mesma página que quem chega por /.
      data-exclude-hash="true"
      onReady={esvaziar}
    />
  );
}
