"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import { useEffect, useState } from "react";
import { useLanguage } from "../../../components/language-provider";
import { ClipboardList, PackagePlus, RefreshCw, ShieldCheck } from "lucide-react";

type Product = { id: string; name: string; sku: string; stockQuantity: number };
type Movement = { id: string; productId: string; productName: string; sku: string; quantityChange: number; stockAfter: number; reason: string; note?: string; createdAt: string };
type Order = { id: string; orderNumber: string; customerName: string; customerEmail?: string; customerPhone?: string; shippingRecipientName?: string | null; shippingPhone?: string | null; shippingAddressLine1?: string | null; shippingCity?: string | null; shippingCountry?: string | null; status: string; paymentStatus: string; currency: string; total: number; createdAt: string; items: { productName: string; sku: string; quantity: number; lineTotal: number }[] };
const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");

export default function AdminOperationsPage() {
 const { language } = useLanguage(); const ar = language === "ar";
 const [key,setKey] = useState(""); const [ready,setReady] = useState(false); const [products,setProducts] = useState<Product[]>([]);
 const [movements,setMovements] = useState<Movement[]>([]); const [orders,setOrders] = useState<Order[]>([]);
 const [productId,setProductId] = useState(""); const [change,setChange] = useState("1"); const [reason,setReason] = useState("Restock"); const [note,setNote] = useState("");
 const [error,setError] = useState(""); const [busy,setBusy] = useState(false);
 async function load(k = key) {
  if (!k) return;
  setBusy(true); setError("");
  try {
   const h={"X-Admin-Key":k};
   const [p,m,o]=await Promise.all([
    adminFetch(`${API}/api/v1/admin/products`,{headers:h,cache:"no-store"}),
    adminFetch(`${API}/api/v1/admin/inventory/movements`,{headers:h,cache:"no-store"}),
    adminFetch(`${API}/api/v1/admin/orders`,{headers:h,cache:"no-store"})
   ]);
   if([p,m,o].some(r=>r.status===401)) throw new Error(ar?"مفتاح الإدارة غير صحيح.":"Invalid admin key.");
   if(!p.ok||!m.ok||!o.ok) throw new Error(ar?"تعذر تحميل بيانات العمليات.":"Unable to load operations data.");
   setProducts(await p.json()); setMovements(await m.json()); setOrders(await o.json()); setReady(true); sessionStorage.setItem("sport-store-admin-key",k);
  } catch(e) {setReady(false);setError(e instanceof Error?e.message:"Request failed");} finally {setBusy(false);}
 }
 // Restore the admin credential saved by the product-management login and load this page automatically.
 useEffect(()=>{const saved=getAdminSession();if(saved){setKey(saved);void load(saved);}},[]);
 async function adjust() {
  setBusy(true);setError("");
  try {
   const r=await adminFetch(`${API}/api/v1/admin/inventory/adjustments`,{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Key":key},body:JSON.stringify({productId,quantityChange:Number(change),reason,note})});
   if(!r.ok){const b=await r.json().catch(()=>({}));throw new Error(b.message||"Adjustment failed");}
   await load();setNote("");
  } catch(e){setError(e instanceof Error?e.message:"Adjustment failed");}finally{setBusy(false);}
 }
 async function updateOrder(id:string,status:string) {
  setBusy(true);setError("");
  try {
   const r=await adminFetch(`${API}/api/v1/admin/orders/${id}/status`,{method:"PUT",headers:{"Content-Type":"application/json","X-Admin-Key":key},body:JSON.stringify({status})});
   if(!r.ok)throw new Error(ar?"تعذر تحديث حالة الطلب.":"Could not update order status.");
   await load();
  } catch(e){setError(e instanceof Error?e.message:"Update failed");}finally{setBusy(false);}
 }
 return <main className="min-h-screen bg-[#f5f5f2]"><div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
  <p className="text-[10px] font-black uppercase tracking-[.22em] text-[#719b3f]">SPORT STORE / OPERATIONS</p><h1 className="mt-3 text-4xl font-black tracking-[-.07em]">{ar?"المخزون والطلبات":"Inventory & orders"}</h1>
  {!ready && !getAdminSession() ?<section className="mt-8 max-w-lg rounded-3xl border border-black/10 bg-white p-7"><ShieldCheck size={22}/><p className="mt-3 text-sm text-black/55">{ar?"أدخل مفتاح الإدارة المستخدم في لوحة المنتجات.":"Enter the admin key used by product management."}</p><input type="password" value={key} onChange={e=>setKey(e.target.value)} className="mt-4 h-12 w-full rounded-xl border border-black/10 px-4 text-sm" placeholder="Admin API key"/><button onClick={()=>void load(key)} disabled={!key||busy} className="mt-3 h-12 w-full rounded-xl bg-[#101010] text-sm font-bold text-white">{ar?"دخول":"Sign in"}</button></section>
  :<><div className="mt-8 grid gap-6 xl:grid-cols-[380px_1fr]"><section className="rounded-3xl border border-black/10 bg-white p-6"><div className="flex items-center gap-2"><PackagePlus size={19}/><h2 className="font-black">{ar?"تعديل المخزون":"Adjust stock"}</h2></div><label className="mt-5 block text-xs font-bold">{ar?"المنتج":"Product"}<select value={productId} onChange={e=>setProductId(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3">{products.map(p=><option key={p.id} value={p.id}>{p.name} ({p.sku}) · {p.stockQuantity}</option>)}</select></label><label className="mt-4 block text-xs font-bold">{ar?"تغيير الكمية (+/-)":"Quantity change (+/-)"}<input type="number" value={change} onChange={e=>setChange(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3"/></label><label className="mt-4 block text-xs font-bold">{ar?"سبب التعديل":"Reason"}<select value={reason} onChange={e=>setReason(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3"><option value="Restock">Restock</option><option value="Correction">Correction</option><option value="Damaged">Damaged</option><option value="Return">Return</option><option value="Other">Other</option></select></label><label className="mt-4 block text-xs font-bold">{ar?"ملاحظة":"Note"}<textarea value={note} onChange={e=>setNote(e.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-black/10 p-3"/></label><button onClick={adjust} disabled={!productId||!Number(change)||busy} className="mt-4 h-11 w-full rounded-xl bg-[#101010] text-sm font-bold text-white">{ar?"تسجيل التعديل":"Record adjustment"}</button></section>
  <section className="rounded-3xl border border-black/10 bg-white p-6"><div className="flex items-center justify-between"><h2 className="font-black">{ar?"سجل حركة المخزون":"Inventory movement history"}</h2><button onClick={()=>void load()} className="rounded-lg border border-black/10 p-2"><RefreshCw size={15}/></button></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead className="border-b border-black/10 text-black/45"><tr><th className="py-3">Product</th><th>Change</th><th>After</th><th>Reason</th><th>Date</th></tr></thead><tbody>{movements.map(m=><tr key={m.id} className="border-b border-black/5"><td className="py-3 font-bold">{m.productName}<div className="text-[10px] font-normal text-black/40">{m.sku}</div></td><td className={m.quantityChange>0?"text-green-700":"text-red-600"}>{m.quantityChange>0?"+":""}{m.quantityChange}</td><td>{m.stockAfter}</td><td>{m.reason}</td><td>{new Date(m.createdAt).toLocaleString(ar?"ar":"en")}</td></tr>)}</tbody></table>{movements.length===0&&<p className="py-8 text-center text-black/45">{ar?"لا توجد حركات مسجلة بعد.":"No inventory movements recorded yet."}</p>}</div></section></div>
  <section className="mt-6 rounded-3xl border border-black/10 bg-white p-6"><div className="flex items-center gap-2"><ClipboardList size={19}/><h2 className="font-black">{ar?"إدارة الطلبات":"Order management"}</h2></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="border-b border-black/10 text-black/45"><tr><th className="py-3">Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id} className="border-b border-black/5"><td className="py-3 font-bold">{o.orderNumber}<div className="text-[10px] font-normal text-black/40">{new Date(o.createdAt).toLocaleDateString()}</div></td><td>{o.customerName}<div className="text-[10px] text-black/40">{o.customerEmail||o.customerPhone||""}</div><div className="mt-1 max-w-[220px] text-[10px] text-black/45">{[o.shippingRecipientName,o.shippingPhone,o.shippingAddressLine1,o.shippingCity,o.shippingCountry].filter(Boolean).join(" · ")}</div></td><td>{o.items.length}</td><td>{o.total.toFixed(2)} {o.currency}</td><td>{o.paymentStatus}</td><td><select value={o.status} onChange={e=>updateOrder(o.id,e.target.value)} className="rounded-lg border border-black/10 p-2"><option>Pending</option><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select></td></tr>)}</tbody></table>{orders.length===0&&<p className="py-10 text-center text-sm text-black/45">{ar?"لا توجد طلبات حتى الآن. ستظهر هنا بعد ربط إتمام الشراء.":"No orders yet. Orders will appear here once checkout is connected."}</p>}</div></section></>}
  {error&&<p role="alert" className="mt-5 rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">{error}</p>}
  <p className="mt-8 text-[11px] text-black/45">{ar?"الدفع ما زال معطلاً؛ حالة الدفع الافتراضية للطلبات المستقبلية PendingPayment.":"Payments remain disabled; new orders will default to PendingPayment."}</p>
 </div></main>;
}
