import React from "react";
import type { CitationItem } from "@/types";

export function CitationsList({ citations }: { citations?: CitationItem[] }) {
  if (!citations?.length) return null;
  return (
    <section dir="rtl" aria-label="المصادر المرجعية" className="my-3 space-y-2 text-start">
      <h3 className="text-sm font-semibold">المصادر المرجعية</h3>
      {citations.map((source, index) => (
        <details key={source.doc_id + ":" + index} className="rounded-lg border border-slate-200 bg-white p-3 [overflow-wrap:anywhere]">
          <summary className="cursor-pointer text-sm font-semibold">
            <bdi>{source.doc_title}</bdi>
            {source.section && <> · <bdi>{source.section}</bdi></>}
            {source.page != null && <> · صفحة {source.page}</>}
          </summary>
          <blockquote className="mt-2 whitespace-pre-wrap border-s-2 border-teal-600 ps-3 text-sm">{source.excerpt}</blockquote>
        </details>
      ))}
    </section>
  );
}
