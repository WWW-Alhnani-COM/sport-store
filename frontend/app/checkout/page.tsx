"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StorefrontHeader } from "../../components/storefront-header";
import { useLanguage } from "../../components/language-provider";
import { CartLine, clearCart, readCart, syncCustomerCart } from "../../lib/cart";
import { customerRequest, getCustomerToken } from "../../lib/customer-session";

type Profile = { id: string; fullName: string; email: string; phone?: string | null };
type Address = { id: string; recipientName: string; phone: string; addressLine1: string; addressLine2?: string | null; city: string; region?: string | null; postalCode?: string | null; country: string; isDefault: boolean };
type StoreConfig = { defaultCurrency: string; defaultShippingFee: number; freeShippingThreshold?: number | null; shippingNotice?: string | null; shippingNoticeAr?: string | null };

export default function CheckoutPage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [items, setItems] = useState<CartLine[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>({ defaultCurrency: "USD", defaultShippingFee: 0 });
  const [addressId, setAddressId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ orderNumber: string; paymentStatus: string; discountAmount?: number; total?: number } | null>(null);

  useEffect(() => {
    void syncCustomerCart().then(setItems);
    customerRequest<StoreConfig>("/api/v1/storefront/config").then(setStoreConfig).catch(() => undefined);
    if (!getCustomerToken()) return;
    Promise.all([
      customerRequest<Profile>("/api/v1/account/me"),
      customerRequest<Address[]>("/api/v1/account/addresses"),
    ]).then(([customer, rows]) => {
      setProfile(customer);
      setAddresses(rows);
      setAddressId(rows.find(x => x.isDefault)?.id || rows[0]?.id || "");
    }).catch(e => setError(e instanceof Error ? e.message : "Unable to load checkout details"));
  }, []);

  async function applyCoupon() {
    setBusy(true); setCouponMessage("");
    try {
      const result = await customerRequest<{ code: string; discountAmount: number }>("/api/v1/coupons/validate", {
        method: "POST", body: JSON.stringify({ code: couponCode, subtotal }),
      });
      setAppliedCoupon(result.code); setCouponDiscount(result.discountAmount);
      setCouponMessage(ar ? "تم تطبيق رمز الخصم." : "Coupon applied.");
    } catch (e) { setAppliedCoupon(""); setCouponDiscount(0); setCouponMessage(e instanceof Error ? e.message : (ar ? "رمز الخصم غير صالح." : "Invalid coupon.")); }
    finally { setBusy(false); }
  }

  async function submit() {
    if (!addressId) { setError(ar ? "أضف عنوان شحن وحدده قبل تأكيد الطلب." : "Add and select a shipping address before placing the order."); return; }
    setBusy(true); setError("");
    try {
      const result = await customerRequest<{ orderNumber: string; paymentStatus: string; discountAmount: number; total: number }>("/api/v1/checkout", {
        method: "POST",
        body: JSON.stringify({ addressId, couponCode: appliedCoupon || null, items: items.map(x => ({ productId: x.productId, variantId: x.variantId || null, quantity: x.quantity })) }),
      });
      clearCart(); setItems([]); setDone(result);
    } catch (e) { setError(e instanceof Error ? e.message : "Checkout failed"); }
    finally { setBusy(false); }
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const currency = items[0]?.currency || storeConfig.defaultCurrency || "USD";
  const qualifiesForFreeShipping = storeConfig.freeShippingThreshold != null && subtotal >= storeConfig.freeShippingThreshold;
  const shippingFee = qualifiesForFreeShipping ? 0 : storeConfig.defaultShippingFee || 0;
  const total = subtotal + shippingFee - couponDiscount;
  const shippingCurrencyMismatch = shippingFee > 0 && currency.toUpperCase() !== storeConfig.defaultCurrency.toUpperCase();

  return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader /><div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / CHECKOUT</p>
    <h1 className="mt-3 text-5xl font-black tracking-[-.07em]">{ar ? "إتمام الطلب" : "Checkout"}</h1>
    {done ? <section className="mt-8 rounded-3xl border border-black/10 bg-white p-8"><h2 className="text-2xl font-black">{ar ? "تم إنشاء طلبك" : "Order created"}</h2><p className="mt-3 text-sm text-black/55">{ar ? "رقم الطلب" : "Order number"}: <b className="text-black">{done.orderNumber}</b></p><p className="mt-2 text-sm text-black/55">{ar ? "حالة الدفع" : "Payment status"}: <b>{done.paymentStatus}</b></p>{done.discountAmount ? <p className="mt-2 text-sm text-black/55">{ar ? "الخصم" : "Discount"}: <b>{done.discountAmount.toFixed(2)}</b></p> : null}<p className="mt-4 text-xs leading-6 text-black/45">{ar ? "لم يتم خصم أي مبلغ. الدفع الإلكتروني غير مفعّل حالياً." : "No payment was collected. Online payments are disabled."}</p><Link href="/account/orders" className="mt-6 inline-flex rounded-full bg-black px-6 py-3 text-xs font-bold text-white">{ar ? "عرض طلباتي" : "View my orders"}</Link></section>
    : !items.length ? <section className="mt-8 rounded-3xl bg-white p-10 text-center"><h2 className="font-black">{ar ? "السلة فارغة" : "Your cart is empty"}</h2><Link href="/products" className="mt-4 inline-block underline">{ar ? "تصفح المنتجات" : "Browse products"}</Link></section>
    : <section className="mt-8 rounded-3xl border border-black/10 bg-white p-7">
      <h2 className="text-lg font-black">{ar ? "بيانات العميل" : "Customer details"}</h2>
      {profile ? <><p className="mt-4 text-sm font-bold">{profile.fullName}</p><p className="mt-1 text-sm text-black/55">{profile.email}</p><p className="mt-1 text-sm text-black/55">{profile.phone || ""}</p></> : <><p className="mt-3 text-sm text-black/55">{ar ? "يجب تسجيل الدخول قبل إرسال الطلب." : "Sign in before placing your order."}</p><Link href="/account?next=/checkout" className="mt-4 inline-flex rounded-full bg-black px-5 py-3 text-xs font-bold text-white">{ar ? "تسجيل الدخول أو إنشاء حساب" : "Sign in or create account"}</Link></>}
      <div className="my-7 border-t border-black/10" />
      <div className="flex items-center justify-between gap-3"><h2 className="font-black">{ar ? "عنوان الشحن" : "Shipping address"}</h2><Link href="/account/addresses" className="text-xs font-bold underline">{ar ? "إدارة العناوين" : "Manage addresses"}</Link></div>
      {addresses.length ? <select value={addressId} onChange={e => setAddressId(e.target.value)} className="mt-4 h-12 w-full rounded-xl border border-black/10 bg-white px-3 text-sm">{addresses.map(address => <option key={address.id} value={address.id}>{address.recipientName} — {address.addressLine1}, {address.city}, {address.country}{address.isDefault ? (ar ? " (افتراضي)" : " (Default)") : ""}</option>)}</select> : <div className="mt-4 rounded-xl bg-[#f5f5f2] p-4 text-sm text-black/55">{ar ? "لا يوجد عنوان محفوظ. أضف عنواناً للمتابعة." : "No saved address. Add an address to continue."}<Link href="/account/addresses" className="mt-3 block font-bold underline">{ar ? "إضافة عنوان" : "Add address"}</Link></div>}
      <div className="my-7 border-t border-black/10" /><h2 className="font-black">{ar ? "مراجعة المنتجات" : "Review items"}</h2>
      <div className="mt-4 space-y-3">{items.map(item => <div key={item.productId} className="flex justify-between gap-3 text-sm"><span>{ar ? item.nameAr || item.name : item.name}{item.variantName ? " · " + item.variantName : ""} × {item.quantity}</span><b>{(item.price * item.quantity).toFixed(2)} {item.currency}</b></div>)}</div>
      <div className="mt-6 rounded-xl border border-black/10 p-4"><label className="block text-xs font-bold">{ar ? "رمز الخصم" : "Discount code"}<div className="mt-2 flex gap-2"><input value={couponCode} onChange={e => { setCouponCode(e.target.value); setAppliedCoupon(""); setCouponDiscount(0); }} placeholder={ar ? "أدخل الرمز" : "Enter code"} className="h-11 min-w-0 flex-1 rounded-lg border border-black/10 px-3 text-sm"/><button onClick={applyCoupon} disabled={busy || !couponCode.trim()} className="rounded-lg bg-black px-4 text-xs font-bold text-white disabled:opacity-40">{ar ? "تطبيق" : "Apply"}</button></div></label>{couponMessage && <p className="mt-2 text-xs text-[#537d27]">{couponMessage}</p>}</div>
      <div className="mt-6 space-y-3 border-t border-black/10 pt-5 text-sm"><div className="flex justify-between"><span className="text-black/55">{ar ? "المجموع الفرعي" : "Subtotal"}</span><b>{subtotal.toFixed(2)} {currency}</b></div><div className="flex justify-between"><span className="text-black/55">{ar ? "الشحن" : "Shipping"}</span><b>{shippingFee.toFixed(2)} {currency}</b></div>{couponDiscount > 0 && <div className="flex justify-between text-[#537d27]"><span>{ar ? "الخصم" : "Discount"}</span><b>−{couponDiscount.toFixed(2)} {currency}</b></div>}{qualifiesForFreeShipping && <p className="text-xs font-bold text-[#537d27]">{ar ? "تم تطبيق الشحن المجاني." : "Free shipping applied."}</p>}<div className="flex justify-between border-t border-black/10 pt-4 text-base"><b>{ar ? "الإجمالي" : "Total"}</b><b>{total.toFixed(2)} {currency}</b></div></div>
      <p className="mt-4 rounded-xl bg-[#f5f5f2] p-4 text-xs leading-6 text-black/55">{ar ? storeConfig.shippingNoticeAr || "سيتم إنشاء الطلب بحالة بانتظار الدفع دون تحصيل أي مبلغ." : storeConfig.shippingNotice || "The order will be created as PendingPayment; no charge will be made."}</p>
      {shippingCurrencyMismatch && <p role="alert" className="mt-3 text-xs text-red-600">{ar ? "عملة المنتجات لا تتوافق مع عملة رسوم الشحن. يرجى التواصل مع المتجر." : "Product currency does not match the configured shipping fee currency. Contact the store."}</p>}
      <button onClick={submit} disabled={!profile || !addressId || busy || !items.length || shippingCurrencyMismatch} className="mt-5 h-12 w-full rounded-xl bg-[#101010] text-sm font-bold text-white disabled:opacity-40">{busy ? (ar ? "جارٍ إنشاء الطلب..." : "Creating order...") : (ar ? "تأكيد الطلب" : "Place order")}</button>
    </section>}
    {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">{error}</p>}
  </div></main>;
}
