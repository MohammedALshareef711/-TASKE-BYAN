"use client";

import React, { useEffect, useState } from "react";
import { deleteDocument, listDocuments, uploadDocument, type IndexedDocument } from "@/lib/documents-api";

export function DocumentsPanel() {
  const [rows, setRows] = useState<IndexedDocument[] | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setBusy(true);
    listDocuments().then(items => {
      if (active) setRows(items);
    }).catch(reason => {
      if (active) setError(reason instanceof SyntaxError ? "تعذر قراءة قائمة المستندات." : reason.message);
    }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [revision]);

  async function update(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
      setRevision(value => value + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "تعذر تحديث المستندات.");
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border bg-white p-4" aria-label="المستندات واللوائح">
      <h2 className="font-bold">المستندات واللوائح</h2>
      <label className="block">رفع مستند (TXT أو DOCX)
        <input type="file" accept=".txt,.docx" disabled={busy} className="mt-2 block w-full" onChange={event => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (!file) return;
          if (!/\.(txt|docx)$/i.test(file.name)) {
            setError("اختر ملفاً بصيغة TXT أو DOCX.");
            return;
          }
          void update(() => uploadDocument(file));
        }} />
      </label>
      {busy && <p role="status">جارٍ معالجة الطلب…</p>}
      {error && <p role="alert">{error} <button disabled={busy} onClick={() => { setError(""); setRevision(value => value + 1); }}>تحديث القائمة</button></p>}
      {rows?.length === 0 && <p>لا توجد مستندات مفهرسة.</p>}
      <ul className="divide-y">{rows?.map(row => (
        <li key={row.doc_id} className="flex items-center justify-between gap-3 py-2">
          <span className="min-w-0 break-words">{row.doc_title} {row.status && <small>({row.status})</small>}</span>
          <button disabled={busy} aria-label={"حذف " + row.doc_title} className="text-red-700"
            onClick={() => { if (window.confirm("حذف «" + row.doc_title + "»؟")) void update(() => deleteDocument(row.doc_id)); }}>حذف</button>
        </li>
      ))}</ul>
    </section>
  );
}
