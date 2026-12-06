"use client";

import { useEffect, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2, UploadCloud } from "lucide-react";
import { adminFetch } from "../../lib/admin-session";
import { useLanguage } from "../language-provider";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
const MAX_BYTES = 10 * 1024 * 1024;

type Props = {
  label: string;
  folder: "products" | "categories" | "banners" | "store";
  value: string | string[];
  onChange: (value: string | string[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  transparentOnly?: boolean;
};

export function ImageUploader({ label, folder, value, onChange, multiple = false, maxFiles = 10, transparentOnly = false }: Props) {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [selected, setSelected] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = multiple ? (Array.isArray(value) ? value : []) : (typeof value === "string" && value ? [value] : []);

  useEffect(() => () => previews.forEach(url => URL.revokeObjectURL(url)), [previews]);

  function choose(files: FileList | null) {
    if (!files) return;
    const picked = Array.from(files);
    const allowedTypes = transparentOnly ? ["image/png", "image/webp"] : ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const valid = picked.filter(file => file.size <= MAX_BYTES && allowedTypes.includes(file.type));
    if (valid.length !== picked.length) setError(transparentOnly ? (ar ? "للحفاظ على الشفافية، استخدم PNG أو WebP بحجم أقصى 10MB." : "Use transparent PNG or WebP images up to 10MB to preserve transparency.") : (ar ? "يسمح بصور JPEG وPNG وWebP وGIF بحجم أقصى 10MB للصورة." : "Use JPEG, PNG, WebP or GIF images up to 10MB each."));
    else setError("");
    const limited = multiple ? valid.slice(0, Math.max(0, maxFiles - current.length)) : valid.slice(0, 1);
    setPreviews(limited.map(file => URL.createObjectURL(file)));
    setSelected(limited);
  }

  async function upload() {
    if (!selected.length) return;
    setBusy(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of selected) {
        const body = new FormData();
        body.append("file", file);
        body.append("folder", folder);
        const response = await adminFetch(API + "/api/v1/admin/uploads/images", { method: "POST", body });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || typeof result.url !== "string") {
          throw new Error(result.detail || result.message || (ar ? "تعذر رفع الصورة." : "Image upload failed."));
        }
        uploaded.push(result.url);
      }
      if (multiple) onChange([...current, ...uploaded].slice(0, maxFiles));
      else onChange(uploaded[0]);
      setSelected([]);
      setPreviews([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : (ar ? "فشل رفع الصورة." : "Image upload failed."));
    } finally {
      setBusy(false);
    }
  }

  function remove(url: string) {
    if (multiple) onChange(current.filter(item => item !== url));
    else onChange("");
  }

  return <div className="min-w-0">
    <p className="text-xs font-bold">{label}</p>
    <div className="mt-2 rounded-2xl border border-dashed border-black/20 bg-[#f8f8f5] p-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-white px-3 text-xs font-bold hover:border-[#719b3f]">
          <ImagePlus size={15}/>{ar ? "اختيار من الجهاز" : "Choose from device"}
          <input type="file" accept={transparentOnly ? "image/png,image/webp" : "image/jpeg,image/png,image/webp,image/gif"} multiple={multiple} onChange={e => choose(e.target.files)} className="sr-only"/>
        </label>
        <span className="text-[10px] text-black/45">{transparentOnly ? (ar ? "PNG / WebP شفافة · حتى 10MB" : "Transparent PNG / WebP · up to 10MB") : (ar ? "JPEG / PNG / WebP / GIF · حتى 10MB" : "JPEG / PNG / WebP / GIF · up to 10MB")}</span>
      </div>
      {(current.length > 0 || previews.length > 0) && <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {current.map((url, index) => <div key={url} className="group relative overflow-hidden rounded-xl border border-black/10 bg-white">
          <img src={url} alt="" className="h-24 w-full object-cover"/>
          <button type="button" onClick={() => remove(url)} aria-label={ar ? "إزالة الصورة" : "Remove image"} className="absolute right-1 top-1 rounded-lg bg-black/75 p-1.5 text-white"><Trash2 size={12}/></button>
          {index === 0 && !multiple && <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-1 text-[9px] text-white">{ar ? "الحالية" : "Current"}</span>}
        </div>)}
        {previews.map((url, index) => <div key={url} className="relative overflow-hidden rounded-xl border border-[#719b3f] bg-white">
          <img src={url} alt="" className="h-24 w-full object-cover"/>
          <span className="absolute bottom-1 left-1 rounded bg-[#b7f36b] px-1.5 py-1 text-[9px] font-bold text-black">{ar ? "جاهزة للرفع" : "Ready to upload"}</span>
        </div>)}
      </div>}
      {selected.length > 0 && <button type="button" onClick={upload} disabled={busy} className="mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#101010] px-4 text-xs font-bold text-white disabled:opacity-50">
        {busy ? <LoaderCircle size={14} className="animate-spin"/> : <UploadCloud size={14}/>}
        {busy ? (ar ? "جارٍ الرفع..." : "Uploading...") : (ar ? `رفع ${selected.length} صورة` : `Upload ${selected.length} image(s)`)}
      </button>}
    </div>
    {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
  </div>;
}
