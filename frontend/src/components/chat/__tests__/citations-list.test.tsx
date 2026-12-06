import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CitationsList } from "../CitationsList";

describe("CitationsList", () => {
  it("hides empty or absent sources", () => {
    expect(renderToStaticMarkup(<CitationsList />)).toBe("");
    expect(renderToStaticMarkup(<CitationsList citations={[]} />)).toBe("");
  });

  it("renders RTL disclosures with optional source metadata", () => {
    const source = { doc_id: "a", doc_title: "لائحة القبول", excerpt: "نص المادة" };
    const html = renderToStaticMarkup(<CitationsList citations={[source, { ...source, section: "المادة الرابعة", page: 4 }]} />);
    expect(html.match(/<details/g)).toHaveLength(2);
    for (const value of ['dir="rtl"', "لائحة القبول", "المادة الرابعة", "صفحة 4", "نص المادة"]) expect(html).toContain(value);
    expect(html.match(/صفحة/g)).toHaveLength(1);
  });
});
