import { WM } from "./wm";
import CamScan from "./cam";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useAnimate, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, FilePlus2, FileSignature, Moon, Settings, ShieldAlert, ShieldCheck, Sun, Lock, Copy, Printer, ImageUp, PenLine, type LucideIcon, Download, Share2, Upload } from "./icons";
import { STYLE, FONT_CSS, FONT_CSS2, E_OUT, E_P4, E_INOUT, viewV, cardV, Card, CardTitle, Chip, Seg, Magnetic, CountUp, ViewHead } from "./kit";
import * as C from "./core";
import Land from "./Land";
import Intro from "./Intro";
import { exportBackup, importBackup, downloadQr, downloadCard, waUrl } from "./extras";
type View = "home" | "new" | "settings";
const NAV: { id: View; label: string; icon: LucideIcon; hash: string }[] = [
  { id: "home", label: "عقودي", icon: FileSignature, hash: "#app" },
  { id: "new", label: "عقد جديد", icon: FilePlus2, hash: "#new" },
  { id: "settings", label: "الإعدادات", icon: Settings, hash: "#settings" },
];

function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 15.500L16 6.500l11 9" /><path d="M8.500 14v12.500h15V14" /><path d="M11.500 21.500c1-4 2.600-4.500 3.200-2s1.800 2 2.800 0 2-1.600 3.200-.5" strokeWidth={1.7} />
    </svg>
  );
}
const Wordmark = WM;
const scrollTop = () => window.scrollTo(0, 0);
const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});
/* ---------------- shell ---------------- */
function Dock({ view, go, dark, setDark }: { view: View; go: (v: View) => void; dark: boolean; setDark: (b: boolean) => void }) {
  return (
    <div className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:absolute lg:inset-x-auto lg:bottom-0 lg:start-5 lg:top-0 lg:items-center">
      <motion.nav aria-label="التنقل" className="cb-dock relative flex gap-1 rounded-full p-1.5 lg:flex-col lg:p-2" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: E_P4, delay: 0.1 }}>
        {NAV.map((n) => { const on = n.id === view, Icon = n.icon; return (
          <button key={n.id} type="button" aria-current={on ? "page" : undefined} aria-label={n.label} onClick={() => go(n.id)} className="cb-dbtn"><Icon size={19} strokeWidth={1.8} aria-hidden="true" /><span className="cb-tip">{n.label}</span></button>); })}
        <span className="mx-1 my-2.5 w-px bg-white/15 lg:mx-2.5 lg:my-1 lg:h-px lg:w-auto" aria-hidden="true" />
        <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"} className="cb-dbtn">{dark ? <Sun size={19} strokeWidth={1.8} /> : <Moon size={19} strokeWidth={1.8} />}<span className="cb-tip">{dark ? "فاتح" : "داكن"}</span></button>
      </motion.nav>
    </div>
  );
}
function TopTabs({ view, go }: { view: View; go: (v: View) => void }) {
  return (
    <nav aria-label="الأقسام" className="relative hidden gap-0.5 rounded-full bg-[var(--cb-pane)] p-1 shadow-[inset_0_0_0_1px_var(--cb-rim)] lg:inline-flex">
      {NAV.map((n) => { const on = n.id === view; return (
        <button key={n.id} type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={`fy-focus-in relative h-10 rounded-full px-5 text-[14px] font-semibold transition-colors ${on ? "text-[var(--cb-onpill)]" : "text-muted-foreground hover:text-foreground"}`}>
          {on ? <motion.span layoutId="top-pill" className="absolute inset-0 rounded-full bg-[var(--cb-pill)]" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}<span className="relative">{n.label}</span></button>); })}
    </nav>
  );
}

function StatCard({ title, value, note, hero, icon: Icon, tone }: { title: string; value: number; note: string; hero?: boolean; icon: LucideIcon; tone?: string }) {
  return (
    <motion.article variants={cardV} whileHover={{ y: -2, transition: { duration: 0.2, ease: E_OUT } }} className={`cb-tile relative min-w-0 p-[18px] sm:p-5 ${hero ? "t-ocean" : tone || "t-mint"} ${tone === "t-lemon" ? "col-span-2 xl:col-span-1" : ""}`}>
      <div className="flex items-start justify-between gap-2"><h2 className="text-[15px] font-semibold leading-[1.6]">{title}</h2>
        <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-white/20 shadow-[inset_0_0_0_1px_rgba(255,255,255,.35)]"><Icon className="h-[17px] w-[17px]" strokeWidth={1.9} /></span></div>
      <p className="mt-3 text-[42px] font-bold leading-none tracking-[-0.03em]"><CountUp value={value} /></p>
      <p className="mt-3 text-[13px] leading-[1.7] opacity-80">{note}</p>
    </motion.article>
  );
}
const inp = "fy-focus h-12 w-full min-w-0 rounded-2xl bg-muted px-4 text-start";
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block text-sm font-medium text-muted-foreground">{label}<div className="mt-1.5 text-foreground">{children}</div></label>; }

