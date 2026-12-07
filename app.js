(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ALG = { name: "ECDSA", namedCurve: "P-256" }, SIG = { name: "ECDSA", hash: "SHA-256" };
  var enc = new TextEncoder(), dec = new TextDecoder();
  var FREQ = [["شهري", 1], ["كل 3 أشهر", 3], ["كل 6 أشهر", 6], ["سنوي", 12]];
  var PAY = ["نقداً", "تحويل مصرفي", "تطبيق مصرفي / QR"];
  // Standard clauses. The contract stores only the ids, the text below is the clause set version 1.
  var CLAUSES = [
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
    [12, "إن كان المأجور مفروشاً فيُرفق الطرفان جرداً بمحتوياته وحالتها عند التسليم."]
  ];
  var DEFAULT_CL = [1, 2, 3, 4, 7, 11];

  function b64uEnc(bytes) { var s = ""; new Uint8Array(bytes).forEach(function (b) { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function b64uDec(str) { var b = str.replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "="; var bin = atob(b), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function hex(b) { return Array.from(new Uint8Array(b)).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function fp(pub) { return crypto.subtle.digest("SHA-256", pub).then(function (h) { return hex(h).slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, "$1-"); }); }
  function baseUrl() { return location.href.split("#")[0]; }
  function num(n) { return Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function addMonths(iso, m) { var d = new Date(iso + "T00:00:00Z"); var day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + m); var last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(day, last)); return d.toISOString().slice(0, 10); }
  function copy(text, note) { var done = function () { if (note) { note.hidden = false; setTimeout(function () { note.hidden = true; }, 1800); } }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done); else done(); }

  // ---------- keys ----------
  function newKey() { return crypto.subtle.generateKey(ALG, true, ["sign", "verify"]); }
  function exportPair(kp) { return Promise.all([crypto.subtle.exportKey("jwk", kp.privateKey), crypto.subtle.exportKey("raw", kp.publicKey)]).then(function (r) { return { jwk: r[0], pub: new Uint8Array(r[1]) }; }); }
  function loadKey() {
    var s = null; try { s = JSON.parse(localStorage.getItem("aqd-key") || "null"); } catch (e) {}
    if (s && s.jwk) return crypto.subtle.importKey("jwk", s.jwk, ALG, true, ["sign"]).then(function (k) { return { priv: k, pub: b64uDec(s.pub) }; }).catch(function () { return null; });
    return Promise.resolve(null);
  }
  function getOrMakeKey() {
    return loadKey().then(function (k) {
      if (k) return k;
      return newKey().then(exportPair).then(function (p) {
        try { localStorage.setItem("aqd-key", JSON.stringify({ jwk: p.jwk, pub: b64uEnc(p.pub) })); } catch (e) {}
        return crypto.subtle.importKey("jwk", p.jwk, ALG, true, ["sign"]).then(function (k2) { return { priv: k2, pub: p.pub }; });
      });
    });
  }
  function sign(priv, bytes) { return crypto.subtle.sign(SIG, priv, bytes).then(function (s) { return new Uint8Array(s); }); }
  function verify(pub, sig, bytes) { return crypto.subtle.importKey("raw", pub, ALG, false, ["verify"]).then(function (k) { return crypto.subtle.verify(SIG, k, sig, bytes); }).catch(function () { return false; }); }

  // ---------- contract data ----------
  // [1,no,issued,Lname,Lid,Tname,Tid,ptype,city,addr,rent,freq,months,start,deposit,notice,pay,[clauses],extra]
  function validArr(a) {
    if (!Array.isArray(a) || a.length !== 19 || a[0] !== 1) return false;
    for (var i = 1; i < 19; i++) { if (i === 17) continue; if (typeof a[i] !== "string" || a[i].length > 320) return false; }
    if (!Array.isArray(a[17]) || a[17].length > 20 || a[17].some(function (x) { return typeof x !== "number"; })) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a[2]) || !/^\d{4}-\d{2}-\d{2}$/.test(a[13])) return false;
    if (!(Number(a[10]) > 0) || !(Number(a[12]) >= 1 && Number(a[12]) <= 600) || !(Number(a[14]) >= 0)) return false;
    if (!FREQ[Number(a[11])] || !PAY[Number(a[16])]) return false;
    return true;
  }
  function arrBytes(a) { return enc.encode(JSON.stringify(a)); }
  function tenantMsg(a, sigL) { return enc.encode(JSON.stringify(["T", a, b64uEnc(sigL)])); }
  function parse(h) {
    var m = /^c=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)(?:\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+))?$/.exec(h);
    if (!m) return null;
    try {
      var a = JSON.parse(dec.decode(b64uDec(m[1])));
      var o = { arr: a, sigL: b64uDec(m[2]), pubL: b64uDec(m[3]), sigT: null, pubT: null };
      if (m[4]) { o.sigT = b64uDec(m[4]); o.pubT = b64uDec(m[5]); }
      if (!validArr(a) || o.sigL.length !== 64 || o.pubL.length !== 65 || (o.sigT && (o.sigT.length !== 64 || o.pubT.length !== 65))) return null;
      return o;
    } catch (e) { return null; }
  }
  function toHash(o) { var s = "c=" + b64uEnc(arrBytes(o.arr)) + "." + b64uEnc(o.sigL) + "." + b64uEnc(o.pubL); if (o.sigT) s += "." + b64uEnc(o.sigT) + "." + b64uEnc(o.pubT); return s; }
  function check(o) {
    var r = { l: false, t: null, same: false, fpL: "", fpT: "" };
    return verify(o.pubL, o.sigL, arrBytes(o.arr)).then(function (ok) {
      r.l = ok; return fp(o.pubL);
    }).then(function (f) {
      r.fpL = f;
      if (!o.sigT) return null;
      r.same = hex(o.pubL) === hex(o.pubT);
      return verify(o.pubT, o.sigT, tenantMsg(o.arr, o.sigL)).then(function (ok) { r.t = ok; return fp(o.pubT); }).then(function (f2) { r.fpT = f2; });
    }).then(function () { return r; });
  }

  // ---------- history ----------
  function hist() { try { return JSON.parse(localStorage.getItem("aqd-hist") || "[]"); } catch (e) { return []; } }
  function pushHist(o) {
    var h = hist().filter(function (x) { return x.no !== o.arr[1]; });
    h.unshift({ no: o.arr[1], l: o.arr[3], t: o.arr[5], done: !!o.sigT, hash: toHash(o), at: new Date().toISOString().slice(0, 10) });
    try { localStorage.setItem("aqd-hist", JSON.stringify(h.slice(0, 20))); } catch (e) {}
  }
  function renderHist() {
    var h = hist(), c = $("hist"); c.textContent = ""; $("histcard").hidden = !h.length;
    h.forEach(function (x) {
      var a = el("a", null, "hrow"); a.href = "#" + x.hash;
      var d = el("div"); d.appendChild(el("b", x.no)); d.appendChild(el("small", x.l + " ← " + x.t)); a.appendChild(d);
      a.appendChild(el("span", x.done ? "موقّع من الطرفين" : "بانتظار المستأجر", "chip")); c.appendChild(a);
    });
  }

  // ---------- views ----------
  function show(id) {
    ["home", "wiz", "view"].forEach(function (v) { $(v).hidden = v !== id; });
    $("tab-home").className = id === "wiz" ? "" : "on"; $("tab-new").className = id === "wiz" ? "on" : "";
    window.scrollTo(0, 0);
  }
  function qrImg(text) { var q = qrcode(0, "L"); q.addData(text); q.make(); var d = document.createElement("div"); d.innerHTML = q.createImgTag(3, 0); var i = d.firstChild; i.setAttribute("alt", "رمز QR للعقد"); return i; }
  function kv(dl, k, v) { dl.appendChild(el("dt", k)); dl.appendChild(el("dd", v)); }
  function sec(p, title) { var s = el("div", null, "sec"); s.appendChild(el("h3", title)); p.appendChild(s); return s; }

  function renderPaper(o, r, demo) {
    var a = o.arr, p = $("paper"); p.textContent = "";
    var ph = el("div", null, "ph"); ph.appendChild(el("div", "عقد رقم " + a[1] + (demo ? " (نموذج تجريبي)" : ""), "no"));
    ph.appendChild(el("h2", "عقد إيجار")); ph.appendChild(el("div", "حُرّر بتاريخ " + a[2], "no")); p.appendChild(ph);
    var s1 = sec(p, "أولاً: الطرفان"), d1 = el("dl", null, "kv"); s1.appendChild(d1);
    kv(d1, "المؤجر", a[3] + (a[4] ? " (هوية: " + a[4] + ")" : "")); kv(d1, "المستأجر", a[5] + (a[6] ? " (هوية: " + a[6] + ")" : ""));
    var s2 = sec(p, "ثانياً: المأجور"), d2 = el("dl", null, "kv"); s2.appendChild(d2);
    kv(d2, "النوع", a[7]); kv(d2, "المدينة", a[8]); kv(d2, "الوصف", a[9]);
    var per = FREQ[Number(a[11])][1], months = Number(a[12]), n = Math.ceil(months / per), rent = Number(a[10]);
    var s3 = sec(p, "ثالثاً: المدة والأجرة"), d3 = el("dl", null, "kv"); s3.appendChild(d3);
    kv(d3, "المدة", months + " شهراً، من " + a[13] + " إلى " + addMonths(a[13], months));
    kv(d3, "الدفعة", num(rent) + " د.ل (" + FREQ[Number(a[11])][0] + ")"); kv(d3, "إجمالي الأجرة", num(rent * n) + " د.ل");
    kv(d3, "التأمين", Number(a[14]) > 0 ? num(a[14]) + " د.ل" : "لا يوجد"); kv(d3, "طريقة الدفع", PAY[Number(a[16])]);
    var s4 = sec(p, "رابعاً: جدول الدفعات"), t = el("table"), th = el("tr");
    ["#", "الاستحقاق", "المبلغ (د.ل)"].forEach(function (x) { th.appendChild(el("th", x)); }); t.appendChild(th);
    for (var i = 0; i < n && i < 60; i++) { var tr = el("tr"); tr.appendChild(el("td", String(i + 1))); tr.appendChild(el("td", addMonths(a[13], i * per))); tr.appendChild(el("td", num(rent))); t.appendChild(tr); }
    s4.appendChild(t);
    var s5 = sec(p, "خامساً: البنود"), ol = el("ol"); s5.appendChild(ol);
    a[17].forEach(function (id) { var c = CLAUSES.filter(function (x) { return x[0] === id; })[0]; if (c) ol.appendChild(el("li", c[1])); });
    ol.appendChild(el("li", "يُخطر الطرف الراغب في الإنهاء أو عدم التجديد الطرف الآخر كتابةً قبل " + a[15] + " يوماً."));
    if (a[18]) ol.appendChild(el("li", a[18]));
    var sg = el("div", null, "sigs");
    sg.appendChild(stamp("المؤجر", a[3], r && r.l, r && r.fpL, true));
    sg.appendChild(stamp("المستأجر", a[5], r && r.t, r && r.fpT, !!o.sigT));
    p.appendChild(sg);
    var qb = el("div"); qb.style.textAlign = "center"; var qt = el("div", null, "qrtile"); qt.id = "qr"; try { qt.appendChild(qrImg(baseUrl() + "#" + toHash(o))); } catch (e) { qt.textContent = "الرابط أطول من أن يُحوَّل إلى QR"; }
    qb.appendChild(qt); qb.appendChild(el("div", "امسح للتحقق من العقد والتوقيعين", "no")); p.appendChild(qb);
  }
  function stamp(role, name, ok, f, present) {
    var s = el("div", null, "stamp" + (!present ? "" : ok ? " done" : " bad"));
    s.appendChild(el("span", role));
    if (!present) { s.appendChild(el("b", "بانتظار التوقيع")); return s; }
    s.appendChild(el("b", name));
    s.appendChild(el("span", ok ? "توقيع سليم" : "توقيع غير صالح"));
    var c = el("code", f || ""); s.appendChild(c); return s;
  }
  function status(cls, text) { var s = $("status"); s.textContent = ""; s.appendChild(el("div", text, "status " + cls)); }

  var CUR = null;
  function showContract(o, demo) {
    CUR = o; show("view"); $("a-err").hidden = true;
    check(o).then(function (r) {
      renderPaper(o, r, demo);
      var body = $("act-body"); body.textContent = "";
      var bad = !r.l || (o.sigT && !r.t);
      if (bad) status("bad", "تحذير: العقد معدَّل أو أحد التوقيعين غير صالح. لا تعتمد عليه.");
      else if (!o.sigT) status("warn", "موقّع من المؤجر فقط، بانتظار توقيع المستأجر.");
      else if (r.same) status("warn", "التوقيعان سليمان لكنهما من نفس المفتاح، أي من نفس الجهاز. تأكد أن الطرفين مختلفان فعلاً.");
      else status("ok", "العقد سليم: لم يتغير شيء بعد توقيع الطرفين.");
      var note = el("p", "التحقق يثبت أن النص لم يتغير وأن كل توقيع صدر عن مفتاح مختلف. لا يثبت هوية الموقّع: الاسم والهوية يكتبهما من أنشأ العقد.", "hint"); body.appendChild(note);
      if (!bad && !o.sigT) {
        var b = el("button", "أنا المستأجر: توقيع العقد", "btn gold"); b.type = "button"; b.id = "sign-t"; b.onclick = signTenant; body.appendChild(b);
      }
      var cp = el("button", "نسخ رابط العقد", "btn " + (o.sigT || bad ? "gold" : "ghost")); cp.type = "button"; cp.id = "copy"; var ok = el("p", "تم النسخ", "hint"); ok.hidden = true;
      cp.onclick = function () { copy(baseUrl() + "#" + toHash(o), ok); }; body.appendChild(cp); body.appendChild(ok);
      var pr = el("button", "طباعة / حفظ PDF", "btn ghost"); pr.type = "button"; pr.onclick = function () { window.print(); }; body.appendChild(pr);
      if (!bad && o.sigT) { var tb = el("button", "جرّب التلاعب: غيّر الأجرة", "btn ghost"); tb.type = "button"; tb.id = "tamper"; tb.onclick = function () { var x = JSON.parse(JSON.stringify(o.arr)); x[10] = String(Number(x[10]) - 100 > 0 ? Number(x[10]) - 100 : 1); location.hash = "#" + toHash({ arr: x, sigL: o.sigL, pubL: o.pubL, sigT: o.sigT, pubT: o.pubT }); }; body.appendChild(tb); }
      $("meta").textContent = "L " + r.fpL + (r.fpT ? "  |  T " + r.fpT : "");
      if (!demo && !bad) pushHist(o);
    });
  }
  function signTenant() {
    var o = CUR; $("a-err").hidden = true;
    getOrMakeKey().then(function (k) {
      return sign(k.priv, tenantMsg(o.arr, o.sigL)).then(function (s) { var n = { arr: o.arr, sigL: o.sigL, pubL: o.pubL, sigT: s, pubT: k.pub }; location.hash = "#" + toHash(n); });
    }).catch(function () { $("a-err").textContent = "تعذر التوقيع على هذا المتصفح."; $("a-err").hidden = false; });
  }

  // ---------- wizard ----------
  var step = 0;
  function setStep(n) {
    step = n; Array.prototype.forEach.call(document.querySelectorAll("[data-step]"), function (s) { s.hidden = Number(s.getAttribute("data-step")) !== n; });
    Array.prototype.forEach.call($("steps").children, function (i, ix) { i.className = ix <= n ? "on" : ""; });
    window.scrollTo(0, 0);
  }
  function wErr(m) { var e = $("w-err"); e.textContent = m; e.hidden = !m; }
  function reqOk(n) {
    var sec = document.querySelector('[data-step="' + n + '"]'), bad = null;
    Array.prototype.forEach.call(sec.querySelectorAll("input[required]"), function (i) { if (!bad && !i.value.trim()) bad = i; });
    if (bad) { bad.focus(); wErr("أكمل الحقول المطلوبة."); return false; }
    if (n === 1) {
      if (!(Number($("r-amt").value) > 0)) { wErr("أدخل قيمة دفعة صحيحة."); return false; }
      var m = Number($("r-months").value); if (!(m >= 1 && m <= 600) || m % 1) { wErr("مدة العقد بالأشهر من 1 إلى 600."); return false; }
      if (!(Number($("r-dep").value || 0) >= 0)) { wErr("مبلغ التأمين غير صحيح."); return false; }
    }
    wErr(""); return true;
  }
  function buildClauseUI() {
    var c = $("clauses"); CLAUSES.forEach(function (x) { var l = document.createElement("label"); var i = document.createElement("input"); i.type = "checkbox"; i.value = x[0]; i.checked = DEFAULT_CL.indexOf(x[0]) >= 0; l.appendChild(i); l.appendChild(el("span", x[1])); c.appendChild(l); });
  }
  function rid() { var b = crypto.getRandomValues(new Uint8Array(4)); return "AQ-" + hex(b).slice(0, 6).toUpperCase(); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function createFromForm(e) {
    e.preventDefault(); if (!reqOk(0) || !reqOk(1)) return;
    var cl = Array.prototype.map.call(document.querySelectorAll("#clauses input:checked"), function (i) { return Number(i.value); });
    var notice = Math.max(1, Math.min(365, Math.floor(Number($("x-notice").value) || 30)));
    var a = [1, rid(), today(), $("l-name").value.trim(), $("l-id").value.trim(), $("t-name").value.trim(), $("t-id").value.trim(), $("p-type").value, $("p-city").value.trim(), $("p-addr").value.trim(),
      String(Number($("r-amt").value)), $("r-freq").value, String(Number($("r-months").value)), $("r-start").value, String(Number($("r-dep").value || 0)), String(notice), $("r-pay").value, cl, $("x-extra").value.trim()];
    if (!validArr(a)) { wErr("بيانات غير صالحة، راجعها."); return; }
    getOrMakeKey().then(function (k) { return sign(k.priv, arrBytes(a)).then(function (s) { location.hash = "#" + toHash({ arr: a, sigL: s, pubL: k.pub }); }); });
  }

  // demo
  function demo() {
    var a = [1, "AQ-DEMO01", today(), "المؤجر (مثال)", "", "المستأجر (مثال)", "", "شقة", "طرابلس", "مثال: حي الأندلس، الطابق الثاني، غرفتا نوم", "1200", "0", "12", addMonths(today(), 1), "1200", "30", "0", [1, 2, 3, 4, 7, 11], "هذا عقد تجريبي ببيانات مثال ولا يمثل أي شخص."];
    Promise.all([newKey().then(exportPair), newKey().then(exportPair)]).then(function (ks) {
      return Promise.all([crypto.subtle.importKey("jwk", ks[0].jwk, ALG, false, ["sign"]), crypto.subtle.importKey("jwk", ks[1].jwk, ALG, false, ["sign"])]).then(function (pk) {
        return sign(pk[0], arrBytes(a)).then(function (sl) { return sign(pk[1], tenantMsg(a, sl)).then(function (st) { demoMode = true; location.hash = "#" + toHash({ arr: a, sigL: sl, pubL: ks[0].pub, sigT: st, pubT: ks[1].pub }); }); });
      });
    });
  }
  var demoMode = false;

  // ---------- scan from image ----------
  function scanFile(f) {
    var err = $("home-err"); err.hidden = true;
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = img.naturalWidth + 96; c.height = img.naturalHeight + 96; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 48, 48);
      var d = x.getImageData(0, 0, c.width, c.height), res = jsQR(d.data, d.width, d.height); URL.revokeObjectURL(url);
      if (res) openText(res.data); else { err.textContent = "لم يُعثر على رمز QR في الصورة."; err.hidden = false; }
    };
    img.onerror = function () { err.textContent = "تعذر قراءة الصورة."; err.hidden = false; };
    img.src = url;
  }
  function openText(t) {
    var i = t.indexOf("#"), h = i >= 0 ? t.slice(i + 1) : t.trim(), err = $("home-err");
    if (!parse(h)) { err.textContent = "هذا ليس رابط عقد صالحاً."; err.hidden = false; return; }
    err.hidden = true; location.hash = "#" + h;
  }

  // ---------- router ----------
  function route() {
    var h = location.hash.slice(1);
    if (h === "new") { setStep(0); show("wiz"); return; }
    if (h.indexOf("c=") === 0) {
      var o = parse(h);
      if (o) { var dm = demoMode || o.arr[1] === "AQ-DEMO01"; showContract(o, dm); return; }
      show("home"); $("home-err").textContent = "رابط العقد غير صالح أو مقطوع."; $("home-err").hidden = false; renderHist(); return;
    }
    show("home"); renderHist();
  }
  window.addEventListener("hashchange", route);
  document.addEventListener("DOMContentLoaded", function () {
    buildClauseUI();
    $("r-start").value = today();
    Array.prototype.forEach.call(document.querySelectorAll("[data-next]"), function (b) { b.onclick = function () { if (reqOk(step)) setStep(step + 1); }; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-prev]"), function (b) { b.onclick = function () { setStep(step - 1); }; });
    $("wform").addEventListener("submit", createFromForm);
    $("pasteform").addEventListener("submit", function (e) { e.preventDefault(); openText($("paste").value); });
    $("scanfile").addEventListener("change", function (e) { if (e.target.files[0]) scanFile(e.target.files[0]); });
    $("demo").onclick = demo;
    route();
  });
})();
