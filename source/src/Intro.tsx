import { IntroShell, BASE } from "./introkit";
const D = "M54.0 -269.0H34.0C28.0 -213.0 23.0 -143.0 23.0 -113.0C23.0 -22.0 62.0 5.0 127.0 5.0C185.0 5.0 251.0 -19.0 297.0 -51.0L336.0 -187.0L358.0 -134.0C399.0 -35.0 431.0 0.0 496.0 0.0C528.0 0.0 545.0 -17.0 545.0 -49.0V-189.0C484.0 -189.0 457.0 -192.0 439.0 -245.0L339.0 -537.0H319.0L246.0 -404.0L329.0 -203.0C290.0 -195.0 229.0 -183.0 160.0 -183.0C95.0 -183.0 65.0 -194.0 54.0 -269.0ZM979.0 0.0C1011.0 0.0 1028.0 -17.0 1028.0 -49.0V-189.0C978.0 -189.0 933.0 -190.0 893.0 -193.0C934.0 -236.0 958.0 -288.0 958.0 -352.0C958.0 -453.0 899.0 -499.0 820.0 -499.0C686.0 -499.0 580.0 -369.0 580.0 -261.0C580.0 -236.0 586.0 -212.0 597.0 -189.0C580.0 -189.0 563.0 -189.0 546.0 -189.0C512.0 -189.0 497.0 -174.0 497.0 -140.0V0.0C535.0 0.0 560.0 -4.0 593.0 -15.0L710.0 -76.0C792.0 -27.0 896.0 0.0 979.0 0.0ZM941.0 -653.0C942.0 -654.0 942.0 -667.0 941.0 -668.0L857.0 -752.0L782.0 -677.0L707.0 -752.0L622.0 -667.0V-654.0L707.0 -569.0L782.0 -644.0L857.0 -569.0ZM601.0 -301.0C633.0 -317.0 691.0 -332.0 750.0 -332.0C838.0 -332.0 899.0 -299.0 899.0 -222.0L795.0 -202.0C680.0 -219.0 625.0 -252.0 601.0 -301.0ZM1029.0 -189.0C996.0 -189.0 980.0 -173.0 980.0 -140.0V0.0C1127.0 0.0 1355.0 -33.0 1481.0 -88.0L1550.0 -215.0L1540.0 -233.0C1436.0 -213.0 1354.0 -206.0 1290.0 -206.0C1117.0 -206.0 1075.0 -261.0 1075.0 -284.0C1075.0 -309.0 1128.0 -346.0 1234.0 -346.0C1321.0 -346.0 1387.0 -321.0 1425.0 -297.0L1438.0 -304.0C1431.0 -364.0 1409.0 -519.0 1264.0 -519.0C1131.0 -519.0 1059.0 -388.0 1059.0 -281.0C1059.0 -245.0 1067.0 -215.0 1081.0 -189.0C1064.0 -189.0 1047.0 -189.0 1029.0 -189.0Z";
const CSS = BASE + `.Ix.A .skip{background:#221a12;color:#ffffff}
.A .doc{position:relative;width:min(74vw,300px);aspect-ratio:3/4;background:#ffffff;border:1.5px solid #221a12;border-radius:6px 14px 14px 6px;box-shadow:-9px 12px 0 #221a12;padding:26px 22px;display:flex;flex-direction:column;gap:14px;animation:adoc .7s cubic-bezier(.16,1,.3,1) both}
@keyframes adoc{from{transform:translateY(60px) rotate(-5deg);opacity:0}to{transform:none;opacity:1}}
.A .doc::before{content:"";position:absolute;inset-block:0;inset-inline-end:14px;width:2px;background:rgba(160,127,87,.45)}
.A .ln{display:block;height:2px;background:#221a12;opacity:.35;transform-origin:100% 50%;transform:scaleX(0);animation:aln .5s cubic-bezier(.4,0,.2,1) forwards}
.A .ln.l1{animation-delay:.55s;width:70%}.A .ln.l2{animation-delay:.68s}.A .ln.l3{animation-delay:.81s;width:85%}.A .ln.l4{animation-delay:1s;width:55%}
@keyframes aln{to{transform:scaleX(1)}}
.A .wmk{width:62%;margin:2px auto 0;display:block;overflow:visible}
.A .wmk path{fill:transparent;stroke:#221a12;stroke-width:9;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:adraw .9s .75s cubic-bezier(.4,0,.2,1) forwards,afill .4s 1.55s forwards}
@keyframes adraw{to{stroke-dashoffset:0}}@keyframes afill{to{fill:#a07f57;stroke:#a07f57}}
.A .seal{position:absolute;inset-block-end:-18px;inset-inline-start:-18px;width:84px;height:84px;border-radius:50%;border:3px double #a07f57;background:#ffffff;color:#a07f57;display:grid;place-items:center;opacity:0;transform:scale(2.4) rotate(-20deg);animation:aseal .35s 1.45s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes aseal{to{opacity:.95;transform:scale(1) rotate(-12deg)}}`;
export default function Intro() {
  return <IntroShell cls="Ix A" css={CSS} bg="#ffffff">
    <div className="doc"><i className="ln l1" /><i className="ln l2" /><i className="ln l3" />
      <svg className="wmk" viewBox="3 -772 1567 797" aria-label="عقد" role="img"><path pathLength="1" d={D} /></svg>
      <i className="ln l4" />
      <span className="seal" aria-hidden="true"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
    </div>
  </IntroShell>;
}
