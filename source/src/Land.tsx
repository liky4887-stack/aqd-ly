import { useEffect, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { WM } from "./wm";
import * as C from "./core";
import { Pull, Rev, useTyped, useFine, usePointer, EASE } from "./landkit";
const GREET = "أهلاً، أنا عقد.";
const STEPS = [["اكتب العقد", "الأطراف والعقار والمدة والأجرة بالدينار الليبي، وبنود جاهزة تختار منها."], ["وقّع وأرسل الرابط", "يوقّع المؤجر بمفتاح ينشئه المتصفح ولا يغادر جهازه، ثم يرسل الرابط بواتساب ليراجعه المستأجر ويوقّع."], ["تحقّق في أي وقت", "يفتح أي شخص الرابط أو الرمز فيرى إن كان العقد سليماً أم عُدّل بعد التوقيع."]];
const LIMITS = ["لا يتحقق من هوية الطرفين. الأسماء وأرقام الهوية يكتبها الموقّع بنفسه.", "ليس تسجيلاً رسمياً ولا توثيقاً لدى جهة، وصلاحيته القانونية في ليبيا لم نتحقق منها.", "البيانات على جهازك فقط. إن مسحت المتصفح فقدتها ومعها مفتاح التوقيع، فاحفظ نسخة احتياطية.", "نموذج أولي يعمل فعلاً، وليس له مستخدمون حتى الآن."];
const CSS = `
.L{--paper:#ffffff;--ink:#221a12;--mut:#795d3d;--coral:#a07f57;--coral-d:#806241;--mark:#f2dec1;--rule:rgba(34,26,18,.12);background:var(--paper);color:var(--ink);min-height:100vh;font-family:"Plex","Segoe UI",Tahoma,sans-serif;overflow-x:hidden;position:relative}
.L *{box-sizing:border-box}
.L .ruled{background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 35px,var(--rule) 35px,var(--rule) 36px);background-position:0 12px}
.L .margin::before{content:"";position:absolute;inset-block:0;inset-inline-start:28px;width:2px;background:rgba(160,127,87,.35)}
.L .disp{font-family:"Aref","Plex",serif;font-weight:700}
.L .btn{display:inline-flex;align-items:center;gap:10px;border:0;border-radius:99px;background:var(--ink);color:var(--paper);font:600 16px "Plex",sans-serif;padding:5px 22px 5px 5px;cursor:pointer;text-decoration:none;transition:gap .25s,transform .2s}
.L .btn:hover{gap:16px}.L .btn:active{transform:scale(.97)}
.L .btn i{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--coral);color:#ffffff;font-style:normal;font-size:18px}
.L .btn.pad{padding-inline-start:22px;padding-inline-end:5px}
.L a:focus-visible,.L button:focus-visible{outline:3px solid var(--coral);outline-offset:3px}
.L .mk{position:relative;display:inline-block;z-index:0}
.L .mk::before{content:"";position:absolute;inset:55% -4px -2px -4px;background:var(--mark);z-index:-1;border-radius:3px;transform:scaleX(var(--s,0));transform-origin:right;transition:transform 1.1s cubic-bezier(.16,1,.3,1)}
.L .mk.on::before{--s:1}
.L .tile{background:#ffffff;border:1.5px solid var(--ink);border-radius:18px;padding:20px;box-shadow:4px 5px 0 var(--ink)}
.L .tape{position:absolute;top:-12px;inset-inline-start:50%;width:84px;height:24px;background:rgba(242,222,193,.7);transform:translateX(50%) rotate(-3deg);box-shadow:0 1px 2px rgba(31,24,16,.15)}
.L .sk{display:block;height:9px;border-radius:9px;background:rgba(34,26,18,.12)}
@media(prefers-reduced-motion:reduce){.L .mk::before{transition:none;--s:1}}
`;
function Stamp({ go }: { go: boolean }) {
  return <motion.div aria-hidden="true" initial={{ scale: 2.2, opacity: 0, rotate: -2 }} animate={go ? { scale: 1, opacity: 0.92, rotate: -12 } : {}} transition={{ duration: 0.45, ease: [0.2, 1.4, 0.4, 1] }} style={{ width: 132, height: 132, borderRadius: "50%", border: "4px double var(--coral-d)", color: "var(--coral-d)", display: "grid", placeItems: "center", textAlign: "center", mixBlendMode: "multiply", background: "radial-gradient(circle,transparent 58%,rgba(160,127,87,.07))" }}>
    <div><div className="disp" style={{ fontSize: 34, lineHeight: 1.3 }}>موقّع</div><div style={{ fontSize: 11, letterSpacing: 0, borderTop: "2px solid currentColor", marginTop: 3, paddingTop: 3 }}>نموذج أولي</div></div>
  </motion.div>;
}
function Sketch({ p, qr }: { p: { x: number; y: number }; qr: string }) {
  const d = (k: number) => ({ transform: `translate(${p.x * k}px,${p.y * k}px)` });
  const stroke = { fill: "none", stroke: "#55422d", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const draw = (delay: number) => ({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 1.4, delay, ease: "easeInOut" as const } });
  return <div aria-hidden="true" style={{ position: "relative", width: "100%", maxWidth: 440, aspectRatio: "1/1.08", margin: "0 auto", transition: "transform .2s ease-out", ...d(-14) }}>
    <svg viewBox="0 0 400 430" style={{ width: "100%", height: "100%", overflow: "visible" }}>
      <motion.path {...stroke} {...draw(0.2)} d="M52 22 L318 16 L326 400 L46 410 Z" />
      <motion.path {...stroke} {...draw(0.5)} d="M84 70 H230 M84 98 H282 M84 126 H262 M84 154 H292 M84 182 H210" />
      <motion.path {...stroke} stroke="#a07f57" {...draw(1.1)} d="M84 330 C104 296 118 352 134 316 C148 288 158 346 176 318 C190 298 204 330 224 312" />
      <motion.path {...stroke} {...draw(0.9)} d="M232 232 L286 190 L340 232 V300 H232 Z M270 300 V262 H302 V300" />
      <motion.path {...stroke} {...draw(1.3)} d="M84 360 H168 M204 360 H288" />
    </svg>
    {qr ? <motion.img alt="" src={qr} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 0.7, ease: EASE }} style={{ position: "absolute", insetInlineEnd: "6%", top: "14%", width: 92, height: 92, background: "#ffffff", padding: 6, borderRadius: 8, border: "1.5px solid var(--ink)", imageRendering: "pixelated", transform: "rotate(4deg)" }} /> : null}
    <div style={{ position: "absolute", insetInlineStart: "-2%", bottom: "-4%", ...d(10) }}><StampOnce /></div>
  </div>;
}
function StampOnce() { const [go, setGo] = useState(false); useEffect(() => { const t = setTimeout(() => setGo(true), 2300); return () => clearTimeout(t); }, []); return <Stamp go={go} />; }
const Mk = ({ children, on }: { children: string; on: boolean }) => <span className={`mk ${on ? "on" : ""}`}>{children}</span>;
export default function Land() {
  const rm = useReducedMotion(), fine = useFine(), p = usePointer(fine);
  const { shown, done } = useTyped(GREET, 400, 85);
  const [docked, setDocked] = useState(false), [mk, setMk] = useState(false);
  useEffect(() => { if (!done) return; const a = setTimeout(() => setDocked(true), rm ? 0 : 700), b = setTimeout(() => setMk(true), rm ? 0 : 1300); return () => { clearTimeout(a); clearTimeout(b); }; }, [done, rm]);
  const [qr, setQr] = useState("");
  useEffect(() => { try { setQr(C.qrDataUrl(location.href.split("#")[0], 4)); } catch {} }, []);
  const greet = (big: boolean) => <motion.span layoutId="greet" className="disp" style={{ fontSize: big ? "clamp(34px,9vw,64px)" : 20, display: "inline-block", whiteSpace: "nowrap", color: big ? "var(--coral-d)" : "var(--ink)" }}>{big ? shown : GREET}{big && !done ? <span style={{ borderInlineStart: "3px solid currentColor", marginInlineStart: 2 }} /> : null}</motion.span>;
  const cl = C.CLAUSES.slice(0, 3);
  return (
    <div className="L" dir="rtl" lang="ar">
      <style>{CSS}</style>
      <LayoutGroup>
        <header style={{ position: "sticky", top: 0, zIndex: 30, background: "rgba(255,255,255,.92)", backdropFilter: "blur(8px)", borderBottom: "1.5px solid var(--ink)" }}>
          <div style={{ maxWidth: 1120, margin: "0 auto", padding: "10px 20px", display: "flex", alignItems: "center", gap: 16, minHeight: 58 }}>
            <a href="#" aria-label="عقد" style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--ink)", textDecoration: "none", minWidth: 0 }}><img src="icon.svg" alt="" width="34" height="34" /><WM size={30} /></a>
            <div style={{ flex: 1, minWidth: 0, textAlign: "center" }}>{docked ? greet(false) : null}</div>
            <nav aria-label="أقسام الصفحة" style={{ display: "flex", gap: 18, fontSize: 14, alignItems: "center" }}>
              {[["#how", "كيف يعمل"], ["#feat", "ما فيه"], ["#limits", "الحدود"]].map((x) => <a key={x[0]} href={x[0]} className="hide-sm" style={{ color: "var(--mut)", textDecoration: "none" }}>{x[1]}</a>)}
              <a href="#app" style={{ color: "var(--paper)", background: "var(--ink)", padding: "12px 18px", borderRadius: 99, textDecoration: "none", fontWeight: 600, whiteSpace: "nowrap" }}>افتح التطبيق</a>
            </nav>
          </div>
        </header>
        <style>{"@media(max-width:700px){.L .hide-sm{display:none}}"}</style>
        <section className="ruled margin" style={{ position: "relative", padding: "44px 20px 64px", minHeight: "calc(100vh - 58px)", display: "grid", alignItems: "center" }}>
          <div style={{ maxWidth: 1120, margin: "0 auto", display: "grid", gap: 36, alignItems: "center", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", paddingInlineStart: 28 }}>
            <div>
              <div style={{ minHeight: 78 }}>{!docked ? greet(true) : <span style={{ display: "block", height: 1 }} />}</div>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={docked || rm ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, ease: EASE }} style={{ color: "var(--mut)", fontSize: 14, margin: "4px 0 10px", fontWeight: 500 }}>عقد إيجار، من الهاتف</motion.p>
              <h1 style={{ margin: 0, fontSize: "clamp(40px,8.4vw,84px)", lineHeight: 1.45, fontWeight: 700 }} className="disp">
                <motion.span initial={{ opacity: 0, y: 24 }} animate={docked || rm ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.1, ease: EASE }} style={{ display: "block" }}>عقد إيجار</motion.span>
                <motion.span initial={{ opacity: 0, y: 24 }} animate={docked || rm ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.3, ease: EASE }} style={{ display: "block" }}><Mk on={mk}>لا يتغير</Mk> بعد التوقيع.</motion.span>
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={docked || rm ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.55, ease: EASE }} style={{ maxWidth: "46ch", fontSize: 18, lineHeight: 2, color: "var(--mut)", margin: "18px 0 26px" }}>اكتب العقد من نموذج بسيط، ووقّعه أنت والمستأجر من الهاتف. أي تعديل على النص بعد ذلك يظهر فوراً لكل من يفتح الرابط.</motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={docked || rm ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.75, ease: EASE }} style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
                <a href="#new" className="btn pad"><i aria-hidden="true">←</i>عقد جديد</a>
                <a href="#app" style={{ color: "var(--ink)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 6 }}>افتح التطبيق</a>
              </motion.div>
            </div>
            <Sketch p={p} qr={qr} />
          </div>
        </section>
      </LayoutGroup>
      <section style={{ padding: "72px 20px", borderTop: "1.5px solid var(--ink)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <Rev><p style={{ color: "var(--coral-d)", fontWeight: 700, margin: 0 }}>المشكلة</p></Rev>
          <h2 className="disp" style={{ fontSize: "clamp(30px,6vw,52px)", lineHeight: 1.5, margin: "8px 0 18px" }}><Pull text="الورقة تُوقَّع، والإثبات يضيع." /></h2>
          <Rev delay={0.1}><p style={{ fontSize: 19, lineHeight: 2.1, color: "var(--mut)", maxWidth: "60ch" }}>عقد الإيجار يُكتب على ورقة أو في رسالة. وبعد التوقيع يصعب على أي طرف أن يثبت أن النص الذي بين يديه هو نفسه الذي وُقّع: صفحة تُستبدل أو بند يُعدَّل، ولا شيء يكشف ذلك.</p></Rev>
        </div>
      </section>
      <section id="how" style={{ padding: "72px 20px", background: "#fbf4e8", borderBlock: "1.5px solid var(--ink)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <h2 className="disp" style={{ fontSize: "clamp(28px,5vw,44px)", margin: "0 0 40px" }}><Pull text="ثلاث خطوات على الورق" /></h2>
          <div style={{ display: "grid", gap: 28, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,290px),1fr))" }}>
            {STEPS.map((s, i) => <Rev key={i} delay={i * 0.1}><div className="tile" style={{ position: "relative", transform: `rotate(${[-1.4, 1, -0.6][i]}deg)`, minHeight: 190 }}><span className="tape" aria-hidden="true" /><div className="disp" style={{ fontSize: 56, color: "var(--coral)", lineHeight: 1 }}>{["١", "٢", "٣"][i]}</div><h3 style={{ fontSize: 21, margin: "8px 0 6px" }}>{s[0]}</h3><p style={{ margin: 0, lineHeight: 1.95, color: "var(--mut)" }}>{s[1]}</p></div></Rev>)}
          </div>
        </div>
      </section>
      <section id="feat" style={{ padding: "80px 20px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <h2 className="disp" style={{ fontSize: "clamp(28px,5vw,44px)", margin: "0 0 8px" }}><Pull text="ما فيه فعلاً اليوم" /></h2>
          <Rev><p style={{ color: "var(--mut)", margin: "0 0 36px" }}>كل ما تراه هنا موجود في التطبيق ويعمل على جهازك.</p></Rev>
          <div style={{ display: "grid", gap: 22, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))" }}>
            <Rev><div className="tile" style={{ height: "100%" }}><h3 style={{ margin: "0 0 12px" }}>بنود جاهزة</h3>{cl.map((c) => <p key={c[0]} style={{ margin: "0 0 10px", fontSize: 14, lineHeight: 1.8, display: "flex", gap: 10 }}><span style={{ flex: "none", width: 18, height: 18, border: "1.5px solid var(--ink)", borderRadius: 4, background: "var(--mark)", display: "grid", placeItems: "center", fontSize: 12, marginTop: 4 }}>✓</span><span style={{ color: "var(--mut)" }}>{c[1].length > 70 ? c[1].slice(0, 70) + "…" : c[1]}</span></p>)}<p style={{ margin: 0, fontSize: 13, color: "var(--coral-d)", fontWeight: 600 }}>{C.CLAUSES.length} بنداً تختار منها</p></div></Rev>
            <Rev delay={0.08}><div className="tile" style={{ height: "100%" }}><h3 style={{ margin: "0 0 12px" }}>كشف التعديل</h3><div style={{ display: "grid", gap: 10 }}><div style={{ background: "#ffffff", border: "1.5px solid #765a3c", borderRadius: 12, padding: "10px 14px", color: "#765a3c", fontWeight: 700 }}>✓ العقد سليم</div><div style={{ background: "#ffffff", border: "1.5px solid var(--coral-d)", borderRadius: 12, padding: "10px 14px", color: "var(--coral-d)", fontWeight: 700 }}>✕ عُدّل بعد التوقيع</div></div><p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: 1.9, color: "var(--mut)" }}>التوقيع يغطي كل حرف في العقد. أي تغيير يُظهر الحالة الثانية.</p></div></Rev>
            <Rev delay={0.16}><div className="tile" style={{ height: "100%" }}><h3 style={{ margin: "0 0 12px" }}>واتساب ورمز QR</h3><div style={{ background: "#ffffff", border: "1.5px solid var(--ink)", borderRadius: "14px 14px 14px 2px", padding: "10px 14px", fontSize: 14, lineHeight: 1.8 }}>عقد الإيجار جاهز للمراجعة والتوقيع:<br /><span dir="ltr" style={{ color: "#856643", fontSize: 12 }}>…#c=WzEsIn…</span></div><p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: 1.9, color: "var(--mut)" }}>أرسل الرابط أو احفظ الرمز كصورة. الرابط نفسه يحمل العقد.</p></div></Rev>
            <Rev><div className="tile" style={{ height: "100%" }}><h3 style={{ margin: "0 0 12px" }}>يعمل بلا إنترنت</h3><p style={{ margin: 0, lineHeight: 1.95, color: "var(--mut)" }}>بعد أول تحميل يعمل التطبيق كله بدون اتصال، من التوقيع إلى الفحص. لا يُرسل شيء إلى أي خادم.</p></div></Rev>
            <Rev delay={0.08}><div className="tile" style={{ height: "100%" }}><h3 style={{ margin: "0 0 12px" }}>طباعة و PDF</h3><div style={{ display: "grid", gap: 8 }}><i className="sk" style={{ width: "90%" }} /><i className="sk" style={{ width: "100%" }} /><i className="sk" style={{ width: "70%" }} /></div><p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: 1.9, color: "var(--mut)" }}>نسخة مرتبة للطباعة أو الحفظ بصيغة PDF من المتصفح.</p></div></Rev>
            <Rev delay={0.16}><div className="tile" style={{ height: "100%" }}><h3 style={{ margin: "0 0 12px" }}>نسخة احتياطية</h3><p style={{ margin: 0, lineHeight: 1.95, color: "var(--mut)" }}>عقودك ومفتاحك على جهازك فقط. احفظ ملف نسخة واستعده على أي هاتف.</p></div></Rev>
          </div>
        </div>
      </section>
      <section id="limits" style={{ padding: "72px 20px", background: "var(--ink)", color: "var(--paper)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 className="disp" style={{ fontSize: "clamp(28px,5vw,44px)", margin: "0 0 8px" }}><Pull text="حدود صريحة" /></h2>
          <p style={{ opacity: 0.7, margin: "0 0 28px" }}>نقولها قبل أن تسأل.</p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 16 }}>{LIMITS.map((x, i) => <Rev key={i} delay={i * 0.06}><li style={{ display: "flex", gap: 14, lineHeight: 1.95, fontSize: 17 }}><span style={{ flex: "none", width: 22, height: 22, marginTop: 6, border: "2px solid var(--mark)", borderRadius: 5, display: "grid", placeItems: "center", color: "var(--mark)", fontSize: 14 }}>!</span><span>{x}</span></li></Rev>)}</ul>
        </div>
      </section>
      <section style={{ padding: "88px 20px", textAlign: "center" }} className="ruled">
        <Rev><h2 className="disp" style={{ fontSize: "clamp(36px,8vw,76px)", margin: "0 0 20px", lineHeight: 1.4 }}>ابدأ عقدك الآن</h2><p style={{ color: "var(--mut)", margin: "0 auto 28px", maxWidth: "40ch", fontSize: 18, lineHeight: 1.9 }}>لا حساب ولا تثبيت. اكتب أول عقد في دقائق وأرسل الرابط.</p><a href="#new" className="btn pad"><i aria-hidden="true">←</i>عقد جديد</a></Rev>
      </section>
      <footer style={{ borderTop: "1.5px solid var(--ink)", padding: "26px 20px 40px", fontSize: 13, lineHeight: 1.95, color: "var(--mut)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
            <p><a href="#about" style={{ color: "inherit" }}>عن المشروع</a> · <a href="#privacy" style={{ color: "inherit" }}>الخصوصية</a> · <a href="#terms" style={{ color: "inherit" }}>الشروط</a></p>
          <p style={{ margin: 0 }}>عقد نموذج أولي مفتوح المصدر. لا يتم حفظ أي بيانات خارج جهازك.</p>
          <p style={{ margin: "6px 0 0" }}>أسلوب الصفحة مستلهم من فكرة المفكرة الورقية بكود أصلي. الخطوط: Readex Pro وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، motion (MIT).</p>
        </div>
      </footer>
    </div>
  );
}
