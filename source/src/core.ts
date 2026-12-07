import qrcode from "qrcode-generator";
import jsQR from "jsqr";
export { jsQR };
const ALG = { name: "ECDSA", namedCurve: "P-256" } as const, SIG = { name: "ECDSA", hash: "SHA-256" } as const;
const enc = new TextEncoder(), dec = new TextDecoder();
export const FREQ: [string, number][] = [["شهري", 1], ["كل 3 أشهر", 3], ["كل 6 أشهر", 6], ["سنوي", 12]];
export const PAY = ["نقداً", "تحويل مصرفي", "تطبيق مصرفي / QR"];
export const CLAUSES: [number, string][] = [
  [1, "يُسلَّم المأجور للمستأجر صالحاً للاستعمال المتفق عليه وفق وصفه في هذا العقد."],
  [2, "يلتزم المستأجر بدفع الأجرة في مواعيدها المبيّنة في جدول الدفعات."],
  [3, "لا يجوز للمستأجر التأجير من الباطن أو التنازل عن العقد إلا بموافقة كتابية من المؤجر."],
  [4, "يحافظ المستأجر على المأجور ويردّه عند انتهاء المدة بالحالة التي تسلّمه بها عدا الاستعمال المعتاد."],
  [5, "الصيانة الكبرى على المؤجر، والصيانة الصغيرة والاعتيادية على المستأجر."],
  [6, "فواتير الكهرباء والماء والغاز والخدمات على المستأجر طوال مدة العقد."],
  [7, "يُردّ مبلغ التأمين للمستأجر عند انتهاء العقد بعد معاينة المأجور وخصم ما يثبت من أضرار أو متأخرات."],
  [8, "لا يجوز تغيير الاستعمال المتفق عليه للمأجور دون موافقة كتابية من المؤجر."],
  [9, "يجوز للمؤجر معاينة المأجور بعد إخطار المستأجر مسبقاً وفي وقت مناسب."],
  [10, "تجديد العقد يتم باتفاق كتابي جديد بين الطرفين."],
  [11, "عند الخلاف يسعى الطرفان أولاً إلى التسوية الودية، ثم يُلجأ إلى الجهة القضائية المختصة."],
  [12, "إن كان المأجور مفروشاً فيُرفق الطرفان جرداً بمحتوياته وحالتها عند التسليم."],
];
export const DEFAULT_CL = [1, 2, 3, 4, 7, 11];
export const b64uEnc = (bytes: ArrayBuffer | Uint8Array) => { let s = ""; new Uint8Array(bytes as any).forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
export const b64uDec = (str: string) => { let b = str.replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "="; const bin = atob(b), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
export const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as any)).map((x) => ("0" + x.toString(16)).slice(-2)).join("");
export const fp = async (pub: Uint8Array) => hex(await crypto.subtle.digest("SHA-256", pub as BufferSource)).slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, "$1-");
export const num = (n: any) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
export function addMonths(iso: string, m: number) { const d = new Date(iso + "T00:00:00Z"); const day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + m); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(day, last)); return d.toISOString().slice(0, 10); }
export const today = () => new Date().toISOString().slice(0, 10);
export const baseUrl = () => location.href.split("#")[0];
export type Arr = any[];
export type Contract = { arr: Arr; sigL: Uint8Array; pubL: Uint8Array; sigT: Uint8Array | null; pubT: Uint8Array | null };
export const validArr = (a: any) => {
  if (!Array.isArray(a) || a.length !== 19 || a[0] !== 1) return false;
  for (let i = 1; i < 19; i++) { if (i === 17) continue; if (typeof a[i] !== "string" || a[i].length > 320) return false; }
  if (!Array.isArray(a[17]) || a[17].length > 20 || a[17].some((x: any) => typeof x !== "number")) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a[2]) || !/^\d{4}-\d{2}-\d{2}$/.test(a[13])) return false;
  if (!(Number(a[10]) > 0) || !(Number(a[12]) >= 1 && Number(a[12]) <= 600) || !(Number(a[14]) >= 0)) return false;
  return !!FREQ[Number(a[11])] && !!PAY[Number(a[16])];
};
export const arrBytes = (a: Arr) => enc.encode(JSON.stringify(a));
export const tenantMsg = (a: Arr, sigL: Uint8Array) => enc.encode(JSON.stringify(["T", a, b64uEnc(sigL)]));
export function parse(h: string): Contract | null {
  const m = /^c=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)(?:\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+))?$/.exec(h); if (!m) return null;
  try {
    const a = JSON.parse(dec.decode(b64uDec(m[1]))); const o: Contract = { arr: a, sigL: b64uDec(m[2]), pubL: b64uDec(m[3]), sigT: null, pubT: null };
    if (m[4]) { o.sigT = b64uDec(m[4]); o.pubT = b64uDec(m[5]); }
    if (!validArr(a) || o.sigL.length !== 64 || o.pubL.length !== 65 || (o.sigT && (o.sigT.length !== 64 || o.pubT!.length !== 65))) return null; return o;
  } catch { return null; }
}
export const toHash = (o: Contract) => { let s = "c=" + b64uEnc(arrBytes(o.arr)) + "." + b64uEnc(o.sigL) + "." + b64uEnc(o.pubL); if (o.sigT) s += "." + b64uEnc(o.sigT) + "." + b64uEnc(o.pubT!); return s; };
const verify = (pub: Uint8Array, sig: Uint8Array, bytes: Uint8Array) => crypto.subtle.importKey("raw", pub as BufferSource, ALG, false, ["verify"]).then((k) => crypto.subtle.verify(SIG, k, sig as BufferSource, bytes as BufferSource)).catch(() => false);
export type Check = { l: boolean; t: boolean | null; same: boolean; fpL: string; fpT: string };
export async function check(o: Contract): Promise<Check> {
  const r: Check = { l: false, t: null, same: false, fpL: "", fpT: "" };
  r.l = await verify(o.pubL, o.sigL, arrBytes(o.arr)); r.fpL = await fp(o.pubL);
  if (o.sigT) { r.same = hex(o.pubL) === hex(o.pubT!); r.t = await verify(o.pubT!, o.sigT, tenantMsg(o.arr, o.sigL)); r.fpT = await fp(o.pubT!); }
  return r;
}
const newKey = () => crypto.subtle.generateKey(ALG, true, ["sign", "verify"]);
const exportPair = async (kp: CryptoKeyPair) => ({ jwk: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey)) });
export type DKey = { priv: CryptoKey; pub: Uint8Array };
export async function getOrMakeKey(): Promise<DKey> {
  try { const s = JSON.parse(localStorage.getItem("aqd-key") || "null"); if (s?.jwk) return { priv: await crypto.subtle.importKey("jwk", s.jwk, ALG, true, ["sign"]), pub: b64uDec(s.pub) }; } catch {}
  const p = await exportPair(await newKey()); try { localStorage.setItem("aqd-key", JSON.stringify({ jwk: p.jwk, pub: b64uEnc(p.pub) })); } catch {}
  return { priv: await crypto.subtle.importKey("jwk", p.jwk, ALG, true, ["sign"]), pub: p.pub };
}
export const sign = async (priv: CryptoKey, bytes: Uint8Array) => new Uint8Array(await crypto.subtle.sign(SIG, priv, bytes as BufferSource));
export const rid = () => "AQ-" + hex(crypto.getRandomValues(new Uint8Array(4))).slice(0, 6).toUpperCase();
export async function demoContract(): Promise<Contract> {
  const a: Arr = [1, "AQ-DEMO01", today(), "المؤجر (مثال)", "", "المستأجر (مثال)", "", "شقة", "طرابلس", "مثال: حي الأندلس، الطابق الثاني، غرفتا نوم", "1200", "0", "12", addMonths(today(), 1), "1200", "30", "0", [1, 2, 3, 4, 7, 11], "هذا عقد تجريبي ببيانات مثال ولا يمثل أي شخص."];
  const [k1, k2] = await Promise.all([newKey().then(exportPair), newKey().then(exportPair)]);
  const [p1, p2] = await Promise.all([crypto.subtle.importKey("jwk", k1.jwk, ALG, false, ["sign"]), crypto.subtle.importKey("jwk", k2.jwk, ALG, false, ["sign"])]);
  const sl = await sign(p1, arrBytes(a)); const st = await sign(p2, tenantMsg(a, sl));
  return { arr: a, sigL: sl, pubL: k1.pub, sigT: st, pubT: k2.pub };
}
export const qrDataUrl = (text: string, cell = 3) => { const q = qrcode(0, "L"); q.addData(text); q.make(); return q.createDataURL(cell, 0); };
export function decodeImage(file: File): Promise<string | null> {
  return new Promise((res) => { const img = new Image(); img.onload = () => { const pad = 48, c = document.createElement("canvas"); c.width = img.naturalWidth + pad * 2; c.height = img.naturalHeight + pad * 2; const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, pad, pad); const d = x.getImageData(0, 0, c.width, c.height), r = jsQR(d.data, d.width, d.height, { inversionAttempts: "attemptBoth" }); URL.revokeObjectURL(img.src); res(r ? r.data : null); }; img.onerror = () => res(null); img.src = URL.createObjectURL(file); });
}
export type H = { no: string; l: string; t: string; done: boolean; hash: string; at: string };
export const getHist = (): H[] => { try { return JSON.parse(localStorage.getItem("aqd-hist") || "[]"); } catch { return []; } };
export const pushHist = (o: Contract) => { const h = getHist().filter((x) => x.no !== o.arr[1]); h.unshift({ no: o.arr[1], l: o.arr[3], t: o.arr[5], done: !!o.sigT, hash: toHash(o), at: today() }); try { localStorage.setItem("aqd-hist", JSON.stringify(h.slice(0, 20))); } catch {} };
