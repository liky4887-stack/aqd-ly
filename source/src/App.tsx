import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useAnimate, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, FilePlus2, FileSignature, Moon, Settings, ShieldAlert, ShieldCheck, Sun, Lock, Copy, Printer, ImageUp, PenLine, type LucideIcon } from "lucide-react";
import { STYLE, FONT_CSS, FONT_CSS2, E_OUT, E_INOUT, viewV, cardV, Card, CardTitle, Chip, Seg, Magnetic, CountUp, ViewHead } from "./kit";
import * as C from "./core";
type View = "home" | "new" | "settings";
const NAV: { id: View; label: string; icon: LucideIcon; hash: string }[] = [
  { id: "home", label: "عقودي", icon: FileSignature, hash: "" },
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
const Wordmark = ({ size = 30 }: { size?: number }) => <span className="fy-wm" style={{ fontSize: size }}>عقد</span>;
const scrollTop = () => window.scrollTo(0, 0);
const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});
/* ---------------- shell ---------------- */
function Sidebar({ view, go, stats }: { view: View; go: (v: View) => void; stats: any }) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const last = useRef<number | null>(null);
  useEffect(() => {
    const el = refs.current[view], rail = scope.current; if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 40) / 2;
    if (last.current === null || reduce) run(rail, { y, opacity: 1 }, { duration: 0 }); else run(rail, { y }, { duration: 0.5, ease: E_INOUT });
    last.current = y;
  }, [view, reduce, run, scope]);
  return (
    <motion.aside aria-label="التنقل" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: E_OUT }} className="fy-scroll sticky top-5 hidden h-[calc(100vh-40px)] w-[236px] flex-none flex-col overflow-y-auto rounded-[26px] bg-muted pb-[18px] pt-[22px] lg:flex xl:w-[260px]">
      <div className="flex items-center gap-3 px-[26px]"><Logo className="h-11 w-11 text-[var(--fy-mark)]" /><Wordmark size={34} /></div>
      <div className="relative mt-8">
        <span ref={scope} aria-hidden="true" className="pointer-events-none absolute right-0 top-0 z-[1] h-10 w-[5px] rounded-l-md bg-[var(--fy-700)] opacity-0" />
        <p className="px-7 pb-3 text-xs font-medium text-[var(--fy-faint)]">القائمة</p>
        <ul>
          {NAV.map((n) => { const on = n.id === view, Icon = n.icon; return (
            <li key={n.id}><button ref={(e) => { refs.current[n.id] = e; }} type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={`fy-focus-in relative flex w-full items-center gap-3.5 px-7 py-2.5 text-start text-base transition-colors duration-200 ${on ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className={`h-[22px] w-[22px] flex-none ${on ? "text-[var(--fy-mark)]" : ""}`} strokeWidth={1.7} />{n.label}
            </button></li>); })}
        </ul>
      </div>
      <div className="fy-swirl mx-[18px] mt-auto rounded-[20px] px-4 pb-4 pt-[18px]">
        <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-[#eef6f1] text-[#071a10]"><Lock className="h-[14px] w-[14px]" strokeWidth={2} /></span>
        <p className="mt-3 text-[19px] leading-[1.5]">العقد كله داخل الرابط</p>
        <p className="mt-1.5 text-xs leading-[1.8] text-[#b9d4c3]">بدون خادم وبدون حساب. عقود هذا الجهاز: {stats.total || 0}</p>
      </div>
    </motion.aside>
  );
}
function TabBar({ view, go }: { view: View; go: (v: View) => void }) {
  return (
    <nav aria-label="التنقل" className="fixed inset-x-4 bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[460px] rounded-full border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-[0_0_0_1px_var(--border),0_10px_30px_-4px_rgb(0_0_0/.45)] lg:hidden opacity-100">
      <ul className="grid grid-cols-3 gap-1">
        {NAV.map((n) => { const on = n.id === view, Icon = n.icon; return (
          <li key={n.id}><button type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={`fy-focus-in relative flex h-14 w-full flex-col items-center justify-center gap-1 rounded-full text-[12px] font-semibold leading-none transition-colors ${on ? "text-[#f2f8f4]" : "text-muted-foreground"}`}>
            {on ? <motion.span layoutId="tab-pill" className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
            <Icon className="relative h-[20px] w-[20px]" strokeWidth={1.8} /><span className="relative">{n.label}</span>
          </button></li>); })}
      </ul>
    </nav>
  );
}

function StatCard({ title, value, note, hero, icon: Icon }: { title: string; value: number; note: string; hero?: boolean; icon: LucideIcon }) {
  return (
    <motion.article variants={cardV} whileHover={{ y: -4, transition: { duration: 0.45, ease: E_OUT } }} className={`relative min-w-0 rounded-[20px] p-[18px] sm:p-5 ${hero ? "fy-hero" : "bg-card shadow-[var(--fy-shadow)]"}`}>
      <div className="flex items-start justify-between gap-2"><h2 className="text-[15px] font-medium leading-[1.6]">{title}</h2>
        <span className={`grid h-9 w-9 flex-none place-items-center rounded-full ${hero ? "bg-[#f1f8f3] text-[var(--fy-950)]" : "fy-ghost"}`}><Icon className="h-[17px] w-[17px]" strokeWidth={1.9} /></span></div>
      <p className="mt-3 text-[42px] font-bold leading-none tracking-[-0.03em]"><CountUp value={value} /></p>
      <p className={`mt-3 text-[13px] leading-[1.7] ${hero ? "text-[#c3dccb]" : "text-[var(--fy-text)]"}`}>{note}</p>
    </motion.article>
  );
}
const inp = "fy-focus h-12 w-full min-w-0 rounded-2xl bg-muted px-4 text-start";
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block text-sm font-medium text-muted-foreground">{label}<div className="mt-1.5 text-foreground">{children}</div></label>; }

/* ---- home ---- */
function HomeView({ parsed }: { parsed: C.Contract | null }) {
  const [paste, setPaste] = useState(""), [err, setErr] = useState("");
  const h = C.getHist(), done = h.filter((x) => x.done).length;
  const open = (t: string) => { const i = t.indexOf("#c="), s = i >= 0 ? t.slice(i + 1) : t.replace(/^#/, ""); if (!C.parse(s)) { setErr("هذا ليس رابط عقد صالحاً."); return; } setErr(""); location.hash = s; };
  return (
    <motion.div key="home" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-home" title="عقد إيجار لا يتغير بعد التوقيع" sub="اكتب العقد، وقّعه كمؤجر، وأرسل الرابط للمستأجر ليوقّع من هاتفه. أي تعديل بعد ذلك يُكشف فوراً. بدون حساب وبدون خادم.">
        <Magnetic onClick={() => (location.hash = "#new")} className="fy-primary"><FilePlus2 className="h-5 w-5" />عقد جديد</Magnetic>
      </ViewHead>
      <div className="grid gap-3 sm:gap-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
          <StatCard hero title="عقود على هذا الجهاز" value={h.length} note="تُحفظ في متصفحك فقط" icon={FileSignature} />
          <StatCard title="موقّعة من الطرفين" value={done} note="مكتملة التوقيع" icon={ShieldCheck} />
          <StatCard title="بانتظار المستأجر" value={h.length - done} note="موقّعة من المؤجر فقط" icon={PenLine} />
        </div>
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <Card><CardTitle>افتح عقداً موجوداً</CardTitle>
            <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); open(paste.trim()); }}>
              <input id="paste" dir="ltr" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="https://…#c=…" className="fy-focus h-12 rounded-full bg-muted px-5 text-start" />
              <div className="flex flex-wrap gap-3"><Magnetic onClick={() => open(paste.trim())} className="fy-primary">فتح والتحقق</Magnetic>
                <label className="fy-chip fy-focus inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-full px-5 text-sm font-medium"><ImageUp className="h-4 w-4" />مسح QR من صورة<input id="scanfile" type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const t = await C.decodeImage(f); if (!t) setErr("لم يُعثر على رمز QR في الصورة."); else open(t); }} /></label></div>
            </form>
            {err ? <p id="home-err" role="alert" className="mt-3 rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-2.5 text-sm text-[var(--fy-rose)]">{err}</p> : null}
            <div className="mt-5 border-t border-[var(--border)] pt-4"><p className="mb-2 text-sm text-muted-foreground">أو جرّب بدون إدخال بيانات <span className="ms-1 rounded-full bg-[var(--fy-amber-bg)] px-2.5 py-0.5 text-[12px] font-medium text-[var(--fy-amber)]">بيانات تجريبية</span></p>
              <button id="demo" type="button" className="fy-ghost fy-focus h-12 w-full rounded-full font-medium" onClick={async () => { const c = await C.demoContract(); (window as any).__demo = true; location.hash = "#" + C.toHash(c); }}>عقد تجريبي موقّع (مثال)</button></div>
          </Card>
          <Card><CardTitle>عقودك على هذا الجهاز</CardTitle>
            {h.length ? <ul className="mt-3 grid gap-2">{h.map((x) => <li key={x.no}><a href={"#" + x.hash} className="fy-focus flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3 hover:bg-[var(--fy-soft)]"><span className="min-w-0"><b className="block">{x.no}</b><small className="block truncate text-[var(--fy-faint)]">{x.l} ← {x.t}</small></span><span className={`flex-none rounded-full px-3 py-1 text-xs font-medium ${x.done ? "bg-[var(--fy-soft)] text-[var(--fy-text)]" : "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]"}`}>{x.done ? "موقّع من الطرفين" : "بانتظار المستأجر"}</span></a></li>)}</ul> : <p className="mt-3 leading-[1.9] text-muted-foreground">لا توجد عقود بعد. أنشئ عقداً جديداً أو افتح العقد التجريبي.</p>}
          </Card>
        </div>
        <Card><CardTitle>كيف يعمل؟</CardTitle>
          <ol className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{["يُكتب العقد من نموذج: الأطراف، العقار، المدة، الأجرة، وبنود قياسية تختارها.", "يوقّع المؤجر بمفتاح ينشئه متصفحه (ECDSA P-256). المفتاح الخاص لا يغادر الجهاز.", "يصل الرابط للمستأجر، فيراجع العقد ويوقّع. الرابط النهائي يحمل العقد والتوقيعين.", "أي شخص يفتح الرابط أو يمسح الرمز فيرى إن كان العقد سليماً أم عُدّل."].map((x, i) => <li key={i} className="flex gap-3"><span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-[var(--fy-soft)] font-bold text-[var(--fy-text)]">{i + 1}</span><span className="leading-[1.9] text-muted-foreground">{x}</span></li>)}</ol>
        </Card>
        <Card><CardTitle>ما الذي لا يفعله؟</CardTitle>
          <ul className="mt-3 list-disc space-y-2 ps-5 leading-[1.9] text-muted-foreground"><li>لا يتحقق من هوية الطرفين. الأسماء وأرقام الهوية يكتبها الموقّع بنفسه.</li><li>ليس تسجيلاً رسمياً ولا توثيقاً لدى جهة، وصلاحيته القانونية في ليبيا لم نتحقق منها.</li><li>البنود القياسية نموذج عام وليست استشارة قانونية، راجع محامياً قبل الاعتماد عليها.</li></ul></Card>
      </div>
    </motion.div>
  );
}

/* ---- wizard ---- */
function NewView() {
  const [step, setStep] = useState(0), [err, setErr] = useState("");
  const [f, setF] = useState({ ln: "", li: "", tn: "", ti: "", pt: "شقة", city: "", addr: "", amt: "", freq: "0", months: "12", start: C.today(), dep: "0", pay: "0", notice: "30", extra: "" });
  const [cl, setCl] = useState<number[]>(C.DEFAULT_CL);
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
      <div className="mb-4 flex gap-2">{dots.map((d) => <span key={d} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${d <= step ? "bg-[var(--fy-700)]" : "bg-[var(--border)]"}`} />)}</div>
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
          <div className="grid gap-3 sm:grid-cols-2"><Field label="مدة العقد (أشهر) *"><input id="r-months" dir="ltr" inputMode="numeric" value={f.months} onChange={(e) => set("months", e.target.value)} className={inp} /></Field><Field label="تاريخ البداية *"><input id="r-start" type="date" value={f.start} onChange={(e) => set("start", e.target.value)} className={inp} /></Field></div>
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
  const cls = !present ? "border-dashed border-[#a06e1e]/50 text-[#7c5a1c]" : ok ? "border-[#1f7a4d] bg-[#1f7a4d]/10 text-[#1f5d3d]" : "border-[#b42318] bg-[#b42318]/10 text-[#8a1b12]";
  return <motion.div initial={present ? { scale: 1.25, rotate: -6, opacity: 0 } : false} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", bounce: 0.3, duration: 0.7 }} className={`flex min-h-[124px] flex-col items-center justify-center gap-0.5 rounded-[18px] border-2 p-2.5 text-center text-[13px] ${cls}`}>
    <span>{role}</span>{present ? <><b className="text-[17px] text-[#2b2110]" style={{ fontFamily: "Amiri, Plex, serif" }}>{name}</b><span>{ok ? "توقيع سليم" : "توقيع غير صالح"}</span><code dir="ltr" className="break-all text-[11px]">{fp}</code></> : <b className="text-[#2b2110]">بانتظار التوقيع</b>}
  </motion.div>;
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
  const kvs = (rows: [string, string][]) => <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[16px]">{rows.map((x) => <div key={x[0]} className="contents"><dt className="text-[#7c5a1c]">{x[0]}</dt><dd className="break-words font-semibold">{x[1]}</dd></div>)}</dl>;
  const sec = (t: string, ch: ReactNode) => <div className="mt-5"><h3 className="mb-2 border-b border-[#a06e1e]/30 pb-1 font-display text-[18px] font-bold text-[#8a5f16]">{t}</h3>{ch}</div>;
  return (
    <motion.div key="c" variants={viewV} initial="hidden" animate="show">
      <motion.div variants={cardV} id="status" className={`mb-3 flex items-center gap-3 rounded-[20px] px-5 py-4 font-semibold leading-[1.7] ${cls[st[0]]}`}>{bad ? <ShieldAlert className="h-6 w-6 flex-none" /> : <ShieldCheck className="h-6 w-6 flex-none" />}<span>{st[1]}</span></motion.div>
      <Card className="!p-3 sm:!p-4">
        <div id="paper" className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#fbf4e2] via-[#f3e3bd] to-[#ead29c] p-5 text-[#2b2110] shadow-[var(--fy-shadow)] sm:p-8" style={{ fontFamily: "Amiri, Plex, serif" }}>
          <div className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#a06e1e]/50" />
          <div className="relative">
            <div className="text-center"><p className="text-[13px] text-[#7c5a1c]">عقد رقم {a[1]}{demo ? " (نموذج تجريبي)" : ""}</p><h2 className="font-display text-[36px] font-bold leading-[1.5]">عقد إيجار</h2><p className="text-[13px] text-[#7c5a1c]">حُرّر بتاريخ {a[2]}</p></div>
            {sec("أولاً: الطرفان", kvs([["المؤجر", a[3] + (a[4] ? ` (هوية: ${a[4]})` : "")], ["المستأجر", a[5] + (a[6] ? ` (هوية: ${a[6]})` : "")]]))}
            {sec("ثانياً: المأجور", kvs([["النوع", a[7]], ["المدينة", a[8]], ["الوصف", a[9]]]))}
            {sec("ثالثاً: المدة والأجرة", kvs([["المدة", `${months} شهراً، من ${a[13]} إلى ${C.addMonths(a[13], months)}`], ["الدفعة", `${C.num(rent)} د.ل (${C.FREQ[Number(a[11])][0]})`], ["إجمالي الأجرة", `${C.num(rent * n)} د.ل`], ["التأمين", Number(a[14]) > 0 ? C.num(a[14]) + " د.ل" : "لا يوجد"], ["طريقة الدفع", C.PAY[Number(a[16])]]]))}
            {sec("رابعاً: جدول الدفعات", <table className="w-full text-[15px]"><thead><tr className="text-[#7c5a1c]"><th className="py-1 text-start">#</th><th className="text-start">الاستحقاق</th><th className="text-start">المبلغ (د.ل)</th></tr></thead><tbody>{Array.from({ length: Math.min(n, 60) }, (_, i) => <tr key={i} className="border-t border-[#a06e1e]/25"><td className="py-1">{i + 1}</td><td dir="ltr" className="text-start">{C.addMonths(a[13], i * per)}</td><td dir="ltr" className="text-start">{C.num(rent)}</td></tr>)}</tbody></table>)}
            {sec("خامساً: البنود", <ol className="list-decimal space-y-1 ps-6 text-[16px] leading-[1.9]">{a[17].map((id: number) => { const c = C.CLAUSES.find((x) => x[0] === id); return c ? <li key={id}>{c[1]}</li> : null; })}<li>يُخطر الطرف الراغب في الإنهاء أو عدم التجديد الطرف الآخر كتابةً قبل {a[15]} يوماً.</li>{a[18] ? <li>{a[18]}</li> : null}</ol>)}
            <div className="mt-6 grid grid-cols-2 gap-3"><Stamp role="المؤجر" name={a[3]} ok={r.l} fp={r.fpL} present /><Stamp role="المستأجر" name={a[5]} ok={r.t} fp={r.fpT} present={!!o.sigT} /></div>
            <div className="mt-5 text-center">{qr ? <div id="qr" className="mx-auto w-fit rounded-2xl bg-white p-2"><img src={qr} alt="رمز QR للعقد" className="h-[236px] w-[236px]" /></div> : <p className="text-sm">الرابط أطول من أن يُحوَّل إلى QR</p>}<p className="mt-2 text-[13px] text-[#7c5a1c]">امسح للتحقق من العقد والتوقيعين</p></div>
          </div>
        </div>
      </Card>
      <Card className="print:hidden">
        <p className="leading-[1.9] text-muted-foreground">التحقق يثبت أن النص لم يتغير وأن كل توقيع صدر عن مفتاح مختلف. لا يثبت هوية الموقّع: الاسم والهوية يكتبهما من أنشأ العقد.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {!bad && !o.sigT ? <button id="sign-t" type="button" onClick={async () => { try { const k = await C.getOrMakeKey(); const s = await C.sign(k.priv, C.tenantMsg(o.arr, o.sigL)); location.hash = "#" + C.toHash({ ...o, sigT: s, pubT: k.pub }); } catch { setErr("تعذر التوقيع على هذا المتصفح."); } }} className="fy-primary fy-focus h-12 rounded-full font-medium sm:col-span-2">أنا المستأجر: توقيع العقد</button> : null}
          <button id="copy" type="button" onClick={() => { copy(link); setCp(true); setTimeout(() => setCp(false), 1500); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Copy className="h-4 w-4" />{cp ? "تم النسخ" : "نسخ رابط العقد"}</button>
          <button type="button" onClick={() => window.print()} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Printer className="h-4 w-4" />طباعة / حفظ PDF</button>
          {!bad && o.sigT ? <button id="tamper" type="button" onClick={() => { const x = JSON.parse(JSON.stringify(o.arr)); x[10] = String(Number(x[10]) - 100 > 0 ? Number(x[10]) - 100 : 1); location.hash = "#" + C.toHash({ ...o, arr: x }); }} className="fy-chip fy-focus h-12 rounded-full font-medium sm:col-span-2">جرّب التلاعب: غيّر الأجرة</button> : null}
        </div>
        {err ? <p role="alert" className="mt-3 text-sm text-[var(--fy-rose)]">{err}</p> : null}
        <p dir="ltr" className="mt-3 break-all text-start text-[11.5px] text-[var(--fy-faint)]">L {r.fpL}{r.fpT ? `  |  T ${r.fpT}` : ""}</p>
      </Card>
    </motion.div>
  );
}

function SettingsView({ dark, setDark, accent, setAccent }: { dark: boolean; setDark: (b: boolean) => void; accent: string; setAccent: (a: string) => void }) {
  return (
    <motion.div key="settings" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-set" title="الإعدادات" sub="المظهر وحدود المشروع." />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Card><CardTitle>المظهر</CardTitle><div className="mt-4"><Seg id="theme" label="السمة" value={dark ? "dark" : "light"} onChange={(v) => setDark(v === "dark")} options={[{ id: "light", label: "فاتح" }, { id: "dark", label: "داكن" }]} /></div>
          <p className="mb-2 mt-5 text-sm font-medium text-muted-foreground">اللون</p>
          <div className="flex gap-3">{ACCENTS.map((a) => <button key={a[0]} type="button" aria-label={a[1]} aria-pressed={accent === a[0]} onClick={() => setAccent(a[0])} className="fy-focus grid h-11 w-11 place-items-center rounded-full" style={{ background: a[0], boxShadow: accent === a[0] ? "0 0 0 3px var(--card),0 0 0 5px " + a[0] : undefined }}>{accent === a[0] ? <Check className="h-5 w-5 text-white" /> : null}</button>)}</div></Card>
        <Card><CardTitle>حدود صريحة</CardTitle><ul className="mt-3 list-disc space-y-2 ps-5 leading-[1.9] text-muted-foreground"><li>لا يوجد مستخدمون حتى الآن، وهو نموذج أولي يعمل فعلاً.</li><li>المفتاح الخاص محفوظ في متصفح الجهاز. فقدان بيانات المتصفح يعني فقدان القدرة على التوقيع بنفس المفتاح، والعقود الموقّعة تبقى سليمة.</li><li>ليس تسجيلاً أو توثيقاً رسمياً، والصلاحية القانونية لم نتحقق منها.</li></ul></Card>
      </div>
    </motion.div>
  );
}
const ACCENTS = [["#1d7347", "أخضر"], ["#1f4e8c", "أزرق"], ["#9a6a1c", "ذهبي"], ["#6d3f9e", "بنفسجي"]];

export default function App() {
  const [hash, setHash] = useState(location.hash.slice(1)), [dark, setDark] = useState(() => localStorage.getItem("aqd-dark") === "1"), [accent, setAccent] = useState(() => localStorage.getItem("aqd-accent") || "#1d7347");
  const [, tick] = useState(0);
  useEffect(() => { const h = () => { setHash(location.hash.slice(1)); scrollTop(); tick((x) => x + 1); }; addEventListener("hashchange", h); return () => removeEventListener("hashchange", h); }, []);
  useEffect(() => { localStorage.setItem("aqd-dark", dark ? "1" : "0"); localStorage.setItem("aqd-accent", accent); document.documentElement.style.background = dark ? "#0a0e0b" : "#e9ebe9"; }, [dark, accent]);
  const parsed = useMemo(() => (hash.startsWith("c=") ? C.parse(hash) : null), [hash]);
  const view: View = hash === "new" ? "new" : hash === "settings" ? "settings" : "home";
  const go = (v: View) => { location.hash = NAV.find((n) => n.id === v)!.hash || "#"; };
  const stats = { total: C.getHist().length };
  const demo = parsed?.arr[1] === "AQ-DEMO01";
  return (
    <MotionConfig reducedMotion="user">
      <style>{STYLE}{FONT_CSS}{FONT_CSS2}{"@media print{.fy-root>div>aside,.fy-root nav,.fy-root header,.fy-root footer{display:none!important}.fy-root{background:#fff!important}}"}</style>
      <div dir="rtl" lang="ar" className={`fy-root min-h-screen ${dark ? "fy-dark" : ""}`} style={{ ["--fy-a" as any]: accent }}>
        <div className="mx-auto flex max-w-[1500px] gap-5 p-3 pb-[120px] lg:p-5 lg:pb-5">
          <Sidebar view={view} go={go} stats={stats} />
          <div className="min-w-0 flex-1">
            <header className="mb-5 flex items-center gap-3 px-1 pt-1">
              <a href="#" className="flex items-center gap-2.5 lg:hidden"><Logo className="h-10 w-10 text-[var(--fy-mark)]" /><Wordmark size={32} /></a>
              <span className="ms-auto hidden items-center gap-2 rounded-full bg-card px-4 py-2 text-sm text-muted-foreground shadow-[var(--fy-shadow)] sm:flex"><span className="h-2 w-2 rounded-full bg-[var(--fy-700)]" />يعمل بدون إنترنت بعد أول تحميل</span>
              <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"} className="fy-focus ms-auto grid h-11 w-11 place-items-center rounded-full bg-card shadow-[var(--fy-shadow)] sm:ms-0">{dark ? <Sun className="h-5 w-5" strokeWidth={1.7} /> : <Moon className="h-5 w-5" strokeWidth={1.7} />}</button>
            </header>
            <main>
              {hash.startsWith("c=") && !parsed ? <Card><p role="alert" className="text-[var(--fy-rose)]">رابط العقد غير صالح أو مقطوع.</p><a href="#" className="fy-primary mt-3 flex h-12 items-center justify-center rounded-full font-medium">الرئيسية</a></Card> : null}
              <AnimatePresence mode="wait">
                {parsed ? <ContractView key={C.toHash(parsed).slice(-20)} o={parsed} demo={demo} /> : view === "new" ? <NewView key="n" /> : view === "settings" ? <SettingsView key="s" dark={dark} setDark={setDark} accent={accent} setAccent={setAccent} /> : <HomeView key="h" parsed={parsed} />}
              </AnimatePresence>
            </main>
            <footer className="mt-8 border-t border-[var(--border)] px-1 pt-4 text-[13px] leading-[1.9] text-[var(--fy-faint)]">
              <p>عقد نموذج تجريبي مفتوح المصدر. لا يتم حفظ أي بيانات خارج جهازك.</p>
              <p>التصميم مبني على قطعة مجانية «Project Management Dashboard» من Code and Chill (21st.dev)، بإعادة تخصيص كاملة. الخطوط: IBM Plex Sans Arabic وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، jsQR (Apache-2.0).</p>
            </footer>
          </div>
        </div>
        <TabBar view={view} go={go} />
      </div>
    </MotionConfig>
  );
}
