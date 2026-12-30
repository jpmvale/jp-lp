import { useCallback, useEffect, useRef, useState } from "react";
import type { ProjectId } from "@/lib/record";

/** Atravessar a grade com o mouse não troca de vídeo a cada card: ele precisa parar em um. */
const ESPERA_HOVER = 120;
/** Quanto da capa precisa estar na tela para o vídeo dela contar como visível. */
const MINIMO_VISIVEL = 0.5;

const temMouse = () => window.matchMedia("(hover: hover)").matches;

function autoplayPermitido() {
  const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !rede?.saveData;
}

/**
 * Escolhe o único card cujo vídeo está em exibição. Com mouse (ou teclado), é o último em que
 * o leitor parou; no toque, o mais perto do meio da tela. Nos dois casos, uma capa que saiu da
 * tela perde a vez, e sem nenhuma à vista nada toca.
 *
 * `lista` identifica os cards mostrados: ao mudar (página, filtro), a escolha é refeita.
 */
export function useVideoDaVez(lista: string) {
  const capas = useRef(new Map<ProjectId, HTMLElement>());
  const [ativo, setAtivo] = useState<ProjectId | null>(null);
  // Desligado no servidor: só o navegador sabe se o leitor aceita movimento.
  const [ligado, setLigado] = useState(false);
  const espera = useRef(0);

  useEffect(() => setLigado(autoplayPermitido()), []);

  useEffect(() => {
    let quadro = 0;
    const escolher = () => {
      quadro = 0;
      const meio = window.innerHeight / 2;
      const visiveis = [...capas.current].flatMap(([id, el]) => {
        const b = el.getBoundingClientRect();
        const dentro = Math.min(b.bottom, window.innerHeight) - Math.max(b.top, 0);
        return dentro >= b.height * MINIMO_VISIVEL ? [{ id, distancia: Math.abs((b.top + b.bottom) / 2 - meio) }] : [];
      });
      setAtivo((atual) => {
        if (temMouse() && visiveis.some((v) => v.id === atual)) return atual;
        // No empate (duas colunas), fica o primeiro da ordem de leitura.
        return visiveis.reduce<(typeof visiveis)[number] | null>(
          (melhor, v) => (!melhor || v.distancia < melhor.distancia - 1 ? v : melhor),
          null,
        )?.id ?? null;
      });
    };
    const agendar = () => {
      quadro ||= requestAnimationFrame(escolher);
    };
    agendar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      cancelAnimationFrame(quadro);
      window.clearTimeout(espera.current);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
    };
  }, [lista]);

  const registrarCapa = useCallback((id: ProjectId, el: HTMLElement | null) => {
    if (el) capas.current.set(id, el);
    else capas.current.delete(id);
  }, []);

  const apontar = (id: ProjectId) => {
    window.clearTimeout(espera.current);
    espera.current = window.setTimeout(() => setAtivo(id), ESPERA_HOVER);
  };
  const sair = () => window.clearTimeout(espera.current);
  const focar = (id: ProjectId) => {
    if (temMouse()) setAtivo(id);
  };
  /** O botão da capa: pausa o vídeo da vez, ou passa a vez para este e toca. */
  const alternar = (id: ProjectId) => {
    setLigado(!(ligado && ativo === id));
    setAtivo(id);
  };
  const bloqueado = useCallback(() => setLigado(false), []);

  return { ativo, ligado, registrarCapa, apontar, sair, focar, alternar, bloqueado };
}