/* ---- home ---- */
const noticeDue = () => {
  const out: { no: string; who: string; end: string; by: string; days: number }[] = [], td = C.today(), day = (d: string) => Math.round((Date.parse(d + "T00:00:00Z") - Date.parse(td + "T00:00:00Z")) / 864e5);
  for (const x of C.getHist()) {
    if (!x.done) continue; const c = C.parse(x.hash); if (!c) continue; const a = c.arr;
    const end = C.addMonths(a[13], Number(a[12])), nd = Math.max(1, Number(a[15]) || 30), by = new Date(Date.parse(end + "T00:00:00Z") - nd * 864e5).toISOString().slice(0, 10), left = day(by);
    if (left <= 30 && day(end) >= -30) out.push({ no: a[1], who: a[5], end, by, days: left });
  }
  return out.sort((p, q) => (p.by < q.by ? -1 : 1)).slice(0, 4);
};
const upcoming = () => {
  const out: { no: string; due: string; amt: string; who: string; late: boolean }[] = [], td = C.today();
  for (const x of C.getHist()) {
    if (!x.done) continue; const c = C.parse(x.hash); if (!c) continue; const a = c.arr; let paid: Record<number, string> = {};
    try { paid = JSON.parse(localStorage.getItem("aqd-paid-" + a[1]) || "{}"); } catch {}
    const per = C.FREQ[Number(a[11])][1], n = Math.min(Math.ceil(Number(a[12]) / per), 60);
    for (let i = 0; i < n; i++) { if (paid[i]) continue; const due = C.addMonths(a[13], i * per); out.push({ no: a[1], due, amt: a[10], who: a[5], late: due < td }); break; }
  }
  return out.sort((p, q) => (p.due < q.due ? -1 : 1)).slice(0, 6);
};
function FirstRun({ k, title, steps }: { k: string; title: string; steps: string[] }) {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(k) !== "1"; } catch { return true; } });
  if (!on) return null;
  return <section id="firstrun" aria-label="البداية السريعة" className="noprint mb-4 rounded-3xl border border-[var(--border)] bg-muted px-5 py-3"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2><button id="fr-close" type="button" onClick={() => { try { localStorage.setItem(k, "1"); } catch {} setOn(false); }} className="h-11 flex-none rounded-full px-4 text-sm font-medium underline">فهمت، أخفِ</button></div><details className="mt-1"><summary className="fy-focus cursor-pointer text-sm font-medium underline">اعرض الخطوات</summary><ol className="mt-3 grid gap-2.5 text-sm leading-[1.9]">{steps.map((t, i) => <li key={i} className="flex gap-3"><b className="grid h-7 w-7 flex-none place-items-center rounded-full bg-card">{i + 1}</b><span>{t}</span></li>)}</ol></details></section>;
}
const LC = [["اكتب", "يُكتب العقد من نموذج: الأطراف، العقار، المدة، الأجرة، وبنود قياسية تختارها."], ["وقّع", "يوقّع المؤجر بمفتاح ينشئه متصفحه (ECDSA P-256). المفتاح الخاص لا يغادر الجهاز."], ["أرسل", "يصل الرابط للمستأجر، فيراجع العقد ويوقّع. الرابط النهائي يحمل العقد والتوقيعين."], ["تحقّق", "أي شخص يفتح الرابط أو يمسح الرمز فيرى إن كان العقد سليماً أم عُدّل."]];
function Lifecycle() {
  return <section id="lifecycle" aria-label="كيف يعمل؟" className="lc">
    <style>{`.lc{border:1.5px solid var(--cb-rim,#1f1810);border-radius:24px;padding:22px 20px 26px;background:#ffffff}
.lc h2{font-size:20px;font-weight:700;margin:0 0 18px}
.lc ol{list-style:none;margin:0;padding:0;display:grid;gap:0}
.lc li{position:relative;display:grid;grid-template-columns:44px 1fr;gap:14px;padding-bottom:22px}
.lc li:last-child{padding-bottom:0}
.lc li::before{content:"";position:absolute;inset-inline-start:21px;top:44px;bottom:0;width:2px;background:var(--cb-rim,#1f1810);opacity:.25}
.lc li:last-child::before{display:none}
.lc .n{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:18px;border:1.5px solid var(--cb-rim,#1f1810);background:var(--fy-soft,#ffffff)}
.lc h3{font-size:17px;font-weight:700;margin:4px 0 2px}
.lc p{margin:0;line-height:1.9;color:var(--muted-foreground,#604a32)}
@media (min-width:900px){.lc ol{grid-template-columns:repeat(4,1fr);gap:18px}.lc li{grid-template-columns:1fr;padding-bottom:0}.lc li::before{inset-inline-start:56px;inset-inline-end:-18px;top:21px;bottom:auto;width:auto;height:2px}.lc li:last-child::before{display:none}}
@media (prefers-reduced-motion:no-preference){.lc li::before{transform-origin:right;animation:lcline 1.1s cubic-bezier(.16,1,.3,1) both}.lc li:nth-child(2)::before{animation-delay:.15s}.lc li:nth-child(3)::before{animation-delay:.3s}@keyframes lcline{from{transform:scaleX(0)}to{transform:none}}}`}</style>
    <h2>كيف يعمل؟</h2>
    <ol>{LC.map((x, i) => <li key={i}><span className="n" aria-hidden="true">{i + 1}</span><div><h3>{x[0]}</h3><p>{x[1]}</p></div></li>)}</ol>
  </section>;
}
function HomeView({ parsed }: { parsed: C.Contract | null }) {
  const [paste, setPaste] = useState(""), [err, setErr] = useState("");
  const [hv, setHv] = useState(0), h = (hv, C.getHist()), done = h.filter((x) => x.done).length, up = upcoming(), nd = noticeDue();
  const open = (t: string) => { const i = t.indexOf("#c="), s = i >= 0 ? t.slice(i + 1) : t.replace(/^#/, ""); if (!C.parse(s)) { setErr("هذا ليس رابط عقد صالحاً."); return; } setErr(""); location.hash = s; };
  return (
    <motion.div key="home" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-home" title="عقد إيجار لا يتغير بعد التوقيع" sub="اكتب العقد، وقّعه كمؤجر، وأرسل الرابط للمستأجر ليوقّع من هاتفه. أي تعديل بعد ذلك يُكشف فوراً. بدون حساب وبدون خادم.">
        <Magnetic onClick={() => (location.hash = "#new")} className="fy-primary"><FilePlus2 className="h-5 w-5" />عقد جديد</Magnetic>
      </ViewHead>
      <div className="grid gap-3 sm:gap-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
          <StatCard hero title="عقود على هذا الجهاز" value={h.length} note="تُحفظ في متصفحك فقط" icon={FileSignature} />
          <StatCard tone="t-sky" title="موقّعة من الطرفين" value={done} note="مكتملة التوقيع" icon={ShieldCheck} />
          <StatCard tone="t-lemon" title="بانتظار المستأجر" value={h.length - done} note="موقّعة من المؤجر فقط" icon={PenLine} />
        </div>
        {nd.length ? <Card id="notices"><CardTitle>مواعيد الإنذار والتجديد</CardTitle><p className="mt-1 text-sm text-muted-foreground">عقود مكتملة التوقيع يقترب فيها آخر موعد للإنذار (نهاية المدة ناقص مهلة الإنذار في العقد). حساب على هذا الجهاز وليس استشارة قانونية.</p>
          <ul className="mt-3 grid gap-2">{nd.map((u) => <li key={u.no}><a href={"#" + (C.getHist().find((x) => x.no === u.no)?.hash || "")} className="fy-focus flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3"><span className="min-w-0"><b className="block">{u.no} · {u.who}</b><small className="text-[var(--fy-faint)]">آخر موعد للإنذار {u.by} · تنتهي المدة {u.end}</small></span><span className="flex-none rounded-full bg-[var(--fy-rose-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--fy-rose)]">{u.days < 0 ? "مضى الموعد" : u.days === 0 ? "اليوم" : "بعد " + u.days + " يوماً"}</span></a></li>)}</ul></Card> : null}
        {up.length ? <Card id="upcoming"><CardTitle>الدفعات القادمة</CardTitle><p className="mt-1 text-sm text-muted-foreground">أول دفعة غير مسجّلة في كل عقد مكتمل التوقيع. من تسجيلك على هذا الجهاز فقط.</p>
          <ul className="mt-3 grid gap-2">{up.map((u) => <li key={u.no}><a href={"#" + (C.getHist().find((x) => x.no === u.no)?.hash || "")} className="fy-focus flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3"><span className="min-w-0"><b className="block">{u.no} · {u.who}</b><small className="text-[var(--fy-faint)]">{u.due}</small></span><span className="flex flex-none items-center gap-2"><b className="tabular-nums">{C.num(u.amt)} د.ل</b>{u.late ? <span className="rounded-full bg-[var(--fy-rose-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--fy-rose)]">متأخرة</span> : null}</span></a></li>)}</ul></Card> : null}
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <Card><CardTitle>افتح عقداً موجوداً</CardTitle>
            <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); open(paste.trim()); }}>
              <input id="paste" dir="ltr" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="https://…#c=…" className="fy-focus h-12 rounded-full bg-muted px-5 text-start" />
              <div className="flex flex-wrap gap-3"><Magnetic onClick={() => open(paste.trim())} className="fy-primary">فتح والتحقق</Magnetic>
                <label className="fy-chip fy-focus inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-full px-5 text-sm font-medium"><ImageUp className="h-4 w-4" />مسح QR من صورة<input id="scanfile" type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const t = await C.decodeImage(f); if (!t) setErr("لم يُعثر على رمز QR في الصورة."); else open(t); }} /></label><CamScan className="fy-chip fy-focus inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-full px-5 text-sm font-medium" onText={open} /></div>
            </form>
            {err ? <p id="home-err" role="alert" className="mt-3 rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-2.5 text-sm text-[var(--fy-rose)]">{err}</p> : null}
          </Card>
          <Card><CardTitle>عقودك على هذا الجهاز</CardTitle>
            {h.length ? <ul className="mt-3 grid gap-2">{h.map((x) => <li key={x.no}><a href={"#" + x.hash} className="fy-focus flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3 hover:bg-[var(--fy-soft)]"><span className="min-w-0"><b className="block">{x.no}</b><small className="block truncate text-[var(--fy-faint)]">{x.l} ← {x.t}</small></span><span className={`flex-none rounded-full px-3 py-1 text-xs font-medium ${x.done ? "bg-[var(--fy-soft)] text-[var(--fy-text)]" : "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]"}`}>{x.done ? "موقّع من الطرفين" : "بانتظار المستأجر"}</span></a><button type="button" className="fy-focus mt-1 px-2 text-xs text-[var(--fy-faint)] underline" onClick={() => { if (confirm("حذف " + x.no + " من هذا الجهاز؟ العقد نفسه لا يتأثر إن كان لديك رابطه.")) { try { localStorage.setItem("aqd-hist", JSON.stringify(C.getHist().filter((y) => y.no !== x.no))); } catch {} setHv((v) => v + 1); } }}>حذف من هذا الجهاز</button></li>)}</ul> : <p className="mt-3 leading-[1.9] text-muted-foreground">لا توجد عقود على هذا الجهاز بعد. اضغط «عقد جديد»، واكتب الأطراف والعقار والأجرة، وسيظهر عقدك هنا بعد أن توقّعه.</p>}
          </Card>
        </div>
        <Lifecycle />
        <Card><CardTitle>ما الذي لا يفعله؟</CardTitle>
          <ul className="mt-3 list-disc space-y-2 ps-5 leading-[1.9] text-muted-foreground"><li>لا يتحقق من هوية الطرفين. الأسماء وأرقام الهوية يكتبها الموقّع بنفسه.</li><li>ليس تسجيلاً رسمياً ولا توثيقاً لدى جهة، وصلاحيته القانونية في ليبيا لم نتحقق منها.</li><li>البنود القياسية نموذج عام وليست استشارة قانونية، راجع محامياً قبل الاعتماد عليها.</li></ul></Card>
      </div>
    </motion.div>
  );
}

