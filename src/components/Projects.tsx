"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { GAMES_LIBRARY, PROJECTS, type Project, type ProjectCategory } from "@/lib/record";
import SectionHead from "@/components/SectionHead";
import { evento } from "@/lib/pulso";

type Filter = "all" | ProjectCategory;

/** Duas linhas da grade de duas colunas: a seção cabe numa rolagem curta. */
const PER_PAGE = 4;

const host = (url: string) => url.replace(/^https?:\/\//, "");
const count = (f: Filter) => (f === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.category === f).length);

/** Inclina o card na direção do cursor; só em aparelhos com mouse e sem redução de movimento. */
function useTilt() {
  const enabled = () =>
    window.matchMedia("(hover: hover)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      if (!enabled()) return;
      const el = e.currentTarget;
      const b = el.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width;
      const y = (e.clientY - b.top) / b.height;
      el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-4px)`;
      el.style.setProperty("--gx", `${x * 100}%`);
      el.style.setProperty("--gy", `${y * 100}%`);
    },
    onPointerLeave(e: React.PointerEvent<HTMLElement>) {
      e.currentTarget.style.transform = "";
    },
  };
}

function Card({ project }: { project: Project }) {
  const { d } = useLanguage();
  const s = d.sProjects;
  const copy = s.projects[project.id];
  const [open, setOpen] = useState(false);
  const tilt = useTilt();
  const noteId = `nota-${project.id}`;

  return (
    <article className="card" style={{ "--c": project.color } as React.CSSProperties} {...tilt}>
      <div className="cover">
        <Image src={project.logo} alt="" width={84} height={84} unoptimized />
        <span className="cover-tag">{s.category[project.category]}</span>
        {project.url ? (
          <span className="cover-live">
            <span className="dot-live" />
            {s.live}
          </span>
        ) : (
          project.private && (
            <span className="cover-live cover-private">
              <span className="dot-private" />
              {s.private}
            </span>
          )
        )}
      </div>
      <div className="card-body">
        <h3>
          {project.url ? (
            // O link do título cobre o card inteiro (::after): clicar em qualquer ponto abre o
            // produto em outra aba. Botões e links de dentro ficam por cima e seguem funcionando.
            <a
              className="card-link"
              href={project.url}
              target="_blank"
              rel="noopener"
              {...evento("projeto", { projeto: project.id, alvo: "card" })}
            >
              {project.name}
              <span className="sr"> ({s.newTab})</span>
            </a>
          ) : (
            project.name
          )}
        </h3>
        <p>{copy.summary}</p>
        <button
          className="more"
          type="button"
          aria-expanded={open}
          aria-controls={noteId}
          onClick={() => setOpen((o) => !o)}
          // Só ao abrir: o atributo é lido no clique, antes de o estado mudar.
          {...(!open && evento("projeto", { projeto: project.id, alvo: "detalhes" }))}
        >
          {open ? "−" : "+"} {s.howItWorks}
        </button>
        <p className="card-note" id={noteId} hidden={!open}>
          {copy.note}
        </p>
        <div className="chips">
          {project.stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="card-links">
          {project.url && (
            <a href={project.url} target="_blank" rel="noopener" {...evento("projeto", { projeto: project.id, alvo: "site" })}>
              {host(project.url)} ↗
            </a>
          )}
          {project.repo ? (
            <a href={project.repo} target="_blank" rel="noopener" {...evento("projeto", { projeto: project.id, alvo: "codigo" })}>
              {s.source} ↗
            </a>
          ) : (
            <span>{s.privateSource}</span>
          )}
        </div>
      </div>
      <div className="glare" aria-hidden="true" />
    </article>
  );
}

export default function Projects() {
  const { d } = useLanguage();
  const s = d.sProjects;
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const filters: Filter[] = ["all", "product", "game"];
  const shown = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
  const pages = Math.ceil(shown.length / PER_PAGE);
  const visible = shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE);

  const choose = (f: Filter) => {
    setFilter(f);
    setPage(0);
  };

  // Trocar de página com o leitor lá embaixo, no paginador, deixaria a página nova fora
  // da tela: volta o topo da grade para a vista quando ele saiu dela.
  const go = (next: number) => {
    setPage(next);
    const top = gridRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) gridRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <section className="sec" id="projetos">
      <div className="wrap">
        <SectionHead className="reveal" id="projetos" headline={s.headline} lead={s.lead} />
        <div className="filters" role="group" aria-label={s.filterLabel}>
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => choose(f)}
              {...evento("filtro", { filtro: f })}
            >
              {s.filters[f]}
              <sup>{count(f)}</sup>
            </button>
          ))}
        </div>
        {filter !== "product" && (
          <p className="library">
            {s.library.text}{" "}
            <a href={GAMES_LIBRARY} target="_blank" rel="noopener" {...evento("projeto", { projeto: "jogos", alvo: "biblioteca" })}>
              {s.library.link} ↗<span className="sr"> ({s.newTab})</span>
            </a>
          </p>
        )}
        <div className="grid" ref={gridRef}>
          {visible.map((p) => (
            <Card key={p.id} project={p} />
          ))}
        </div>
        {pages > 1 && (
          <nav className="pager" aria-label={s.pager.label}>
            <button type="button" onClick={() => go(page - 1)} disabled={page === 0}>
              ← {s.pager.prev}
            </button>
            <div className="pager-pages">
              {Array.from({ length: pages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-current={i === page ? "page" : undefined}
                  aria-label={`${s.pager.page} ${i + 1} ${s.pager.of} ${pages}`}
                  onClick={() => go(i)}
                >
                  {String(i + 1).padStart(2, "0")}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(page + 1)} disabled={page === pages - 1}>
              {s.pager.next} →
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}
