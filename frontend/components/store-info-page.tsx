"use client";
import { useEffect, useState } from "react";
import{StorefrontHeader}from"./storefront-header";import{useLanguage}from"./language-provider";
const content:Record<string,{en:{title:string;intro:string;sections:{heading:string;body:string}[]};ar:{title:string;intro:string;sections:{heading:string;body:string}[]}}> = {
about:{en:{title:"Built for movement.",intro:"Sport Store brings together sports essentials for training, play and everyday movement.",sections:[{heading:"Our focus",body:"A clear product catalog, transparent product information and a straightforward shopping experience."},{heading:"Our promise",body:"Product availability and order details are confirmed through the store system. Contact our team if you need help before placing an order."}]},ar:{title:"مصمم للحركة.",intro:"يجمع سبورت ستور المستلزمات الرياضية للتدريب واللعب والحركة اليومية.",sections:[{heading:"تركيزنا",body:"كتالوج واضح ومعلومات منتجات دقيقة وتجربة تسوق مباشرة."},{heading:"التزامنا",body:"يتم تأكيد توفر المنتجات وتفاصيل الطلب عبر نظام المتجر. تواصل مع فريقنا إذا احتجت المساعدة قبل الطلب."}]}},
contact:{en:{title:"Contact us.",intro:"Need help with a product or an order? Send the store team a message.",sections:[{heading:"Customer support",body:"Store support contact details will be published here once the official contact channel is configured."},{heading:"Order questions",body:"Include your order number when contacting support so the team can locate your request."}]},ar:{title:"تواصل معنا.",intro:"هل تحتاج مساعدة بخصوص منتج أو طلب؟ أرسل رسالة إلى فريق المتجر.",sections:[{heading:"خدمة العملاء",body:"سيتم نشر بيانات التواصل هنا بعد اعتماد قناة الدعم الرسمية للمتجر."},{heading:"استفسارات الطلبات",body:"أرفق رقم الطلب عند التواصل حتى يتمكن الفريق من الوصول إلى تفاصيله."}]}},
faq:{en:{title:"Frequently asked questions.",intro:"Answers to common questions about shopping and orders.",sections:[{heading:"Can I pay online?",body:"Online payment is currently disabled. Orders are created with PendingPayment status and no amount is collected."},{heading:"How do I track an order?",body:"Sign in and open My Account to view your order status and items."},{heading:"Can I change an order?",body:"Contact store support as soon as possible. Changes depend on the order's fulfillment status."}]},ar:{title:"الأسئلة الشائعة.",intro:"إجابات عن الأسئلة المتكررة حول التسوق والطلبات.",sections:[{heading:"هل يمكنني الدفع إلكترونياً؟",body:"الدفع الإلكتروني معطّل حالياً. يتم إنشاء الطلب بحالة بانتظار الدفع دون تحصيل أي مبلغ."},{heading:"كيف أتابع طلبي؟",body:"سجّل الدخول وافتح حسابي للاطلاع على حالة الطلب والمنتجات."},{heading:"هل يمكن تعديل الطلب؟",body:"تواصل مع دعم المتجر في أقرب وقت. يعتمد التعديل على مرحلة تجهيز الطلب."}]}},
privacy:{en:{title:"Privacy policy.",intro:"This page describes the basic customer information used to operate the store.",sections:[{heading:"Information collected",body:"Account details such as name, email and optional phone number, plus order and support information you submit."},{heading:"How information is used",body:"To create and secure customer accounts, process orders, provide support and maintain store operations."},{heading:"Security and retention",body:"Passwords are stored as salted password hashes. Access to customer records is restricted to protected administration endpoints. Contact the store to request access or correction."}]},ar:{title:"سياسة الخصوصية.",intro:"توضح هذه الصفحة معلومات العملاء الأساسية المستخدمة لتشغيل المتجر.",sections:[{heading:"المعلومات التي نجمعها",body:"بيانات الحساب مثل الاسم والبريد الإلكتروني ورقم الهاتف الاختياري، إضافة إلى معلومات الطلبات والدعم التي ترسلها."},{heading:"كيفية استخدام المعلومات",body:"لإنشاء حسابات العملاء وحمايتها ومعالجة الطلبات وتقديم الدعم وتشغيل المتجر."},{heading:"الأمان والاحتفاظ",body:"تُخزّن كلمات المرور بصيغة تجزئة مملحة. ويقتصر الوصول إلى سجلات العملاء على واجهات الإدارة المحمية. تواصل مع المتجر لطلب الوصول إلى بياناتك أو تصحيحها."}]}},
terms:{en:{title:"Terms and conditions.",intro:"By using this store, you agree to the following operating terms.",sections:[{heading:"Product information",body:"Prices, descriptions and availability are shown as provided by the store and may be updated before an order is accepted."},{heading:"Orders",body:"An order submission records your requested items and does not mean payment has been collected. Orders may be reviewed and updated by store staff."},{heading:"Payments",body:"Online payments are not currently enabled. Do not send payment details through the website until an approved payment provider is activated."}]},ar:{title:"الشروط والأحكام.",intro:"باستخدام هذا المتجر فإنك توافق على شروط التشغيل التالية.",sections:[{heading:"معلومات المنتجات",body:"تُعرض الأسعار والأوصاف والتوفر وفق البيانات التي يوفرها المتجر، وقد يتم تحديثها قبل قبول الطلب."},{heading:"الطلبات",body:"يسجل إرسال الطلب المنتجات المطلوبة ولا يعني تحصيل أي دفعة. يمكن لفريق المتجر مراجعة الطلب وتحديثه."},{heading:"المدفوعات",body:"الدفع الإلكتروني غير مفعّل حالياً. لا ترسل بيانات الدفع عبر الموقع قبل تفعيل مزود دفع معتمد."}]}},
returns:{en:{title:"Returns and refunds.",intro:"Return eligibility depends on the product condition and the applicable store policy.",sections:[{heading:"Request a return",body:"Contact support with your order number, the affected product and the reason for your request before sending anything back."},{heading:"Review",body:"The store team will review the request and confirm the next steps. Do not ship products to an address that has not been confirmed by support."},{heading:"Refunds",body:"No online payments are currently collected, so refunds are not available through the website at this stage."}]},ar:{title:"الاستبدال والاسترجاع.",intro:"تعتمد أهلية الاسترجاع على حالة المنتج وسياسة المتجر المعمول بها.",sections:[{heading:"طلب الاسترجاع",body:"تواصل مع الدعم برقم الطلب والمنتج المعني وسبب الطلب قبل إعادة أي منتج."},{heading:"المراجعة",body:"يراجع فريق المتجر الطلب ويؤكد الخطوات التالية. لا ترسل المنتجات إلى عنوان لم يؤكده الدعم."},{heading:"المبالغ المستردة",body:"لا يتم تحصيل مدفوعات إلكترونية حالياً، لذلك لا تتوفر عمليات استرداد عبر الموقع في هذه المرحلة."}]}}
};
type RemotePage = { slug: string; title: string; titleAr?: string | null; body: string; bodyAr?: string | null };

