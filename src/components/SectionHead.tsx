"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { SECTIONS, type SectionId } from "@/lib/record";

/** Número de ordem da seção, o mesmo que a navegação mostra. */
export const sectionIndex = (id: SectionId) =>
  String(SECTIONS.indexOf(id) + 1).padStart(2, "0");

interface Props {
  id: SectionId;
  headline: string;
  lead?: string | string[];
  className?: string;
}

export default function SectionHead({ id, headline, lead, className = "" }: Props) {
  const { d } = useLanguage();
  const leads = lead === undefined ? [] : Array.isArray(lead) ? lead : [lead];
  return (
    <div className={className}>
      <p className="eyebrow">{`// ${sectionIndex(id)} · ${d.nav.sections[id]}`}</p>
      <h2 className="h2">{headline}</h2>
      {leads.map((p) => (
        <p className="lead" key={p}>
          {p}
        </p>
      ))}
    </div>
  );
}
