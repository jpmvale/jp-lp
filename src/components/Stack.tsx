"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { CHARACTERISTICS } from "@/lib/record";
import SectionHead from "@/components/SectionHead";

export default function Stack() {
  const { d } = useLanguage();
  const s = d.s3;
  const rows = [
    ...CHARACTERISTICS.map((c) => ({ label: s.rows[c.id], values: c.values })),
    { label: s.languagesRow, values: s.languagesValue },
  ];

  return (
    <section className="sec sec-tight" id="stack">
      <div className="wrap">
        <SectionHead className="reveal" id="stack" headline={s.headline} lead={s.lead} />
        <div className="stack">
          {rows.map((r) => (
            <div className="stack-row reveal" key={r.label}>
              <h3>{r.label}</h3>
              <div className="stack-vals">
                {r.values.map((v) => (
                  <span key={v}>{v}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