export function StoreInfoPage({ page }: { page: keyof typeof content }) {
  const { language } = useLanguage();
  const ar = language === "ar";
  const fallback = content[page][ar ? "ar" : "en"];
  const [remote, setRemote] = useState<RemotePage | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const api = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
    fetch(api + "/api/v1/content/" + page, { signal: controller.signal, cache: "no-store" })
      .then(async response => { if (!response.ok) return null; return await response.json() as RemotePage; })
      .then(setRemote)
      .catch(error => { if (error instanceof Error && error.name !== "AbortError") setRemote(null); });
    return () => controller.abort();
  }, [page]);

  const title = remote ? (ar ? remote.titleAr || remote.title : remote.title) : fallback.title;
  const body = remote ? (ar ? remote.bodyAr || remote.body : remote.body) : null;
  const intro = fallback.intro;

  return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader /><div className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / {page.toUpperCase()}</p>
    <h1 className="mt-4 text-5xl font-black tracking-[-.07em] sm:text-6xl">{title}</h1>
    {remote ? <article className="mt-8 rounded-2xl border border-black/10 bg-white p-7 text-sm leading-8 text-black/65 whitespace-pre-wrap">{body}</article> : <>
      <p className="mt-6 max-w-2xl text-base leading-8 text-black/55">{intro}</p>
      <div className="mt-10 space-y-4">{fallback.sections.map(section => <section key={section.heading} className="rounded-2xl border border-black/10 bg-white p-6"><h2 className="text-lg font-black">{section.heading}</h2><p className="mt-3 text-sm leading-7 text-black/60">{section.body}</p></section>)}</div>
    </>}
  </div></main>;
}
