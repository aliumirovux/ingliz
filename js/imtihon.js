/* Speaking imtihoni — Inter Nation speaking imtihoniga og'zaki tayyorgarlik (variant A · Imtihon simulyatori).
   #imtihon: sozlash → savollar (javob yashirin, yordam yo'q, vaqt halqasi) → bitta AI tekshiruv oxirida → hisobot.
   Savollar data/speaking.js dagi "Imtihon" topshiriqlaridan olinadi. app.js IMT.init(ctx) orqali ulaydi. */
(function () {
"use strict";
let C = null;
const KEY = "ingliz-imtihon";
const TUR = { a_an: "a / an", otgan: "o'tgan shakl", s: "-s (he / she)", kop: "ko'plik", joy: "in / on / at", tartib: "so'z tartibi", soz: "so'z tanlash", boshqa: "boshqa" };
const UNITS = [["all", "Hammasi · 1–10", 1, 10], ["1-4", "1–4", 1, 4], ["5-7", "5–7", 5, 7], ["8-10", "8–10", 8, 10]];
const COUNTS = [5, 8, 12];
const TIMES = [[30, "30 s"], [45, "45 s"], [0, "Cheklanmagan"]];
const RING = 2 * Math.PI * 60;
const sv = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const EAR = sv('<path d="M6 9a6 6 0 1 1 12 0c0 3-2 4-3 5.5S14 18 12 19.5 8 20 8 18"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0"/>');
const EYE = sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>');

/* ---------- pure helpers (tests: IMT._test) ---------- */
function pool(speaking, units) {
  const u = UNITS.find(x => x[0] === units) || UNITS[0];
  return (speaking || []).filter(t => t.task === "Imtihon" && t.unit >= u[2] && t.unit <= u[3])
    .flatMap(t => t.items.map(it => ({ u: t.unit, q: it.q, a: it.a, tip: it.tip || "" })));
}
// One answer's verdict. near = the 4-sentence frame was nearly met (3+ sentences, on topic).
function verdict(ans, ai) {
  if (!ans || ans.skip) return { k: "bad", t: "Javob berilmadi", near: false };
  if (!ai) return { k: "", t: "", near: false };
  if (!ai.mavzu) return { k: "wait", t: "Mavzudan chiqdi", near: false };
  if (ai.gap >= 4 && !ai.xatolar.length) return { k: "ok", t: "Zo'r", near: true };
  if (ai.gap >= 3) return { k: "ok", t: "Yaxshi", near: true };
  return { k: "bad", t: "Qisqa", near: false };
}
// The server's reply, checked again: exactly one row per sent answer, or nothing.
function clean(d, n) {
  const arr = d && Array.isArray(d.javoblar) ? d.javoblar : null;
  if (!arr || arr.length !== n) return null;
  const rows = arr.map(j => j && typeof j === "object" ? {
    gap: Math.max(0, Math.min(12, Math.round(+j.gap || 0))),
    mavzu: j.mavzu !== false,
    xatolar: (Array.isArray(j.xatolar) ? j.xatolar : []).filter(x => x && x.xato && x.togri)
      .map(x => ({ xato: String(x.xato), togri: String(x.togri), tur: TUR[x.tur] ? x.tur : "boshqa", nega: String(x.nega || "") })).slice(0, 4),
    izoh: String(j.izoh || ""),
  } : null);
  return rows.every(Boolean) ? { rows, umumiy: String(d.umumiy || "") } : null;
}
function tally(rows) {
  const n = {};
  rows.forEach(r => r && r.xatolar.forEach(x => { n[x.tur] = (n[x.tur] || 0) + 1; }));
  return Object.keys(n).map(k => ({ tur: k, label: TUR[k], n: n[k] })).sort((a, b) => b.n - a.n || (a.tur === "boshqa") - (b.tur === "boshqa"));
}
// The said text with each mistake marked where it appears (case-insensitive, first match).
function marked(said, xatolar, esc) {
  let html = esc(said);
  (xatolar || []).forEach(x => {
    const w = esc(x.xato); if (!w) return;
    const i = html.toLowerCase().indexOf(w.toLowerCase());
    if (i >= 0 && !/<mark>[^<]*$/.test(html.slice(0, i))) html = html.slice(0, i) + "<mark>" + html.slice(i, i + w.length) + "</mark>" + html.slice(i + w.length);
  });
  return html;
}
const sentCount = t => Math.max(1, (String(t).match(/[.!?](\s|$)/g) || []).length);

/* ---------- state ---------- */
const blank = () => ({ cfg: { units: "all", n: 8, t: 45, hide: false }, run: null, rep: null, view: "start" });
let IM = (() => { try { if (typeof localStorage === "undefined") return blank(); const o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && o.cfg ? Object.assign(blank(), o) : blank(); } catch (e) { return blank(); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(IM)); } catch (e) {} };
let LV = null;          // current question, not saved: { rec, live, segs, left, lat, msg, hints }
let TICK = null;
const stopTick = () => { clearInterval(TICK); TICK = null; };
const $ = s => C.app.querySelector(s);
const qm = on => document.body.classList.toggle("quizmode", on);
let CHECKING = false;

function page() {
  C.app.classList.add("im");
  if (IM.run) return question();
  if (IM.view === "rep" && IM.rep) { if (IM.rep.st === "wait" && !CHECKING) return check(); return report(); }
  return start();
}

/* ---------- start ---------- */
function start() {
  stopTick(); LV = null; qm(false);
  const cfg = IM.cfg, have = pool(window.SPEAKING, cfg.units).length, n = Math.min(cfg.n, have);
  const grp = (id, label, items, cur, attr) => `<p class="im-ol" id="${id}">${label}</p><div class="chips" role="group" aria-labelledby="${id}">${items.map(([k, l]) => `<button type="button" class="chip${String(cur) === String(k) ? " on" : ""}" data-${attr}="${k}" aria-pressed="${String(cur) === String(k)}">${l}</button>`).join("")}</div>`;
  C.app.innerHTML = `${C.nav("#gapir", "Gapirish", "Speaking imtihoni")}
  <p class="sub">O'qituvchi ${n} ta savol beradi. Javoblar ko'rinmaydi, yordam yo'q. Tekshiruv oxirida bo'ladi.</p>
  <div class="stack">
    <section class="card im-set">
      ${grp("imul", "Unitlar", UNITS.map(u => [u[0], u[1]]), cfg.units, "imu")}
      ${grp("imnl", "Savollar soni", COUNTS.map(k => [k, k + " ta"]), cfg.n, "imn")}
      ${grp("imtl", "Har javobga vaqt", TIMES, cfg.t, "imt")}
      ${have < cfg.n ? `<p class="muted im-few">Bu Unitlarda ${have} ta savol bor — hammasi beriladi.</p>` : ""}
    </section>
    <section class="card im-resc">${C.ICON.info}<p>Tilingiz aylanmay qolsa, jim turmang: <b lang="en">Let me think.</b> yoki <b lang="en">Sorry, can you repeat, please?</b> deng. Bular xato hisoblanmaydi.</p></section>
    ${IM.rep ? `<div class="list"><a class="li" href="#imtihon" id="imlast"><span class="ic">${C.ICON.check}</span><span class="tx"><b>Oxirgi natija</b><span>${esc(repLine(IM.rep))}</span></span><span class="go">${C.ICON.chev}</span></a></div>` : ""}
    <button class="btn" id="imgo"${have ? "" : " disabled"}>Boshlash ${C.ICON.arrow}</button>
    ${C.aiOn() ? "" : `<p class="muted im-note">AI tekshiruvi faqat sayt egasining hisobida ishlaydi. Hisobotda javoblaringiz, boshlash vaqti va namuna javoblar ko'rinadi.</p>`}
  </div>`;
  const set = (k, v) => { IM.cfg[k] = v; save(); start(); const b = $(`[data-im${k === "units" ? "u" : k}="${v}"]`); if (b) b.focus(); };
  C.app.querySelectorAll("[data-imu]").forEach(b => b.onclick = () => set("units", b.dataset.imu));
  C.app.querySelectorAll("[data-imn]").forEach(b => b.onclick = () => set("n", +b.dataset.imn));
  C.app.querySelectorAll("[data-imt]").forEach(b => b.onclick = () => set("t", +b.dataset.imt));
  const last = $("#imlast"); if (last) last.onclick = e => { e.preventDefault(); IM.view = "rep"; save(); page(); window.scrollTo(0, 0); };
  $("#imgo").onclick = () => begin(C.shuffle(pool(window.SPEAKING, IM.cfg.units)).slice(0, IM.cfg.n), false);
}
const esc = s => C.esc(s);
function repLine(r) {
  const n = r.qs.length, d = r.ai && r.ai.rows ? r.ai.rows.filter((x, k) => verdict(r.ans[k], x).near).length : null;
  const dt = new Date(r.at), when = `${dt.getDate()}-${["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"][dt.getMonth()]}`;
  return `${when} · ${n} ta savol${d != null ? ` · ${d} tasi qolipga yaqin` : ""}`;
}
function begin(qs, redo) {
  if (!qs.length) return;
  IM.run = { qs, i: 0, ans: [], redo, t: IM.cfg.t, typed: !C.SRec, t0: Date.now() };
  IM.view = "run"; save(); LV = null; question(); window.scrollTo(0, 0); C.say(qs[0].q);
}

/* ---------- question ---------- */
function question() {
  const run = IM.run, x = run.qs[run.i], n = run.qs.length, a = run.ans[run.i], t = run.t;
  if (!LV) LV = { rec: false, live: "", segs: 0, left: t, lat: null, msg: "", hints: 0 };
  qm(true);
  const pct = Math.round(run.i / n * 100), answered = !!a && !a.skip;
  const hide = IM.cfg.hide && !run.redo;
  const ring = t && !answered ? `<svg class="im-rg" viewBox="0 0 132 132" aria-hidden="true"><circle class="tr" cx="66" cy="66" r="60"/><circle class="pr${LV.left <= 10 ? " low" : ""}" cx="66" cy="66" r="60" stroke-dasharray="${RING.toFixed(1)}" stroke-dashoffset="${(RING * (1 - LV.left / t)).toFixed(1)}"/></svg>` : "";
  const nam = x.a.join(" ").replace(/\[(.+?)\]/g, "$1");
  const hints = run.redo ? `<div class="lz-hints">${[["Qutqaruvchi gap", `<b lang="en">Let me think.</b> — o'ylab olish uchun`], ["Gap boshi", `Boshlanishi: <b lang="en">${esc(nam.split(/\s+/).slice(0, 3).join(" "))} …</b>`], ["Javobni ko'rsatish", `<span lang="en">${x.a.map(l => esc(l).replace(/\[(.+?)\]/g, '<span class="slot">$1</span>')).join(" ")}</span>`]]
    .map(([tt, open], k) => k < LV.hints ? `<div class="lz-hint open"><em>${k + 1}</em><span>${open}</span></div>` : `<button type="button" class="lz-hint" data-h="${k + 1}"${k > LV.hints ? " disabled" : ""}><em>${k + 1}</em>${tt}</button>`).join("")}</div>` : "";
  const dots = `<div class="im-dots" role="img" aria-label="${Math.min(4, answered ? a.segs : LV.segs)} ta gap, qolip 4 gap">Gaplar ${[0, 1, 2, 3].map(k => `<i class="${k < (answered ? a.segs : LV.segs) ? "on" : ""}"></i>`).join("")}</div>`;
  const body = run.typed
    ? `<div class="lz-type"><textarea class="spell" id="imin" rows="4" lang="en" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="Inglizcha javob"${answered ? " disabled" : ""}>${answered ? esc(a.said) : ""}</textarea>${answered ? "" : `<button class="btn ghost" id="imtyped">Javobni saqlash</button>`}<p class="muted im-tm">${LV.msg ? esc(LV.msg) : "Mikrofon ishlamayapti — javobni yozing, gapirgandek 3–4 gap."}</p></div>`
    : `<div class="lz-micw"><div class="im-ring">${ring}<button type="button" class="lz-mic${LV.rec ? " on" : ""}" id="immic" aria-label="${LV.rec ? "To'xtatish" : answered ? "Javob yozib olindi" : "Javob berish"}" aria-pressed="${LV.rec}"${answered ? " disabled" : ""}>${answered ? C.ICON.check : C.ICON.mic}</button></div>
      <span class="im-left" id="imleft">${!t ? "Vaqt cheklanmagan" : answered ? "Javob yozib olindi" : `${LV.left} soniya qoldi`}</span>
      <p class="lz-live" id="imlive" aria-live="polite">${answered ? esc(a.said) : LV.rec ? esc(LV.live) || "Tinglayapman…" : LV.msg ? esc(LV.msg) : `<span class="lz-tm">${C.ICON.clock}Boshlash vaqti o'lchanadi</span>`}</p>${dots}</div>`;
  C.app.innerHTML = `<div class="top"><button class="icon" id="quit" aria-label="Chiqish" title="Chiqish">${C.ICON.x}</button><div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Imtihon"><i style="transform:translateX(${pct - 100}%)"></i></div><span class="cnt">${run.i + 1}/${n}</span></div>
  <div class="lz">
    <div class="lz-chips"><span class="rep-chip">Unit ${x.u}</span><span class="lz-tag">${run.redo ? "Qayta mashq · yordam bor" : "Javob yashirin · yordam yo'q"}</span></div>
    <section class="card"><span class="lz-l">O'qituvchi so'radi</span><div class="lz-tq"><button class="icon" id="imsay" aria-label="Savolni tinglash">${C.ICON.vol}</button>${hide ? `<span class="im-hid">Savol yashirilgan — tinglang</span>` : `<b lang="en">${esc(x.q)}</b>`}</div>
      ${run.redo ? "" : `<button type="button" class="icon im-hide" id="imhide" aria-pressed="${hide}">${hide ? EYE + "Savolni ko'rsatish" : EAR + "Faqat eshitish"}</button>`}</section>
    ${body}${hints}
    <div class="lz-foot"><button class="btn ghost" id="imskip"${LV.rec ? " disabled" : ""}>O'tkazish</button><button class="btn" id="imnext"${answered && !LV.rec ? "" : " disabled"}>${run.i + 1 < n ? "Keyingi savol " + C.ICON.arrow : "Yakunlash " + C.ICON.check}</button></div>
  </div>`;
  $("#quit").onclick = () => C.confirmQuit(run.ans.filter(Boolean).length, n, () => { abortRec(); IM.run = null; IM.view = IM.rep ? "rep" : "start"; save(); C.go("gapir"); });
  $("#imsay").onclick = () => C.say(x.q);
  const hb = $("#imhide"); if (hb) hb.onclick = () => { IM.cfg.hide = !IM.cfg.hide; save(); question(); const b = $("#imhide"); if (b) b.focus(); if (IM.cfg.hide) C.say(x.q); };
  C.app.querySelectorAll(".lz-hint[data-h]").forEach(b => b.onclick = () => { LV.hints = Math.max(LV.hints, +b.dataset.h); question(); });
  $("#imskip").onclick = () => { abortRec(); run.ans[run.i] = { skip: true }; save(); next(); };
  $("#imnext").onclick = next;
  const tb = $("#imtyped");
  if (tb) {
    const inp = $("#imin");
    tb.onclick = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } keep({ said: v, lat: null, secs: 0, segs: sentCount(v), typed: true, hints: LV.hints }); };
    setTimeout(() => inp.focus(), 50);
  }
  const mic = $("#immic"); if (mic && !answered) mic.onclick = () => LV.rec ? (C.srCur() && C.srCur().stop()) : listen();
  if (answered) setTimeout(() => { const b = $("#imnext"); if (b && document.activeElement === document.body) b.focus(); }, 30);
}
function listen() {
  const run = IM.run, t = run.t;
  C.stopVoice(); Object.assign(LV, { rec: true, live: "", segs: 0, left: t, lat: null, msg: "" }); question();
  if (t) TICK = setInterval(() => {
    LV.left = Math.max(0, LV.left - 1);
    const pr = $(".im-rg .pr"), l = $("#imleft");
    if (pr) { pr.setAttribute("stroke-dashoffset", (RING * (1 - LV.left / t)).toFixed(1)); pr.classList.toggle("low", LV.left <= 10); }
    if (l) l.textContent = LV.left + " soniya qoldi";
    if (!LV.left) { stopTick(); if (C.srCur()) C.srCur().stop(); }
  }, 1000);
  C.srListen({
    keep: true,
    onFirst: ms => { if (LV && LV.lat == null) LV.lat = ms; },
    onText: tx => { if (!LV) return; LV.live = tx; const l = $("#imlive"); if (l) l.textContent = tx; },
    onSeg: () => { if (!LV) return; LV.segs++; C.app.querySelectorAll(".im-dots i").forEach((d, k) => d.classList.toggle("on", k < LV.segs)); },
    onEnd: (tx, secs) => {
      stopTick(); if (!LV || !IM.run) return;
      LV.rec = false;
      if (!tx) { LV.msg = "Hech narsa eshitilmadi. Mikrofonni bosib, ovoz chiqarib javob bering."; question(); return; }
      keep({ said: tx, lat: LV.lat, secs, segs: Math.max(1, LV.segs), hints: LV.hints });
    },
    onFail: err => {
      stopTick(); if (!LV || !IM.run) return;
      LV.rec = false;
      if (err === "not-allowed" || err === "service-not-allowed" || err === "audio-capture" || err === "start") { IM.run.typed = true; save(); LV.msg = err === "audio-capture" ? "Mikrofon topilmadi — javobni yozing." : "Mikrofonga ruxsat berilmadi — javobni yozing. Ruxsatni brauzer sozlamalarida yoqish mumkin."; }
      else LV.msg = "Internet kerak: nutqni tanish ishlamadi. Qayta urinib ko'ring.";
      question();
    },
  });
}
function keep(ans) {
  const run = IM.run, x = run.qs[run.i];
  run.ans[run.i] = ans; save();
  if (!ans.typed) C.spkLog({ src: "imtihon", item: x.q.slice(0, 300), lat_ms: ans.lat == null ? null : Math.min(120000, Math.round(ans.lat)), hints: Math.min(3, ans.hints || 0), score: null, secs: Math.min(3600, ans.secs || 0) });
  question();
  const b = $("#imnext"); if (b) b.focus();
}
function abortRec() { stopTick(); C.srStop(); }
function next() {
  const run = IM.run;
  abortRec(); LV = null;
  if (run.i + 1 < run.qs.length) { run.i++; save(); question(); window.scrollTo(0, 0); C.say(run.qs[run.i].q); return; }
  IM.rep = { at: Date.now(), qs: run.qs, ans: run.qs.map((_, k) => run.ans[k] || { skip: true }), secs: Math.round((Date.now() - run.t0) / 1000), redo: run.redo, ai: null, st: C.aiOn() ? "wait" : "local" };
  IM.run = null; IM.view = "rep"; save();
  if (IM.rep.st === "wait") check(); else report();
  window.scrollTo(0, 0);
}

/* ---------- AI check (one call, at the end) ---------- */
async function check() {
  const r = IM.rep, idx = r.ans.map((a, k) => a.skip ? -1 : k).filter(k => k >= 0);
  if (!idx.length) { r.st = "ok"; r.ai = { rows: r.ans.map(() => null), umumiy: "" }; save(); return report(); }
  r.st = "wait"; save(); report(); CHECKING = true;
  try {
    const d = await C.aiAsk({ mode: "imtihon", items: idx.map(k => ({ q: r.qs[k].q, a: r.ans[k].said })) });
    const c = clean(d, idx.length); if (!c) throw { code: "empty" };
    const rows = r.ans.map(() => null); idx.forEach((k, j) => { rows[k] = c.rows[j]; });
    r.ai = { rows, umumiy: c.umumiy }; r.st = "ok"; delete r.err;
  } catch (e) { r.st = "fail"; r.err = e && e.code || "fail"; }
  CHECKING = false;
  if (IM.rep === r) save();
  if (location.hash === "#imtihon" && IM.view === "rep" && IM.rep === r && !IM.run) report();
}

/* ---------- report ---------- */
let OPEN = -1;
function report() {
  stopTick(); LV = null; qm(false);
  const r = IM.rep, n = r.qs.length;
  if (r.st === "wait") {
    C.app.innerHTML = `${C.nav("#gapir", "Gapirish", "Imtihon natijasi")}<div class="stack">
      <div><h2 class="h2-im">Javoblar tekshirilmoqda</h2><p class="sub">AI ${r.ans.filter(a => !a.skip).length} ta javobni bir martada ko'rib chiqadi. Odatda 10–30 soniya ketadi.</p></div>
      <section class="card im-sk" aria-busy="true" aria-label="Yuklanmoqda"><i style="width:60%"></i><i></i><i style="width:80%"></i><i style="width:45%"></i></section>
      <section class="card im-sk" aria-hidden="true"><i style="width:70%"></i><i style="width:90%"></i></section>
      <p class="muted">Sahifadan chiqsangiz ham javoblaringiz saqlanib turadi.</p></div>`;
    return;
  }
  const rows = r.ai ? r.ai.rows : null, V = r.ans.map((a, k) => verdict(a, rows && rows[k]));
  const said = r.ans.filter(a => !a.skip), lats = said.filter(a => a.lat != null).map(a => a.lat / 1000);
  const near = rows ? V.filter(v => v.near).length : null;
  const gaps = said.length ? (rows ? r.ans.map((a, k) => a.skip ? null : rows[k] && rows[k].gap).filter(g => g != null) : said.map(a => a.segs)) : [];
  const errs = rows ? rows.reduce((s, x) => s + (x ? x.xatolar.length : 0), 0) : null;
  const hard = r.qs.map((q, k) => k).filter(k => rows ? !V[k].near : r.ans[k].skip);
  const T = rows ? tally(rows) : [];
  const dur = `${Math.floor(r.secs / 60)} daqiqa ${r.secs % 60} soniya`;
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const fmt1 = v => v == null ? "—" : (Math.round(v * 10) / 10).toString();
  C.app.innerHTML = `${C.nav("#gapir", "Gapirish", "Imtihon natijasi")}
  <div class="stack im-rep">
    <section class="card"><span class="rep-chip">${n} ta savol · ${dur}${r.redo ? " · qayta mashq" : ""}</span>
      ${rows ? `<p class="lz-big">${near}<small> / ${n}</small></p><p class="lz-sub">javob 4 gaplik qolipga yaqin chiqdi (3 va undan ko'p gap, mavzuda qoldingiz)</p>`
        : `<p class="lz-big">${said.length}<small> / ${n}</small></p><p class="lz-sub">savolga javob berdingiz.${r.st === "fail" ? "" : " Gaplar soni to'xtashlar bo'yicha taxminiy."}</p>`}</section>
    ${r.st === "fail" ? `<div class="lz-v bad im-fail" role="status">${esc(C.aiErr(r.err))}${C.aiOn() ? `<button class="icon" id="imretry">${C.ICON.redo}Qayta tekshirish</button>` : ""}</div>` : ""}
    <div class="lz-mt"><div><b>${lats.length ? fmt1(avg(lats)) + " s" : "—"}</b><span>o'rtacha boshladingiz</span></div><div><b>${fmt1(avg(gaps))}</b><span>gap har javobda</span></div><div><b>${errs == null ? "—" : errs}</b><span>xato</span></div></div>
    ${T.length ? `<section class="card"><span class="lz-l">Eng ko'p takrorlangan xatolar</span><div class="im-et">${T.map(x => `<span>${esc(x.label)} <b>${x.n}</b></span>`).join("")}</div></section>` : ""}
    ${r.ai && r.ai.umumiy ? `<section class="card im-um"><span class="lz-l">Asosiy maslahat</span><p>${esc(r.ai.umumiy)}</p></section>` : ""}
    <p class="lz-l im-hd">Har savol bo'yicha</p>
    <div class="im-ql">${r.qs.map((q, k) => { const a = r.ans[k], x = rows && rows[k], v = V[k], open = OPEN === k; return `<div class="im-q${open ? " open" : ""}">
      <button type="button" class="im-qh" data-q="${k}" aria-expanded="${open}" aria-controls="imqd${k}"><span class="im-qt"><span lang="en">${k + 1}. ${esc(q.q)}</span>${v.t ? `<span class="lz-tag ${v.k}">${v.t}</span>` : ""}</span>
        <span class="im-qm"><span>${a.skip ? "Javob berilmadi" : `${x ? x.gap : a.segs} gap${a.lat != null ? ` · boshladingiz ${fmt1(a.lat / 1000)} s` : ""}${x && x.xatolar.length ? ` · ${x.xatolar.length} xato` : ""}`}</span>${C.ICON.down}</span></button>
      <div class="im-qd" id="imqd${k}"${open ? "" : " hidden"}>
        ${a.skip ? "" : `<p class="lz-r"><span class="im-lb">Siz aytdingiz</span><span lang="en">${marked(a.said, x && x.xatolar, esc)}</span></p>`}
        ${x ? x.xatolar.map(e => `<p class="im-fx"><s lang="en">${esc(e.xato)}</s> → <b lang="en">${esc(e.togri)}</b>${e.nega ? ` · ${esc(e.nega)}` : ""}</p>`).join("") : ""}
        ${x && x.izoh ? `<p class="lz-v ${x.mavzu ? "ok" : "wait"}">${esc(x.izoh)}</p>` : ""}
        <p class="lz-r im-nam"><span class="im-lb">Namuna javob · sariq joylarni o'zingizga moslang</span><span lang="en">${q.a.map(l => esc(l).replace(/\[(.+?)\]/g, '<span class="slot">$1</span>')).join(" ")}</span></p>
        <button class="icon" data-say="${esc(q.a.join(" ").replace(/\[(.+?)\]/g, "$1"))}">${C.ICON.vol}Namunani eshitish</button>
      </div></div>`; }).join("")}</div>
    ${hard.length ? `<button class="btn" id="imredo">${C.ICON.redo}Qiynalgan ${hard.length} tasini qayta mashq qilish</button>` : ""}
    <button class="btn ghost" id="imnew">Yangi imtihon</button>
    ${hard.length ? `<p class="muted im-note">Qayta mashqda savol ko'rinib turadi va 3 pog'onali yordam ochiq: qutqaruvchi gap, gap boshi, namuna javob.</p>` : ""}
  </div>`;
  C.bindSay(C.app);
  C.app.querySelectorAll(".im-qh").forEach(b => b.onclick = () => { const k = +b.dataset.q; OPEN = OPEN === k ? -1 : k; report(); const f = $(`.im-qh[data-q="${k}"]`); if (f) f.focus(); });
  const rt = $("#imretry"); if (rt) rt.onclick = () => check();
  const rd = $("#imredo"); if (rd) rd.onclick = () => { OPEN = -1; begin(hard.map(k => r.qs[k]), true); };
  $("#imnew").onclick = () => { OPEN = -1; IM.view = "start"; save(); start(); window.scrollTo(0, 0); };
}

function leave() { abortRec(); LV = null; if (C && C.app) C.app.classList.remove("im"); }
if (window.addEventListener) window.addEventListener("hashchange", () => { if (location.hash !== "#imtihon") leave(); });

window.IMT = {
  init(ctx) { C = ctx; },
  page,
  inRun: () => !!IM.run,
  count: units => pool(window.SPEAKING, units || "all").length,
  _test: { pool, verdict, clean, tally, marked, sentCount, TUR },
};
})();
