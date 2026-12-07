export const CB_CSS = `
.fy-root{--fy-a:#9b7b55;--background:#faebd7;--card:#fefaf5;--muted:rgba(34,26,18,.06);--foreground:#221a12;--muted-foreground:#6b5237;--border:rgba(34,26,18,.16);
  --cb-ink:#221a12;--cb-bg:#faebd7;--cb-pane:#fefaf5;--cb-pane2:#fefaf5;--cb-pane3:#ffffff;--cb-rim:rgba(34,26,18,.9);--cb-rule:rgba(34,26,18,.06);
  --cb-line:rgba(34,26,18,.14);--cb-line2:rgba(34,26,18,.62);--cb-pill:#ad8e66;--cb-onpill:#221a12;--cb-dock:#221a12;--cb-ondock:#faebd7;
  --cb-mint:#edd7bb;--cb-sky:#fefaf5;--cb-lemon:#e9d2b3;--cb-coral:#9b7b55;
  --cb-ocean:#221a12;--cb-ma:transparent;--cb-mb:transparent;--cb-mc:transparent;
  --cb-shadow:-4px 5px 0 #221a12;--cb-pop:-6px 8px 0 #221a12;
  --fy-shadow:var(--cb-shadow);--fy-pop:var(--cb-pop);--fy-soft:color-mix(in srgb,var(--fy-a) 12%,transparent);--fy-faint:#795d3d;
  --fy-line:rgba(34,26,18,.62);--fy-text:color-mix(in srgb,var(--fy-a) 78%,#1f1810);--fy-mark:var(--fy-a);
  color:var(--foreground);background:var(--cb-bg);position:relative;isolation:isolate}
.fy-root.fy-dark{--background:#1f1810;--cb-bg:#1f1810;--card:#281f15;--muted:rgba(255,255,255,.06);--foreground:#faebd7;--muted-foreground:#c9aa80;--border:rgba(255,255,255,.14);
  --cb-ink:#faebd7;--cb-pane:#281f15;--cb-pane2:#30251a;--cb-pane3:#392c20;--cb-rim:rgba(250,235,215,.38);--cb-rule:rgba(250,235,215,.05);--cb-line:rgba(255,255,255,.1);--cb-line2:rgba(250,235,215,.4);
  --cb-pill:#a98962;--cb-onpill:#1f1810;--cb-dock:#30251a;--cb-ondock:#faebd7;--cb-mint:#3e3022;--cb-sky:#281f15;--cb-lemon:#d5b68b;--cb-ocean:#a98962;
  --cb-shadow:-4px 5px 0 rgba(31,24,16,.55);--cb-pop:-6px 8px 0 rgba(31,24,16,.6);
  --fy-line:rgba(250,235,215,.4);--fy-faint:#ac8c65;--fy-text:color-mix(in srgb,var(--fy-a) 55%,#ffffff);--fy-mark:color-mix(in srgb,var(--fy-a) 55%,#ffffff)}
.cb-mesh{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0 35px,var(--cb-rule) 35px 36px)}
.cb-mesh i{display:none}
.cb-mesh::after{content:"";position:absolute;inset-block:0;inset-inline-end:22px;width:2px;background:rgba(155,123,85,.32)}
.cb-pane{position:relative;min-width:0;border-radius:14px;background:var(--cb-pane);border:1.5px solid var(--cb-rim);box-shadow:var(--cb-shadow)}
.cb-tile{border-radius:14px;color:#221a12;border:1.5px solid var(--cb-rim);box-shadow:var(--cb-shadow)}
.cb-tile.t-ocean{background:var(--cb-ocean);color:#faebd7}.cb-tile.t-mint{background:var(--cb-mint)}.cb-tile.t-sky{background:var(--cb-sky)}.cb-tile.t-lemon{background:var(--cb-lemon)}
.fy-dark .cb-tile{color:#faebd7}.fy-dark .cb-tile.t-ocean{color:#1f1810}.fy-dark .cb-tile.t-lemon{color:#1f1810}
.fy-primary{color:var(--cb-onpill)!important;background:var(--cb-pill)!important;font-weight:700;box-shadow:inset 0 0 0 1.5px var(--cb-ink),-3px 4px 0 var(--cb-ink);transition:transform .15s,box-shadow .15s}
.fy-primary:hover{transform:translate(1px,-1px);box-shadow:inset 0 0 0 1.5px var(--cb-ink),-4px 5px 0 var(--cb-ink)}
.fy-primary:active{transform:translate(-2px,3px);box-shadow:inset 0 0 0 1.5px var(--cb-ink),0 0 0 var(--cb-ink)}
.fy-ghost{color:var(--foreground);background:var(--cb-pane2);box-shadow:inset 0 0 0 1.5px var(--cb-line2)}
.fy-ghost:hover{background:var(--fy-soft)}
.fy-chip{background:var(--cb-pane2);box-shadow:inset 0 0 0 1.5px var(--cb-line2)}.fy-chip:hover{background:var(--fy-soft)}
.fy-root input:not([type=checkbox]):not([type=file]),.fy-root select,.fy-root textarea{background:var(--cb-pane2)!important;box-shadow:inset 0 0 0 1.5px var(--cb-line2)!important;color:var(--foreground)}
.fy-root input:focus,.fy-root select:focus,.fy-root textarea:focus{box-shadow:inset 0 0 0 2px var(--fy-a)!important;outline:none}
.fy-root .bg-muted{background:var(--muted)}
.fy-focus:focus-visible,.fy-focus-in:focus-visible{outline:2px solid var(--fy-a);outline-offset:2px;box-shadow:none}
.cb-dock{background:var(--cb-dock);color:var(--cb-ondock);box-shadow:0 0 0 1.5px var(--cb-ink),-4px 5px 0 var(--cb-ink)}
.cb-dbtn{position:relative;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;opacity:.74;transition:opacity .2s,background-color .2s}
.cb-dbtn:hover,.cb-dbtn[aria-current=page]{opacity:1;background:rgba(255,255,255,.14)}
.cb-dbtn[aria-current=page]::after{content:'';position:absolute;bottom:3px;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#cfb086}
@media(min-width:1024px){.cb-dbtn[aria-current=page]::after{bottom:auto;left:auto;right:auto;inset-inline-start:3px;top:50%;margin:-2.5px 0 0}}
.cb-tip{position:absolute;inset-inline-start:calc(100% + 14px);top:50%;translate:0 -50%;padding:6px 10px;border-radius:10px;background:var(--card);color:var(--foreground);box-shadow:var(--cb-pop);font-size:12.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;display:none;transition:opacity .15s}
@media(min-width:1024px){.cb-tip{display:block}.cb-dbtn:hover .cb-tip{opacity:1}}
.cb-ping::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid currentColor;opacity:0;animation:cb-pg 2.2s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes cb-pg{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}
@media (prefers-reduced-motion:reduce){.cb-ping::after{animation:none}}
`;
