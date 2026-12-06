"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import { useEffect, useState } from "react";
import { useLanguage } from "../../../components/language-provider";
import { History, RefreshCw } from "lucide-react";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
type Audit = { id: string; actorEmail: string; action: string; httpMethod: string; path: string; statusCode: number; ipAddress?: string | null; createdAt: string };

export default function AdminAuditLogsPage() {
  const { language } = useLanguage(); const ar = language === "ar";
  const [rows, setRows] = useState<Audit[]>([]); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function load() {
    const token = getAdminSession();
    if (!token) return;
    setBusy(true); setError("");
    try {
      const response = await adminFetch(`${API}/api/v1/admin/audit-logs?take=300`, { headers: { "X-Admin-Key": token }, cache: "no-store" });
      if (!response.ok) throw new Error(ar ? "تعذر تحميل سجل العمليات." : "Unable to load activity log.");
      setRows(await response.json());
    } catch (e) { setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load(); }, []);
  return <main className="min-h-screen bg-[#f5f5f2] px-5 py-8 sm:px-8"><div className="mx-auto max-w-6xl">
    <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / AUDIT</p><h1 className="mt-3 text-3xl font-black">{ar ? "سجل العمليات" : "Activity log"}</h1><p className="mt-2 text-sm text-black/50">{ar ? "سجل محفوظ في قاعدة البيانات لكل عمليات التعديل التي تتم من لوحة الإدارة." : "Database-backed record of write operations performed through the admin API."}</p></div><button onClick={() => void load()} disabled={busy} className="flex h-10 items-center gap-2 rounded-xl border border-black/10 bg-white px-3 text-xs font-bold"><RefreshCw size={15}/>{ar ? "تحديث" : "Refresh"}</button></div>
    {error && <p role="alert" className="mt-4 rounded-xl bg-white p-3 text-sm text-red-600">{error}</p>}
    <section className="mt-7 overflow-x-auto rounded-3xl border border-black/10 bg-white p-5 sm:p-7"><div className="mb-4 flex items-center gap-2"><History size={18}/><h2 className="font-black">{ar ? "آخر العمليات" : "Recent activity"}</h2><span className="ms-auto text-xs text-black/45">{rows.length}</span></div>
      <table className="w-full min-w-[760px] text-left text-xs"><thead className="border-b border-black/10 text-black/45"><tr><th className="py-3">{ar ? "المستخدم" : "Actor"}</th><th>{ar ? "العملية" : "Action"}</th><th>HTTP</th><th>{ar ? "المسار" : "Path"}</th><th>{ar ? "النتيجة" : "Result"}</th><th>{ar ? "التاريخ" : "Date"}</th></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-b border-black/5"><td className="py-4 font-semibold">{row.actorEmail}</td><td>{row.action}</td><td><span className="rounded bg-black/5 px-2 py-1">{row.httpMethod}</span></td><td className="max-w-[240px] truncate">{row.path}</td><td><span className={row.statusCode >= 400 ? "text-red-600" : "text-green-700"}>{row.statusCode}</span></td><td>{new Date(row.createdAt).toLocaleString(ar ? "ar" : "en")}</td></tr>)}</tbody></table>
      {rows.length === 0 && <p className="py-10 text-center text-sm text-black/40">{ar ? "لا توجد عمليات مسجلة بعد." : "No activity recorded yet."}</p>}
    </section>
  </div></main>;
}
