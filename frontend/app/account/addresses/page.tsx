"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";
import { customerRequest, getCustomerToken } from "../../../lib/customer-session";

type Address = { id: string; recipientName: string; phone: string; addressLine1: string; addressLine2?: string | null; city: string; region?: string | null; postalCode?: string | null; country: string; isDefault: boolean };
type Draft = Omit<Address, "id">;
const empty: Draft = { recipientName: "", phone: "", addressLine1: "", addressLine2: "", city: "", region: "", postalCode: "", country: "", isDefault: false };

export default function CustomerAddressesPage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [rows, setRows] = useState<Address[]>([]);
  const [draft, setDraft] = useState<Draft>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [signedIn, setSignedIn] = useState(false);

  async function load() {
    setBusy(true); setError("");
    try { const data = await customerRequest<Address[]>("/api/v1/account/addresses"); setRows(data); setSignedIn(true); }
    catch (e) { setSignedIn(false); setError(e instanceof Error ? e.message : "Unable to load addresses"); }
    finally { setBusy(false); }
  }
  useEffect(() => { if (getCustomerToken()) void load(); else setError(ar ? "سجل الدخول لإدارة عناوينك." : "Sign in to manage your addresses."); }, []);

  function startEdit(row: Address) {
    setEditing(row.id);
    setDraft({ recipientName: row.recipientName, phone: row.phone, addressLine1: row.addressLine1, addressLine2: row.addressLine2 || "", city: row.city, region: row.region || "", postalCode: row.postalCode || "", country: row.country, isDefault: row.isDefault });
    setError(""); setNotice("");
  }
  function reset() { setEditing(null); setDraft(empty); }

  async function save() {
    setBusy(true); setError(""); setNotice("");
    try {
      await customerRequest<void>(editing ? "/api/v1/account/addresses/" + editing : "/api/v1/account/addresses", { method: editing ? "PUT" : "POST", body: JSON.stringify(draft) });
      setNotice(ar ? "تم حفظ العنوان." : "Address saved."); reset(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save address"); }
    finally { setBusy(false); }
  }
  async function remove(row: Address) {
    if (!window.confirm(ar ? "هل تريد حذف العنوان؟" : "Delete this address?")) return;
    setBusy(true); setError(""); setNotice("");
    try { await customerRequest<void>("/api/v1/account/addresses/" + row.id, { method: "DELETE" }); setNotice(ar ? "تم حذف العنوان." : "Address deleted."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to delete address"); }
    finally { setBusy(false); }
  }

  const input = (label: string, key: keyof Draft, required = false) => <label className="block text-xs font-bold">{label}{required && " *"}<input required={required} value={String(draft[key] ?? "")} onChange={e => setDraft(x => ({ ...x, [key]: e.target.value }))} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-sm" /></label>;

  return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader /><div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
    <Link href="/account" className="text-xs font-bold underline">{ar ? "العودة إلى حسابي" : "Back to account"}</Link>
    <p className="mt-6 text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / ADDRESSES</p>
    <h1 className="mt-3 text-5xl font-black">{ar ? "عناوين الشحن" : "Shipping addresses"}</h1>
    {!signedIn ? <div className="mt-8 rounded-2xl border border-black/10 bg-white p-7"><p className="text-sm">{error}</p><Link href="/account?next=/account/addresses" className="mt-4 inline-block rounded-full bg-black px-5 py-3 text-xs font-bold text-white">{ar ? "تسجيل الدخول" : "Sign in"}</Link></div> : <div className="mt-8 grid gap-6 lg:grid-cols-[380px_1fr]">
      <section className="h-fit rounded-2xl border border-black/10 bg-white p-6"><h2 className="font-black">{editing ? (ar ? "تعديل العنوان" : "Edit address") : (ar ? "إضافة عنوان جديد" : "Add new address")}</h2><div className="mt-4 grid gap-3">
        {input(ar ? "اسم المستلم" : "Recipient name", "recipientName", true)}
        {input(ar ? "رقم الهاتف" : "Phone number", "phone", true)}
        {input(ar ? "العنوان" : "Address line 1", "addressLine1", true)}
        {input(ar ? "تفاصيل إضافية" : "Address line 2", "addressLine2")}
        {input(ar ? "المدينة" : "City", "city", true)}
        {input(ar ? "المنطقة / المحافظة" : "Region / State", "region")}
        {input(ar ? "الرمز البريدي" : "Postal code", "postalCode")}
        {input(ar ? "الدولة" : "Country", "country", true)}
        <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={draft.isDefault} onChange={e => setDraft(x => ({ ...x, isDefault: e.target.checked }))} />{ar ? "اجعل هذا العنوان افتراضياً" : "Set as default address"}</label>
      </div><button onClick={save} disabled={busy || !draft.recipientName || !draft.phone || !draft.addressLine1 || !draft.city || !draft.country} className="mt-5 h-11 w-full rounded-xl bg-black text-xs font-bold text-white">{busy ? "..." : editing ? (ar ? "حفظ التعديلات" : "Save changes") : (ar ? "حفظ العنوان" : "Save address")}</button>{editing && <button onClick={reset} className="mt-2 h-10 w-full rounded-xl border border-black/10 text-xs font-bold">{ar ? "إلغاء" : "Cancel"}</button>}</section>
      <section className="rounded-2xl border border-black/10 bg-white p-6"><div className="flex items-center justify-between"><h2 className="font-black">{ar ? "العناوين المحفوظة" : "Saved addresses"}</h2><button onClick={() => load()} disabled={busy} className="text-xs font-bold underline">{ar ? "تحديث" : "Refresh"}</button></div>
        <div className="mt-4 space-y-3">{rows.map(row => <article key={row.id} className="rounded-xl border border-black/10 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><b className="text-sm">{row.recipientName}</b>{row.isDefault && <span className="rounded-full bg-[#b7f36b]/40 px-3 py-1 text-[10px] font-bold">{ar ? "افتراضي" : "Default"}</span>}</div><p className="mt-2 text-xs leading-6 text-black/55">{row.phone}<br />{row.addressLine1}{row.addressLine2 ? ", " + row.addressLine2 : ""}<br />{[row.city, row.region, row.postalCode, row.country].filter(Boolean).join(", ")}</p><div className="mt-3 flex gap-2"><button onClick={() => startEdit(row)} className="rounded-lg border border-black/10 px-3 py-2 text-xs font-bold">{ar ? "تعديل" : "Edit"}</button><button onClick={() => remove(row)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600">{ar ? "حذف" : "Delete"}</button></div></article>)}</div>
        {!rows.length && <p className="py-8 text-center text-sm text-black/45">{ar ? "لم تضف عناوين بعد." : "No addresses saved yet."}</p>}
      </section>
    </div>}
    {error && signedIn && <p role="alert" className="mt-5 text-sm text-red-600">{error}</p>}{notice && <p role="status" className="mt-5 text-sm text-green-700">{notice}</p>}
  </div></main>;
}
