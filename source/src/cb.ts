export const CB_CSS = `
.fy-root{--fy-a:#2a6f9a;--background:#e6ecef;--card:#fbfcfd;--muted:rgba(20,32,42,.06);--foreground:#14202a;--muted-foreground:#4c5a65;--border:rgba(20,32,42,.1);
  --cb-bg:#e6ecef;--cb-pane:rgba(255,255,255,.5);--cb-pane2:rgba(255,255,255,.66);--cb-pane3:rgba(255,255,255,.86);--cb-rim:rgba(255,255,255,.82);
  --cb-line:rgba(20,32,42,.09);--cb-line2:rgba(20,32,42,.16);--cb-pill:#14202a;--cb-onpill:#f3f7f8;--cb-dock:#14202a;--cb-ondock:#f3f7f8;
  --cb-mint:#a7e1ca;--cb-sky:#a9d2f1;--cb-lemon:#f1e08f;--cb-coral:#f6b4a3;
  --cb-ocean:color-mix(in srgb,var(--fy-a) 62%,#0c1c28);
  --cb-ma:color-mix(in srgb,var(--fy-a) 24%,#fff);--cb-mb:#bfe6d6;--cb-mc:#f6cfc7;
  --cb-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 24px 48px -30px rgba(28,60,82,.3);
  --cb-pop:0 24px 60px -18px rgba(20,40,56,.34),0 2px 6px rgba(20,40,56,.08);
  --fy-shadow:var(--cb-shadow);--fy-pop:var(--cb-pop);--fy-soft:color-mix(in srgb,var(--fy-a) 11%,transparent);--fy-faint:#5f6d78;
  --fy-line:rgba(20,32,42,.16);--fy-text:color-mix(in srgb,var(--fy-a) 80%,#000);--fy-mark:var(--fy-a);
  color:var(--foreground);background:var(--cb-bg);position:relative;isolation:isolate}
.fy-root.fy-dark{--background:#0c1216;--cb-bg:#0c1216;--card:#1a242b;--muted:rgba(255,255,255,.065);--foreground:#e8eef1;--muted-foreground:#a7b3bb;--border:rgba(255,255,255,.1);
  --cb-pane:rgba(255,255,255,.05);--cb-pane2:rgba(255,255,255,.085);--cb-pane3:#1d272e;--cb-rim:rgba(255,255,255,.075);--cb-line:rgba(255,255,255,.085);--cb-line2:rgba(255,255,255,.16);
  --cb-pill:#e8eef1;--cb-onpill:#0f171c;--cb-dock:#202b33;--cb-ondock:#e8eef1;
  --cb-ma:color-mix(in srgb,var(--fy-a) 30%,transparent);--cb-mb:rgba(46,160,128,.24);--cb-mc:rgba(230,120,95,.15);
  --cb-ocean:color-mix(in srgb,var(--fy-a) 40%,#0c1216);
  --cb-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 24px 48px -30px rgba(0,0,0,.7);--cb-pop:0 24px 60px -18px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08);
  --fy-line:rgba(255,255,255,.16);--fy-faint:#8d9aa3;--fy-text:color-mix(in srgb,var(--fy-a) 55%,#fff);--fy-mark:color-mix(in srgb,var(--fy-a) 55%,#fff)}
.cb-mesh{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.cb-mesh i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.95}
.cb-mesh i:nth-child(1){width:62vmax;height:62vmax;right:-18vmax;top:-24vmax;background:radial-gradient(closest-side,var(--cb-ma),transparent);animation:cb-a 26s ease-in-out infinite alternate}
.cb-mesh i:nth-child(2){width:70vmax;height:70vmax;left:-24vmax;bottom:-30vmax;background:radial-gradient(closest-side,var(--cb-mb),transparent);animation:cb-b 32s ease-in-out infinite alternate}
.cb-mesh i:nth-child(3){width:46vmax;height:46vmax;left:8vmax;top:-16vmax;background:radial-gradient(closest-side,var(--cb-mc),transparent);animation:cb-c 22s ease-in-out infinite alternate}
@keyframes cb-a{to{transform:translate3d(-8vmax,6vmax,0) scale(1.08)}}@keyframes cb-b{to{transform:translate3d(7vmax,-5vmax,0) scale(1.1)}}@keyframes cb-c{to{transform:translate3d(6vmax,7vmax,0) scale(.92)}}
.cb-pane{position:relative;min-width:0;border-radius:22px;background:var(--cb-pane);box-shadow:inset 0 0 0 1px var(--cb-rim),var(--cb-shadow)}
.cb-tile{border-radius:22px;color:#14202a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.4)}
.cb-tile.t-ocean{background:var(--cb-ocean);color:#f3f7f8}.cb-tile.t-mint{background:var(--cb-mint)}.cb-tile.t-sky{background:var(--cb-sky)}.cb-tile.t-lemon{background:var(--cb-lemon)}
.fy-dark .cb-tile.t-mint,.fy-dark .cb-tile.t-sky,.fy-dark .cb-tile.t-lemon{background:var(--cb-pane2);color:var(--foreground);box-shadow:inset 0 0 0 1px var(--cb-rim)}
.fy-primary{color:var(--cb-onpill)!important;background:var(--cb-pill)!important;box-shadow:none}
.fy-primary:hover{background:color-mix(in srgb,var(--cb-pill) 84%,var(--fy-a))!important}
.fy-ghost{color:var(--foreground);background:var(--cb-pane2);box-shadow:inset 0 0 0 1px var(--cb-line2)}
.fy-ghost:hover{background:var(--cb-pane3)}
.fy-chip{background:var(--cb-pane2);box-shadow:inset 0 0 0 1px var(--cb-line2)}.fy-chip:hover{background:var(--cb-pane3)}
.fy-root input:not([type=checkbox]):not([type=file]),.fy-root select,.fy-root textarea{background:var(--cb-pane2)!important;box-shadow:inset 0 0 0 1px var(--cb-line2)!important;color:var(--foreground)}
.fy-root .bg-muted{background:var(--muted)}
.fy-focus:focus-visible,.fy-focus-in:focus-visible{outline:2px solid var(--foreground);outline-offset:2px;box-shadow:none}
.cb-dock{background:var(--cb-dock);color:var(--cb-ondock);box-shadow:0 0 0 1px rgba(255,255,255,.1),0 20px 40px -14px rgba(10,20,30,.6)}
.cb-dbtn{position:relative;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;opacity:.74;transition:opacity .2s,background-color .2s}
.cb-dbtn:hover,.cb-dbtn[aria-current=page]{opacity:1;background:rgba(255,255,255,.14)}
.cb-dbtn[aria-current=page]::after{content:'';position:absolute;bottom:3px;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--cb-mint)}
@media(min-width:1024px){.cb-dbtn[aria-current=page]::after{bottom:auto;left:auto;right:auto;inset-inline-start:3px;top:50%;margin:-2.5px 0 0}}
.cb-tip{position:absolute;inset-inline-start:calc(100% + 14px);top:50%;translate:0 -50%;padding:6px 10px;border-radius:10px;background:var(--card);color:var(--foreground);box-shadow:var(--cb-pop);font-size:12.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s;display:none}
@media(min-width:1024px){.cb-tip{display:block}.cb-dbtn:hover .cb-tip{opacity:1}}
.cb-ping::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid currentColor;opacity:0;animation:cb-pg 2.2s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes cb-pg{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}
@media (prefers-reduced-motion:reduce){.cb-mesh i,.cb-ping::after{animation:none}}
`;