/* ---- wizard ---- */
function NewView() {
  const [step, setStep] = useState(0), [err, setErr] = useState("");
  const rn = (() => { try { const j = JSON.parse(sessionStorage.getItem("aqd-renew") || "null"); sessionStorage.removeItem("aqd-renew"); return j; } catch { return null; } })();
  const [f, setF] = useState(() => ({ ln: "", li: "", tn: "", ti: "", pt: "شقة", city: "", addr: "", amt: "", freq: "0", months: "12", start: C.today(), dep: "0", pay: "0", notice: "30", extra: "", ...(rn?.f || {}) }));
  const [cl, setCl] = useState<number[]>(rn?.cl || C.DEFAULT_CL);
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));
  const next = () => {
    if (step === 0 && (!f.ln.trim() || !f.tn.trim())) return setErr("اكتب اسم المؤجر واسم المستأجر.");
    if (step === 1) { if (!f.city.trim() || !f.addr.trim()) return setErr("أكمل المدينة والعنوان."); if (!(Number(f.amt) > 0)) return setErr("أدخل قيمة دفعة صحيحة."); const m = Number(f.months); if (!(m >= 1 && m <= 600) || m % 1) return setErr("مدة العقد بالأشهر من 1 إلى 600."); if (!(Number(f.dep || 0) >= 0)) return setErr("مبلغ التأمين غير صحيح."); }
    setErr(""); setStep(step + 1); scrollTop();
  };
  const create = async () => {
    const a: C.Arr = [1, C.rid(), C.today(), f.ln.trim(), f.li.trim(), f.tn.trim(), f.ti.trim(), f.pt, f.city.trim(), f.addr.trim(), String(Number(f.amt)), f.freq, String(Number(f.months)), f.start, String(Number(f.dep || 0)), String(Math.max(1, Math.min(365, Math.floor(Number(f.notice) || 30)))), f.pay, cl, f.extra.trim()];
    if (!C.validArr(a)) return setErr("بيانات غير صالحة، راجعها.");
    const k = await C.getOrMakeKey(); const s = await C.sign(k.priv, C.arrBytes(a)); location.hash = "#" + C.toHash({ arr: a, sigL: s, pubL: k.pub, sigT: null, pubT: null });
  };
  const dots = [0, 1, 2];
  return (
    <motion.div key="new" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-new" title="عقد إيجار جديد" sub={["الطرفان", "العقار والأجرة", "البنود والتوقيع"][step] + " · الخطوة " + (step + 1) + " من 3"} />
      <ol id="stepper" aria-label="خطوات إنشاء العقد" className="stp mb-8">
        <style>{`.stp{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:0}
.stp li{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:13px;line-height:1.5}
.stp li::before{content:"";position:absolute;top:19px;inset-inline-start:calc(50% + 24px);inset-inline-end:calc(-50% + 24px);height:2px;background:var(--border);}
.stp li::after{content:"";position:absolute;top:19px;inset-inline-start:calc(50% + 24px);inset-inline-end:calc(-50% + 24px);height:2px;background:var(--fy-700);transform:scaleX(0);transform-origin:right;transition:transform .7s cubic-bezier(.16,1,.3,1)}
.stp li.dn::after{transform:none}
.stp li:last-child::before,.stp li:last-child::after{display:none}
.stp .d{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:700;border:1.5px solid var(--border);background:#ffffff;transition:background-color .4s,color .4s,border-color .4s}
.stp li.on .d{border-color:var(--fy-700);box-shadow:0 0 0 4px var(--fy-soft,#ffffff)}
.stp li.dn .d{background:var(--fy-700);color:#ffffff;border-color:var(--fy-700)}
.stp li.on b{font-weight:700}.stp li:not(.on) b{font-weight:500;opacity:.75}
@media print{.stp{display:none}}`}</style>
        {["الطرفان", "العقار والأجرة", "البنود والتوقيع"].map((t, i) => <li key={i} className={i < step ? "dn" : i === step ? "on" : ""} aria-current={i === step ? "step" : undefined}><span className="d" aria-hidden="true">{i < step ? "✓" : i + 1}</span><b>{t}</b></li>)}
      </ol>
      <Card>
        {step === 0 ? <div className="grid gap-4">
          <CardTitle>المؤجر (أنت)</CardTitle>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="الاسم الكامل *"><input id="l-name" maxLength={60} value={f.ln} onChange={(e) => set("ln", e.target.value)} className={inp} /></Field><Field label="الرقم الوطني / رقم الهوية"><input id="l-id" dir="ltr" inputMode="numeric" maxLength={20} value={f.li} onChange={(e) => set("li", e.target.value)} className={inp} /></Field></div>
          <CardTitle>المستأجر</CardTitle>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="الاسم الكامل *"><input id="t-name" maxLength={60} value={f.tn} onChange={(e) => set("tn", e.target.value)} className={inp} /></Field><Field label="الرقم الوطني / رقم الهوية"><input id="t-id" dir="ltr" inputMode="numeric" maxLength={20} value={f.ti} onChange={(e) => set("ti", e.target.value)} className={inp} /></Field></div>
        </div> : null}
        {step === 1 ? <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2"><Field label="نوع العقار"><select id="p-type" value={f.pt} onChange={(e) => set("pt", e.target.value)} className={inp}>{["شقة", "منزل", "محل تجاري", "مكتب", "مخزن", "أرض"].map((x) => <option key={x}>{x}</option>)}</select></Field><Field label="المدينة *"><input id="p-city" maxLength={40} value={f.city} onChange={(e) => set("city", e.target.value)} placeholder="طرابلس" className={inp} /></Field></div>
          <Field label="العنوان والوصف *"><input id="p-addr" maxLength={120} value={f.addr} onChange={(e) => set("addr", e.target.value)} placeholder="حي الأندلس، شارع …، الطابق الثاني" className={inp} /></Field>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="قيمة الدفعة (د.ل) *"><input id="r-amt" dir="ltr" inputMode="decimal" value={f.amt} onChange={(e) => set("amt", e.target.value)} placeholder="1500" className={inp} /></Field><Field label="دورة الدفع"><select id="r-freq" value={f.freq} onChange={(e) => set("freq", e.target.value)} className={inp}>{C.FREQ.map((x, i) => <option key={i} value={i}>{x[0]}</option>)}</select></Field></div>
          {Number(f.amt) > 0 && Number(f.months) >= 1 && Number(f.months) <= 600 ? (() => { const per = C.FREQ[Number(f.freq)][1], n = Math.ceil(Number(f.months) / per); return <p id="r-total" className="rounded-2xl border border-[var(--border)] px-4 py-3 text-[15px] leading-[1.9]">إجمالي الأجر: <b>{C.num(Number(f.amt) * n)} د.ل</b> على {n} دفعة خلال {Number(f.months)} شهراً.</p>; })() : null}
          {Number(f.months) > 36 ? <p id="r-long" role="alert" className="mt-3 rounded-2xl border border-dashed border-foreground px-4 py-3 text-[14px] leading-[1.9]">⚠ تنبيه: قانون المعاملات الإلكترونية رقم 6 لسنة 2022 (المادة 4) لا يسري على التصرفات المتعلقة بالحقوق العقارية وعقود الإيجار التي تزيد مدتها على ثلاث سنوات. هذا العقد الرقمي لا يغني عن التوثيق الرسمي لمدة كهذه. استشر محامياً.</p> : null}<div className="grid gap-3 sm:grid-cols-2"><Field label="مدة العقد (أشهر) *"><input id="r-months" dir="ltr" inputMode="numeric" value={f.months} onChange={(e) => set("months", e.target.value)} className={inp} /></Field><Field label="تاريخ البداية *"><input id="r-start" type="date" value={f.start} onChange={(e) => set("start", e.target.value)} className={inp} /></Field></div>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="مبلغ التأمين (د.ل)"><input id="r-dep" dir="ltr" inputMode="decimal" value={f.dep} onChange={(e) => set("dep", e.target.value)} className={inp} /></Field><Field label="طريقة الدفع"><select id="r-pay" value={f.pay} onChange={(e) => set("pay", e.target.value)} className={inp}>{C.PAY.map((x, i) => <option key={i} value={i}>{x}</option>)}</select></Field></div>
        </div> : null}
        {step === 2 ? <div className="grid gap-3">
          <CardTitle>البنود القياسية</CardTitle><p className="text-sm text-muted-foreground">اختر ما تريده. تُحفظ داخل العقد الموقّع كما تراها.</p>
          <div className="grid gap-2">{C.CLAUSES.map((c) => <label key={c[0]} className="flex cursor-pointer items-start gap-3 rounded-2xl bg-muted px-4 py-3 leading-[1.8]"><input type="checkbox" checked={cl.includes(c[0])} onChange={() => setCl((s) => (s.includes(c[0]) ? s.filter((x) => x !== c[0]) : [...s, c[0]].sort((a, b) => a - b)))} className="mt-1.5 h-5 w-5 flex-none accent-[var(--fy-700)]" /><span>{c[1]}</span></label>)}</div>
          <Field label="بند إضافي بصياغتك (اختياري، حتى 300 حرف)"><textarea id="x-extra" rows={3} maxLength={300} value={f.extra} onChange={(e) => set("extra", e.target.value)} className="fy-focus w-full rounded-2xl bg-muted p-4" /></Field>
          <Field label="مهلة الإنذار قبل الإنهاء (يوم)"><input id="x-notice" dir="ltr" inputMode="numeric" value={f.notice} onChange={(e) => set("notice", e.target.value)} className={inp} /></Field>
        </div> : null}
        {err ? <p role="alert" id="w-err" className="mt-4 rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-2.5 text-sm text-[var(--fy-rose)]">{err}</p> : null}
        <div className="mt-5 flex gap-3">
          {step > 0 ? <button type="button" onClick={() => { setStep(step - 1); setErr(""); scrollTop(); }} className="fy-ghost fy-focus h-12 flex-1 rounded-full font-medium">رجوع</button> : null}
          {step < 2 ? <button id={"next" + step} type="button" onClick={next} className="fy-primary fy-focus h-12 flex-1 rounded-full font-medium">التالي</button> : <button id="sign-l" type="button" onClick={create} className="fy-primary fy-focus h-12 flex-1 rounded-full font-medium">مراجعة وتوقيع كمؤجر</button>}
        </div>
      </Card>
    </motion.div>
  );
}

