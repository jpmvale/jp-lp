"use client";

import Image from "next/image";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { PROJECTS, type Project, type ProjectCategory } from "@/lib/record";
import SectionHead from "@/components/SectionHead";

type Filter = "all" | ProjectCategory;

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
        {project.url && (
          <span className="cover-live">
            <span className="dot-live" />
            {s.live}
          </span>
        )}
      </div>
      <div className="card-body">
        <h3>{project.name}</h3>
        <p>{copy.summary}</p>
        <button className="more" type="button" aria-expanded={open} aria-controls={noteId} onClick={() => setOpen((o) => !o)}>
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
            <a href={project.url} target="_blank" rel="noopener">
              {host(project.url)} ↗
            </a>
          )}
          {project.repo ? (
            <a href={project.repo} target="_blank" rel="noopener">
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
  const filters: Filter[] = ["all", "product", "game"];
  const shown = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <section className="sec" id="projetos">
      <div className="wrap">
        <SectionHead className="reveal" id="projetos" headline={s.headline} lead={s.lead} />
        <div className="filters" role="group" aria-label={s.filterLabel}>
          {filters.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {s.filters[f]}
              <sup>{count(f)}</sup>
            </button>
          ))}
        </div>
        <div className="grid">
          {shown.map((p) => (
            <Card key={p.id} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
