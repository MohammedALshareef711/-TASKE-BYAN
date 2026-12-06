import { getStoredToken } from "./auth";
import { getApiBaseUrl } from "./chat/sse-client";

export interface IndexedDocument {
  doc_id: string;
  doc_title: string;
  status?: string;
}

async function request(path: string, init?: RequestInit) {
  const token = getStoredToken();
  const response = await fetch(getApiBaseUrl() + "/api/v1/documents" + path, {
    ...init,
    cache: "no-store",
    headers: token ? { Authorization: "Bearer " + token } : {},
  }).catch(() => { throw new Error("تعذر الاتصال بخدمة المستندات."); });
  if (!response.ok) {
    if (response.status === 401) throw new Error("يرجى تسجيل الدخول لإدارة المستندات.");
    if (response.status === 403) throw new Error("صلاحيتك لا تسمح بهذه العملية.");
    throw new Error("تعذر إتمام الطلب لدى خدمة المستندات (" + response.status + ").");
  }
  return response;
}

export async function listDocuments(): Promise<IndexedDocument[]> {
  const response = await request("");
  const data = await response.json();
  const rows = Array.isArray(data) ? data : data?.documents;
  if (!Array.isArray(rows) || !rows.every(row => typeof row?.doc_id === "string" && typeof row?.doc_title === "string")) {
    throw new Error("تعذر قراءة قائمة المستندات.");
  }
  return rows;
}

export async function uploadDocument(file: File) {
  const body = new FormData();
  body.append("file", file);
  await request("/upload", { method: "POST", body });
}

export async function deleteDocument(id: string) {
  await request("/" + encodeURIComponent(id), { method: "DELETE" });
}
