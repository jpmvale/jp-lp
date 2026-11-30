"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export default function SiteFooter() {
  const { d } = useLanguage();
  return (
    <footer className="foot">
      <div className="wrap">
        <span>
          © {new Date().getFullYear()} · {d.footer.madeBy}
        </span>
        <a href="#">{d.footer.top} ↑</a>
      </div>
    </footer>
  );
}