/* ---- contract ---- */
function Stamp({ role, name, ok, fp, present }: { role: string; name: string; ok: boolean | null; fp: string; present: boolean }) {
  const cls = !present ? "border-dashed border-[#95744e]/50 text-[#775c3c]" : ok ? "border-[#856643] bg-[#856643]/10 text-[#674f35]" : "border-[#74593b] bg-[#74593b]/10 text-[#58442e]";
  return <motion.div initial={present ? { scale: 1.25, rotate: -6, opacity: 0 } : false} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", bounce: 0.3, duration: 0.7 }} className={`flex min-h-[124px] flex-col items-center justify-center gap-0.5 rounded-[18px] border-2 p-2.5 text-center text-[13px] ${cls}`}>
    <span>{role}</span>{present ? <><b className="text-[17px] text-[#2b2117]" style={{ fontFamily: "Amiri, Plex, serif" }}>{name}</b><span>{ok ? "توقيع سليم" : "توقيع غير صالح"}</span><code dir="ltr" className="break-all text-[11px]">{fp}</code></> : <b className="text-[#2b2117]">بانتظار التوقيع</b>}
  </motion.div>;
}
const HIJ = (iso: string) => { try { return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso + "T12:00:00Z")); } catch { return ""; } };
function PayTracker({ o }: { o: C.Contract }) {
  const a = o.arr, key = "aqd-paid-" + a[1], per = C.FREQ[Number(a[11])][1], n = Math.min(Math.ceil(Number(a[12]) / per), 60), rent = Number(a[10]);
  const [paid, setPaid] = useState<Record<number, string>>(() => { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; } });
  const tog = (i: number) => setPaid((p) => { const q = { ...p }; if (q[i]) delete q[i]; else q[i] = C.today(); try { localStorage.setItem(key, JSON.stringify(q)); } catch {} return q; });
  const rows = Array.from({ length: n }, (_, i) => ({ i, due: C.addMonths(a[13], i * per) }));
  const cnt = Object.keys(paid).length, nextRow = rows.find((r) => !paid[r.i]);
  const receipt = (i: number, due: string) => { const t = ["إيصال دفعة إيجار", "عقد رقم " + a[1], "المؤجر: " + a[3], "المستأجر: " + a[5], "الدفعة " + (i + 1) + " من " + n + " (استحقاق " + due + ")", "المبلغ: " + C.num(rent) + " د.ل", "تاريخ التسجيل: " + paid[i], "", "ملاحظة: سجل شخصي على هذا الجهاز، وليس إيصالاً موقّعاً."].join("\n"); return waUrl(t); };
  const ics = () => {
    const pad = (d: string) => d.replace(/-/g, ""), nx = (d: string) => pad(new Date(new Date(d + "T00:00:00Z").getTime() + 864e5).toISOString().slice(0, 10));
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//aqd//AR", "CALSCALE:GREGORIAN"];
    rows.forEach((r) => L.push("BEGIN:VEVENT", "UID:" + a[1] + "-" + r.i + "@aqd", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z", "DTSTART;VALUE=DATE:" + pad(r.due), "DTEND;VALUE=DATE:" + nx(r.due), "SUMMARY:" + "دفعة إيجار " + (r.i + 1) + " - " + C.num(rent) + " د.ل", "DESCRIPTION:عقد " + a[1], "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2D", "DESCRIPTION:دفعة إيجار بعد يومين", "END:VALARM", "END:VEVENT"));
    const endD = C.addMonths(a[13], Number(a[12])), noticeD = new Date(new Date(endD + "T00:00:00Z").getTime() - Math.max(1, Number(a[15])) * 864e5).toISOString().slice(0, 10), stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    [["notice", noticeD, "آخر موعد للإنذار بعدم التجديد أو الإنهاء (" + a[15] + " يوماً قبل نهاية المدة)", "-P7D"], ["end", endD, "نهاية مدة العقد", "-P14D"]].forEach(([k, d, t, tr]) => L.push("BEGIN:VEVENT", "UID:" + a[1] + "-" + k + "@aqd", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + pad(d), "DTEND;VALUE=DATE:" + nx(d), "SUMMARY:" + t, "DESCRIPTION:عقد " + a[1] + ". المهلة من بنود العقد كما أدخلها الطرفان، وليست استشارة قانونية.", "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:" + tr, "DESCRIPTION:" + t, "END:VALARM", "END:VEVENT"));
    L.push("END:VCALENDAR"); const u = URL.createObjectURL(new Blob([L.join("\r\n")], { type: "text/calendar;charset=utf-8" })); const e = document.createElement("a"); e.href = u; e.download = "aqd-" + a[1] + "-payments.ics"; document.body.appendChild(e); e.click(); e.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000);
  };
  return <Card className="print:hidden">
    <h3 className="font-display text-[20px] font-bold">متابعة الدفعات</h3>
    <p className="mt-1 text-sm leading-[1.8] text-muted-foreground">علّم كل دفعة عند دفعها. التسجيل شخصي ويُحفظ على هذا الجهاز فقط، ولا يغيّر العقد ولا يرسل شيئاً.</p>
    <p className="mt-3 font-semibold">{cnt} من {n} مدفوعة{nextRow ? " · القادمة: " + nextRow.due : " · اكتملت الدفعات"}</p>
    <ul className="mt-2 divide-y divide-[var(--border)]">{rows.map((r) => <li key={r.i} className="flex items-center gap-3 py-2">
      <input id={"pay" + r.i} type="checkbox" className="h-5 w-5 accent-[var(--fy-700)]" checked={!!paid[r.i]} onChange={() => tog(r.i)} aria-label={"الدفعة " + (r.i + 1)} />
      <label htmlFor={"pay" + r.i} className="flex-1 text-[15px]">{r.i + 1} · {r.due} · {C.num(rent)} د.ل{paid[r.i] ? <span className="block text-xs text-muted-foreground">سُجّلت في {paid[r.i]}</span> : null}</label>
      {paid[r.i] ? <a href={receipt(r.i, r.due)} target="_blank" rel="noopener noreferrer" className="fy-chip fy-focus rounded-full px-3 py-1 text-xs">إرسال ملخص</a> : null}
    </li>)}</ul>
    <button id="ics" type="button" onClick={ics} className="fy-ghost fy-focus mt-3 h-11 w-full rounded-full font-medium">إضافة الدفعات وموعد الإنذار ونهاية المدة إلى التقويم (ICS)</button>
  </Card>;
}
function HandoverCard({ o }: { o: C.Contract }) {
  const a = o.arr, key = "aqd-ho-" + a[1];
  const [v, setV] = useState<Record<string, string>>(() => { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; } });
  const set = (k: string, x: string) => setV((p) => { const q = { ...p, [k]: x.slice(0, 300) }; try { localStorage.setItem(key, JSON.stringify(q)); } catch {} return q; });
  const row = (k: string, label: string, ph = "") => <label className="grid gap-1 text-sm font-medium">{label}<input id={"ho-" + k} value={v[k] || ""} onChange={(e) => set(k, e.target.value)} placeholder={ph} className="fy-focus h-11 rounded-2xl bg-muted px-4 text-[15px] font-normal" /></label>;
  return <Card className="ho-card">
    <style>{"@media print{body:not(.print-ho) .ho-card{display:none!important}body.print-ho #paper,body.print-ho #status,body.print-ho .print\\:hidden{display:none!important}body.print-ho .ho-card{box-shadow:none!important;border:0!important}body.print-ho .ho-card .noprint{display:none!important}}"}</style>
    <h3 className="font-display text-[20px] font-bold">محضر تسليم واستلام المأجور</h3>
    <p className="mt-1 text-sm leading-[1.8] text-muted-foreground">سجّل حالة العقار عند التسليم ثم عند الإرجاع. يُحفظ على هذا الجهاز فقط، وليس جزءاً من العقد الموقّع. اطبعه ليوقّعه الطرفان بخط اليد.</p>
    <p className="mt-2 text-sm font-semibold">عقد {a[1]} · {a[7]} في {a[8]}: {a[9]}</p>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {row("d1", "تاريخ التسليم", C.today())}{row("keys", "عدد المفاتيح المسلّمة")}
      {row("el1", "قراءة عدّاد الكهرباء عند التسليم")}{row("wa1", "قراءة عدّاد الماء عند التسليم")}
      {row("d2", "تاريخ الإرجاع")}{row("el2", "قراءة الكهرباء عند الإرجاع")}
    </div>
    <label className="mt-3 grid gap-1 text-sm font-medium">حالة العقار والمحتويات عند التسليم<textarea id="ho-n1" rows={3} value={v.n1 || ""} onChange={(e) => set("n1", e.target.value)} className="fy-focus rounded-2xl bg-muted p-4 text-[15px] font-normal" /></label>
    <label className="mt-3 grid gap-1 text-sm font-medium">ملاحظات عند الإرجاع<textarea id="ho-n2" rows={3} value={v.n2 || ""} onChange={(e) => set("n2", e.target.value)} className="fy-focus rounded-2xl bg-muted p-4 text-[15px] font-normal" /></label>
    <div className="mt-4 grid grid-cols-2 gap-6 text-center text-sm"><div className="border-t border-[var(--fy-line)] pt-2">توقيع المؤجر ({a[3]})</div><div className="border-t border-[var(--fy-line)] pt-2">توقيع المستأجر ({a[5]})</div></div>
    <button id="ho-print" type="button" onClick={() => { document.body.classList.add("print-ho"); const off = () => { document.body.classList.remove("print-ho"); removeEventListener("afterprint", off); }; addEventListener("afterprint", off); window.print(); }} className="fy-ghost fy-focus noprint mt-4 h-11 w-full rounded-full font-medium">طباعة المحضر</button>
  </Card>;
}
function ContractView({ o, demo }: { o: C.Contract; demo: boolean }) {
  const [r, setR] = useState<C.Check | null>(null), [cp, setCp] = useState(false), [err, setErr] = useState("");
  useEffect(() => { let on = true; setR(null); C.check(o).then((x) => { if (!on) return; setR(x); if (!demo && x.l && (x.t !== false)) C.pushHist(o); }); return () => { on = false; }; }, [C.toHash(o)]);
  if (!r) return <Card className="grid place-items-center py-16"><span className="h-10 w-10 animate-spin rounded-full border-[3px] border-[var(--border)] border-t-[var(--fy-700)]" role="status" /></Card>;
  const a = o.arr, bad = !r.l || (!!o.sigT && !r.t), per = C.FREQ[Number(a[11])][1], months = Number(a[12]), n = Math.ceil(months / per), rent = Number(a[10]);
  const st = bad ? ["bad", "تحذير: العقد معدَّل أو أحد التوقيعين غير صالح. لا تعتمد عليه."] : !o.sigT ? ["warn", "موقّع من المؤجر فقط، بانتظار توقيع المستأجر."] : r.same ? ["warn", "التوقيعان سليمان لكنهما من نفس المفتاح، أي من نفس الجهاز. تأكد أن الطرفين مختلفان فعلاً."] : ["ok", "العقد سليم: لم يتغير شيء بعد توقيع الطرفين."];
  const cls: any = { ok: "bg-[var(--fy-soft)] text-[var(--fy-text)]", warn: "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]", bad: "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]" };
  const hash = C.toHash(o), link = C.baseUrl() + "#" + hash;
  let qr = ""; try { qr = C.qrDataUrl(link, 3); } catch {}
  const kvs = (rows: [string, string][]) => <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[16px]">{rows.map((x) => <div key={x[0]} className="contents"><dt className="text-[#775c3c]">{x[0]}</dt><dd className="break-words font-semibold">{x[1]}</dd></div>)}</dl>;
  const sec = (t: string, ch: ReactNode) => <div className="mt-5"><h3 className="mb-2 border-b border-[#95744e]/30 pb-1 font-display text-[18px] font-bold text-[#806240]">{t}</h3>{ch}</div>;
  return (
    <motion.div key="c" variants={viewV} initial="hidden" animate="show">
      <motion.div variants={cardV} id="status" className={`mb-3 flex items-center gap-3 rounded-[20px] px-5 py-4 font-semibold leading-[1.7] ${cls[st[0]]}`}>{bad ? <ShieldAlert className="h-6 w-6 flex-none" /> : <ShieldCheck className="h-6 w-6 flex-none" />}<span>{st[1]}</span></motion.div>
      <Card className="!p-3 sm:!p-4">
        <div id="paper" className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#ffffff] via-[#fcf6ee] to-[#f1ddbf] p-5 text-[#2b2117] shadow-[var(--fy-shadow)] sm:p-8" style={{ fontFamily: "Amiri, Plex, serif" }}>
          <div className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#95744e]/50" />
          <div className="relative">
            <div className="text-center"><p className="text-[13px] text-[#775c3c]">عقد رقم {a[1]}{demo ? " (نموذج تجريبي)" : ""}</p><h2 className="font-display text-[36px] font-bold leading-[1.5]">عقد إيجار</h2><p className="text-[13px] text-[#775c3c]">حُرّر بتاريخ {a[2]}{HIJ(a[2]) ? " (" + HIJ(a[2]) + ")" : ""}</p></div>
            {sec("أولاً: الطرفان", kvs([["المؤجر", a[3] + (a[4] ? ` (هوية: ${a[4]})` : "")], ["المستأجر", a[5] + (a[6] ? ` (هوية: ${a[6]})` : "")]]))}
            {sec("ثانياً: المأجور", kvs([["النوع", a[7]], ["المدينة", a[8]], ["الوصف", a[9]]]))}
            {months > 36 ? <p id="v-long" className="mt-3 rounded-2xl border border-dashed border-foreground px-4 py-3 text-[14px] leading-[1.9]">⚠ تنبيه: قانون المعاملات الإلكترونية رقم 6 لسنة 2022 (المادة 4) لا يسري على التصرفات المتعلقة بالحقوق العقارية وعقود الإيجار التي تزيد مدتها على ثلاث سنوات. هذا العقد الرقمي لا يغني عن التوثيق الرسمي لمدة كهذه. استشر محامياً.</p> : null}{sec("ثالثاً: المدة والأجرة", kvs([["المدة", `${months} شهراً، من ${a[13]} إلى ${C.addMonths(a[13], months)}`], ["الدفعة", `${C.num(rent)} د.ل (${C.FREQ[Number(a[11])][0]})`], ["إجمالي الأجرة", `${C.num(rent * n)} د.ل`], ["التأمين", Number(a[14]) > 0 ? C.num(a[14]) + " د.ل" : "لا يوجد"], ["طريقة الدفع", C.PAY[Number(a[16])]]]))}
            {sec("رابعاً: جدول الدفعات", <table className="w-full text-[15px]"><thead><tr className="text-[#775c3c]"><th className="py-1 text-start">#</th><th className="text-start">الاستحقاق</th><th className="text-start">المبلغ (د.ل)</th></tr></thead><tbody>{Array.from({ length: Math.min(n, 60) }, (_, i) => <tr key={i} className="border-t border-[#95744e]/25"><td className="py-1">{i + 1}</td><td dir="ltr" className="text-start">{C.addMonths(a[13], i * per)}</td><td dir="ltr" className="text-start">{C.num(rent)}</td></tr>)}</tbody></table>)}
            {sec("خامساً: البنود", <ol className="list-decimal space-y-1 ps-6 text-[16px] leading-[1.9]">{a[17].map((id: number) => { const c = C.CLAUSES.find((x) => x[0] === id); return c ? <li key={id}>{c[1]}</li> : null; })}<li>يُخطر الطرف الراغب في الإنهاء أو عدم التجديد الطرف الآخر كتابةً قبل {a[15]} يوماً.</li>{a[18] ? <li>{a[18]}</li> : null}</ol>)}
            <div className="mt-6 grid grid-cols-2 gap-3"><Stamp role="المؤجر" name={a[3]} ok={r.l} fp={r.fpL} present /><Stamp role="المستأجر" name={a[5]} ok={r.t} fp={r.fpT} present={!!o.sigT} /></div>
            <div className="mt-5 text-center">{qr ? <div id="qr" className="mx-auto w-fit rounded-2xl bg-white p-2"><img src={qr} alt="رمز QR للعقد" className="h-[236px] w-[236px]" /></div> : <p className="text-sm">الرابط أطول من أن يُحوَّل إلى QR</p>}<p className="mt-2 text-[13px] text-[#775c3c]">امسح للتحقق من العقد والتوقيعين</p></div>
          </div>
        </div>
      </Card>
      {!demo && !bad && o.sigT ? <PayTracker o={o} /> : null}
      {!demo && !bad && o.sigT ? <HandoverCard o={o} /> : null}
      <Card className="print:hidden">
        <p className="leading-[1.9] text-muted-foreground">التحقق يثبت أن النص لم يتغير وأن كل توقيع صدر عن مفتاح مختلف. لا يثبت هوية الموقّع: الاسم والهوية يكتبهما من أنشأ العقد.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {!bad && !o.sigT ? <button id="sign-t" type="button" onClick={async () => { try { const k = await C.getOrMakeKey(); const s = await C.sign(k.priv, C.tenantMsg(o.arr, o.sigL)); location.hash = "#" + C.toHash({ ...o, sigT: s, pubT: k.pub }); } catch { setErr("تعذر التوقيع على هذا المتصفح."); } }} className="fy-primary fy-focus h-12 rounded-full font-medium sm:col-span-2">أنا المستأجر: توقيع العقد</button> : null}
          <button id="copy" type="button" onClick={() => { copy(link); setCp(true); setTimeout(() => setCp(false), 1500); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Copy className="h-4 w-4" />{cp ? "تم النسخ" : "نسخ رابط العقد"}</button>
          <button type="button" onClick={() => { if (!downloadQr(link, "aqd-" + o.arr[1] + "-qr.png")) setErr("الرابط أطول من أن يحمله رمز QR."); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Download className="h-4 w-4" />حفظ رمز QR كصورة</button>
          <button id="card" type="button" onClick={async () => { if (!(await downloadCard(link, "aqd-" + o.arr[1] + "-card.png", "عقد إيجار رقم " + o.arr[1], C.num(Number(o.arr[10])) + " د.ل", ["المؤجر: " + o.arr[3], "المستأجر: " + o.arr[5], o.arr[7] + " في " + o.arr[8], "بداية العقد: " + o.arr[13], o.sigT ? "وقّع الطرفان" : "وقّع المؤجر فقط"], "امسح الرمز للتحقق من العقد", "#d3b489"))) setErr("الرابط أطول من أن يحمله رمز QR."); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Download className="h-4 w-4" />بطاقة العقد للمشاركة (صورة)</button>
          <a href={waUrl("عقد إيجار رقم " + o.arr[1] + ": افتح الرابط للتحقق من العقد أو لتوقيعه\n" + link)} target="_blank" rel="noopener noreferrer" className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Share2 className="h-4 w-4" />إرسال عبر واتساب</a>
          <button type="button" onClick={() => window.print()} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Printer className="h-4 w-4" />طباعة / حفظ PDF</button>
          {!bad && o.sigT ? <button id="renew" type="button" onClick={() => { const x = o.arr; try { sessionStorage.setItem("aqd-renew", JSON.stringify({ f: { ln: x[3], li: x[4], tn: x[5], ti: x[6], pt: x[7], city: x[8], addr: x[9], amt: x[10], freq: x[11], months: x[12], start: C.addMonths(x[13], Number(x[12])), dep: x[14], notice: x[15], pay: x[16], extra: x[18] }, cl: x[17] })); } catch {} location.hash = "#new"; }} className="fy-ghost fy-focus h-12 rounded-full font-medium sm:col-span-2">تجديد: عقد جديد بنفس البيانات</button> : null}
          {!bad && o.sigT ? <button id="tamper" type="button" onClick={() => { const x = JSON.parse(JSON.stringify(o.arr)); x[10] = String(Number(x[10]) - 100 > 0 ? Number(x[10]) - 100 : 1); location.hash = "#" + C.toHash({ ...o, arr: x }); }} className="fy-chip fy-focus h-12 rounded-full font-medium sm:col-span-2">جرّب التلاعب: غيّر الأجرة</button> : null}
        </div>
        {err ? <p role="alert" className="mt-3 text-sm text-[var(--fy-rose)]">{err}</p> : null}
        <p dir="ltr" className="mt-3 break-all text-start text-[11.5px] text-[var(--fy-faint)]">L {r.fpL}{r.fpT ? `  |  T ${r.fpT}` : ""}</p>
      </Card>
    </motion.div>
  );
}

function SettingsView({ dark, setDark, accent, setAccent }: { dark: boolean; setDark: (b: boolean) => void; accent: string; setAccent: (a: string) => void }) {
  const [bk, setBk] = useState("");
  return (
    <motion.div key="settings" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-set" title="الإعدادات" sub="المظهر وحدود المشروع." />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Card><CardTitle>المظهر</CardTitle><div className="mt-4"><Seg id="theme" label="السمة" value={dark ? "dark" : "light"} onChange={(v) => setDark(v === "dark")} options={[{ id: "light", label: "فاتح" }, { id: "dark", label: "داكن" }]} /></div>
          <p className="mb-2 mt-5 text-sm font-medium text-muted-foreground">اللون</p>
          <div className="flex gap-3">{ACCENTS.map((a) => <button key={a[0]} type="button" aria-label={a[1]} aria-pressed={accent === a[0]} onClick={() => setAccent(a[0])} className="fy-focus grid h-11 w-11 place-items-center rounded-full" style={{ background: a[0], boxShadow: accent === a[0] ? "0 0 0 3px var(--card),0 0 0 5px " + a[0] : undefined }}>{accent === a[0] ? <Check className="h-5 w-5 text-white" /> : null}</button>)}</div></Card>
        <Card><CardTitle>نسخة احتياطية</CardTitle><p className="mt-2 leading-[1.9] text-muted-foreground">كل شيء محفوظ في متصفحك فقط، ومنه مفتاح التوقيع. إن مسحت بيانات المتصفح أو غيّرت الهاتف تفقده. احفظ نسخة في ملف، واستعدها على أي جهاز.</p>
          <div className="mt-4 grid gap-3"><button id="bk-export" type="button" onClick={() => { const n = exportBackup("aqd-", "aqd-backup.json"); setBk(n ? "حُفظت النسخة (" + n + " عناصر)." : "لا توجد بيانات لحفظها بعد."); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Download className="h-4 w-4" />حفظ نسخة احتياطية</button>
            <label className="fy-ghost fy-focus flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full font-medium"><Upload className="h-4 w-4" />استعادة من ملف<input id="bk-import" type="file" accept="application/json,.json" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const n = await importBackup(f, "aqd-"); setBk("استُعيدت " + n + " عناصر. أعد فتح الصفحة."); } catch { setBk("الملف ليس نسخة احتياطية صالحة لهذا التطبيق."); } }} /></label>
            {bk ? <p id="bk-msg" role="status" className="text-sm text-muted-foreground">{bk}</p> : null}</div></Card>
        <Card><CardTitle>حدود صريحة</CardTitle><ul className="mt-3 list-disc space-y-2 ps-5 leading-[1.9] text-muted-foreground"><li>لا يوجد مستخدمون حتى الآن، وهو نموذج أولي يعمل فعلاً.</li><li>المفتاح الخاص محفوظ في متصفح الجهاز. فقدان بيانات المتصفح يعني فقدان القدرة على التوقيع بنفس المفتاح، والعقود الموقّعة تبقى سليمة.</li><li>ليس تسجيلاً أو توثيقاً رسمياً، والصلاحية القانونية لم نتحقق منها.</li></ul></Card>
      </div>
    </motion.div>
  );
}
const ACCENTS = [["#a07f57", "مرجاني"], ["#775c3d", "أخضر"], ["#8f6f49", "ذهبي"], ["#6b5237", "بنفسجي"]];


export default function App() {
  const [hash, setHash] = useState(location.hash.slice(1)), [dark, setDark] = useState(() => localStorage.getItem("aqd-dark") === "1"), [accent, setAccent] = useState(() => localStorage.getItem("aqd-accent") || "#a07f57");
  const [, tick] = useState(0);
  useEffect(() => { const h = () => { setHash(location.hash.slice(1)); scrollTop(); tick((x) => x + 1); }; addEventListener("hashchange", h); return () => removeEventListener("hashchange", h); }, []);
  useEffect(() => { localStorage.setItem("aqd-dark", dark ? "1" : "0"); localStorage.setItem("aqd-accent", accent); document.documentElement.style.background = dark ? "#1f1810" : "#ffffff"; }, [dark, accent]);
  const parsed = useMemo(() => (hash.startsWith("c=") ? C.parse(hash) : null), [hash]);
  const landing = hash === "";
  const view: View = hash === "new" ? "new" : hash === "settings" ? "settings" : "home";
  const go = (v: View) => { location.hash = NAV.find((n) => n.id === v)!.hash || "#"; };
  const stats = { total: C.getHist().length };
  const demo = false;
  if (landing) return <MotionConfig reducedMotion="user"><style>{FONT_CSS}{FONT_CSS2}</style><><Intro /><Land /></></MotionConfig>;
  return (
    <MotionConfig reducedMotion="user">
      <style>{STYLE}{FONT_CSS}{FONT_CSS2}{"@media print{.fy-root>div>aside,.fy-root nav,.fy-root header,.fy-root footer{display:none!important}.fy-root{background:#fff!important}*{box-shadow:none!important;backdrop-filter:none!important;text-shadow:none!important}button,.noprint,.cb-dock{display:none!important}body:not(.print-ho) #upcoming{display:none!important}.fy-root,.fy-root *{background:#fff!important;color:#000!important;border-color:#777!important}img{background:#fff!important}}"}</style>
      <div dir="rtl" lang="ar" className={`fy-root min-h-screen ${dark ? "fy-dark" : ""}`} style={{ ["--fy-a" as any]: accent }}>
        <div className="cb-mesh" aria-hidden="true"><i /><i /><i /></div>
        <div className="relative mx-auto flex w-full max-w-[100rem] flex-col">
          {landing ? null : <Dock view={view} go={go} dark={dark} setDark={setDark} />}
          <motion.header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 px-4 pb-3 pt-4 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:gap-5 lg:pb-5 lg:pe-7 lg:ps-[104px] lg:pt-[22px]" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: E_P4 }}>
            <a href={landing ? "#" : "#app"} className="inline-flex min-w-0 items-center gap-2.5" aria-label="عقد: الرئيسية"><span className="grid h-10 w-10 flex-none place-items-center rounded-[13px] bg-[var(--cb-pill)] text-[var(--cb-onpill)]"><Logo className="h-6 w-6" /></span><Wordmark size={34} /></a>
            <div className="justify-self-center">{landing ? null : <TopTabs view={view} go={go} />}</div>
            <span className="inline-flex h-[34px] items-center gap-[7px] rounded-full bg-[var(--cb-mint)] px-3.5 text-[13px] font-semibold text-[#261d14] max-sm:hidden"><span className="cb-ping relative h-[7px] w-[7px] rounded-full bg-current" aria-hidden="true" />يعمل بدون إنترنت</span>
          </motion.header>
          <main className="min-w-0 flex-1 px-4 pb-[120px] sm:px-6 lg:pe-7 lg:ps-[104px] lg:pb-10">
            {hash.startsWith("c=") && !parsed ? <Card><p role="alert" className="text-[var(--fy-rose)]">رابط العقد غير صالح أو مقطوع.</p><a href="#app" className="fy-primary mt-3 flex h-12 items-center justify-center rounded-full font-medium">الرئيسية</a></Card> : null}
            <AnimatePresence mode="wait">
              {parsed ? <ContractView key={C.toHash(parsed).slice(-20)} o={parsed} demo={demo} /> : view === "new" ? <NewView key="n" /> : view === "settings" ? <SettingsView key="s" dark={dark} setDark={setDark} accent={accent} setAccent={setAccent} /> : <><FirstRun k="aqd-fr" title="ثلاث خطوات للبدء" steps={["اكتب بيانات العقد: المؤجر والمستأجر والعقار والأجرة والمدة.", "وقّع كمؤجر، ثم أرسل الرابط للمستأجر ليوقّع من هاتفه.", "أي تعديل بعد التوقيع يُكشف فوراً عند فتح الرابط، دون خادم ودون حساب."]} /><HomeView key="h" parsed={parsed} /></>}
            </AnimatePresence>
            <footer className="mt-8 border-t border-[var(--cb-line)] px-1 pt-4 text-[13px] leading-[1.9] text-[var(--fy-faint)]">
            <p><a href="#about" style={{ color: "inherit" }}>عن المشروع</a> · <a href="#privacy" style={{ color: "inherit" }}>الخصوصية</a> · <a href="#terms" style={{ color: "inherit" }}>الشروط</a></p>
              <p>عقد نموذج أولي مفتوح المصدر. لا يتم حفظ أي بيانات خارج جهازك.</p>
              <p>التصميم مبني على قطعة مجانية «Sales Analytics Dashboard» من Code and Chill (21st.dev)، بإعادة تخصيص كاملة. الخطوط: Readex Pro وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، jsQR (Apache-2.0).</p>
            </footer>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
