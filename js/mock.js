/* Mock Exam — Inter Nation Beginner sinovi (variant A · Sinov simulyatori).
   4 bo'lim: Grammar 20 daq, Vocabulary 20 daq, Reading 15 daq, Writing 15 daq.
   app.js MOCK.init(ctx) orqali ulaydi. */
(function () {
"use strict";
const TOP = {
  there: { n: "There is / There are", s: "G", rule: "There is + bitta narsa (a / an). There are + ko'p narsa. Qisqa javob ham shunday: Yes, there is. / No, there aren't. Bu yerda «it is» yoki «they are» bo'lmaydi." },
  can: { n: "can / can't", s: "G", rule: "can / can't + fe'l, «to» qo'shilmaydi: He can swim. Savol: Can you drive? — Yes, I can. / No, I can't." },
  like: { n: "like + -ing", s: "G", rule: "like / love / doesn't like + fe'l-ing: I like reading. «listen» dan keyin «to» keladi: listening to music." },
  past: { n: "Past Simple: was / were, -ed", s: "G", rule: "Oddiy fe'lga -ed qo'shiladi: watched. Noto'g'ri fe'llar yodlanadi: buy → bought. be: I / he / she → was, you / we / they → were. Savolda be oldinga chiqadi: Were you…? Inkorda: didn't + fe'l." },
  pastv: { n: "O'tgan zamon fe'llari", s: "G", rule: "Ma'nosiga qarang: went — bordi, saw — ko'rdi, met — uchrashdi, bought — sotib oldi, took — oldi (suratga oldi)." },
  rewrite: { n: "Gapni o'tgan zamonga o'tkazish", s: "G", rule: "go → went, have → had. doesn't → didn't. Do you…? → Did you…? Yes, I do → Yes, I did." },
  would: { n: "would like", s: "G", rule: "I'd like + narsa: I'd like a cup of tea. Would you like + narsa? Would you like to + fe'l? — Would you like to try this sandwich?" },
  going: { n: "going to (reja)", s: "G", rule: "am / is / are + going to + fe'l: I'm going to visit. Inkor: He isn't going to play. Javob: Yes, they are." },
  hotel: { n: "Mehmonxona so'zlari", s: "V", rule: "lift — ko'targich · Wi-Fi — internet · safe — seyf · refreshments — yengil ichimlik va yeguliklar · air conditioning — konditsioner · bath — vanna · towels — sochiqlar · restaurant — restoran · gym — sport zali · car park — avtoturargoh." },
  verbs: { n: "Kundalik fe'llar", s: "V", rule: "He / She / My mother bilan hozirgi zamonda fe'lga -s qo'shiladi: she cooks, he plays. doesn't / Does dan keyin -s qo'shilmaydi: doesn't go." },
  born: { n: "was born / died", s: "V", rule: "Tug'ildi — was born: Elvis was born in 1935. Vafot etdi — died: Einstein died in 1955. Ikki sana berilsa, birinchisi tug'ilgan, ikkinchisi vafot etgan sana." },
  mean: { n: "So'z ma'nosi", s: "V", rule: "awful — juda yomon · miserable — juda xafa · showery — yomg'irli · physical — tanaga oid · at once — bir vaqtda." },
  read: { n: "Reading: 3 ta matn", s: "R", rule: "Avval savolni o'qing, keyin matndan kalit so'zni qidiring: invitation → «Would you like to come», past → visited / stayed, future → «Next month», spring → spring." }
};
const PASS = `<details class="mx-pass"><summary>Matnlar: A, B, C</summary><div lang="en"><p><b>A.</b> Hi Sam! Would you like to come to a festival with me? It's called the Flower Festival. It takes place in my town every year in May. There are beautiful flowers, music, dancing and delicious food. I'm going there with my sister on Saturday. I hope you can come! Best wishes, Emma</p><p><b>B.</b> My favourite holiday destination is Antalya in Turkey. I visited it last summer with my family. The weather was very hot and sunny. We stayed in a beautiful hotel near the beach. We swam in the sea and ate delicious food every day. The hotel was expensive, but we really enjoyed our holiday!</p><p><b>C.</b> Next month, my family and I are going to Japan. We want to visit Tokyo and see the famous Cherry Blossom Festival. It takes place in spring, when the trees have beautiful pink flowers. Many people take photos and have picnics in the parks. I'm very excited because I've never visited Japan before!</p></div></details>`;
const HOTEL = ["air conditioning", "bath", "car park", "gym", "lift", "refreshments", "restaurant", "safe", "towels", "Wi-Fi"];
const VBOX = "cook · go · listen · play · read · shop · take · travel · watch · work";
let N = 0;
const CH = (tp, q, o, a, x = {}) => Object.assign({ id: "m" + (N++), t: "ch", tp, q, o, a }, x);
const GP = (tp, q, a, x = {}) => Object.assign({ id: "m" + (N++), t: "gap", tp, q, a }, x);
const OR = (tp, w, a, show, x = {}) => Object.assign({ id: "m" + (N++), t: "ord", tp, w, a, show }, x);
const ITEMS = [
  CH("there", "A: I want to visit Paris, but hotels are very expensive! ___ any cheap hotels.", ["There isn't", "There aren't"], "There aren't"),
  CH("there", "B: Don't worry! ___ a website with cheap apartments?", ["There is", "Is there"], "Is there"),
  CH("there", "___ lots of rooms in the city.", ["There are", "There is"], "There are"),
  CH("there", "A: Great! ___ any apartments for three people?", ["Are there", "Is there"], "Are there"),
  CH("there", "B: Yes, ___.", ["there are", "there is"], "there are"),
  CH("there", "And ___ a nice apartment near the city centre.", ["there is", "they are"], "there is"),
  CH("there", "A: Wonderful! ___ a supermarket near the apartment?", ["Is there", "Are there"], "Is there"),
  CH("there", "B: Yes, ___. Look!", ["there is", "it is"], "there is"),
  CH("there", "___ two bedrooms.", ["There are", "There is"], "There are"),
  CH("there", "But ___ any bathrooms upstairs.", ["there aren't", "they aren't"], "there aren't"),
  GP("can", "Ali ___ a car.", ["can drive"], { ctx: "Jadval: Ali — Drive ✓" }),
  GP("can", "Madina and Lola ___.", ["can't swim", "cannot swim", "can not swim"], { ctx: "Jadval: Madina & Lola — Swim ✗" }),
  GP("can", "A: ___ you speak English? B: Yes, I can.", ["can"], { ctx: "Jadval: You — Speak English ✓" }),
  GP("can", "You ___ a car.", ["can't drive", "cannot drive", "can not drive"], { ctx: "Jadval: You — Drive ✗" }),
  GP("can", "A: Can Ali swim? B: Yes, he ___.", ["can"], { ctx: "Jadval: Ali — Swim ✓" }),
  OR("like", ["music", "listening", "to", "they", "like"], ["they like listening to music"], "They like listening to music.", { note: "Varaqada «to» yo'q edi, lekin to'g'ri gapda kerak." }),
  OR("like", ["doesn't", "my brother", "tea", "like"], ["my brother doesnt like tea"], "My brother doesn't like tea."),
  OR("like", ["swimming", "love", "we"], ["we love swimming"], "We love swimming."),
  OR("like", ["you", "do", "reading", "like", "books"], ["do you like reading books"], "Do you like reading books?"),
  OR("like", ["cooking", "Anna", "doesn't", "like"], ["anna doesnt like cooking"], "Anna doesn't like cooking."),
  GP("past", "My father ___ (watch) TV yesterday.", ["watched"]),
  GP("past", "We ___ (visit) our grandparents last Sunday.", ["visited"]),
  GP("past", "___ (you / be) at school yesterday?", ["were you"], { show: "Were you" }),
  GP("past", "She ___ (study) English last year.", ["studied"]),
  GP("past", "They ___ (be) very happy last weekend.", ["were"]),
  GP("past", "Tom ___ (buy) a new phone two days ago.", ["bought"]),
  GP("past", "A: Did you go to the cinema last night? B: No, I ___ (not go).", ["didnt", "did not"], { show: "didn't" }),
  GP("past", "Shakespeare ___ (write) many famous plays.", ["wrote"]),
  GP("past", "I ___ (see) my teacher in the supermarket yesterday.", ["saw"]),
  GP("past", "My friends ___ (not be) at home last Friday.", ["werent", "were not"], { show: "weren't" }),
  CH("pastv", "We ___ to Spain last summer.", ["went", "saw"], "went"),
  CH("pastv", "I ___ a new jacket yesterday.", ["bought", "met"], "bought"),
  CH("pastv", "She ___ a beautiful photo.", ["took", "lost"], "took"),
  CH("pastv", "My parents ___ at university.", ["met", "went"], "met"),
  CH("pastv", "I ___ my friend at the shopping centre.", ["saw", "gave"], "saw"),
  GP("rewrite", "We go to school by bus.", ["we went to school by bus"], { full: 1, show: "We went to school by bus." }),
  GP("rewrite", "My sister doesn't eat meat.", ["my sister didnt eat meat", "my sister did not eat meat"], { full: 1, show: "My sister didn't eat meat." }),
  GP("rewrite", "A: Do you visit your grandparents every week? B: Yes, I do.", ["did you visit your grandparents every week yes i did", "a did you visit your grandparents every week b yes i did"], { full: 1, show: "A: Did you visit your grandparents every week? B: Yes, I did." }),
  GP("rewrite", "They have breakfast at eight o'clock.", ["they had breakfast at eight oclock", "they had breakfast at 8 oclock"], { full: 1, show: "They had breakfast at eight o'clock." }),
  GP("rewrite", "Aziz doesn't work on Sundays.", ["aziz didnt work on sundays", "aziz did not work on sundays"], { full: 1, show: "Aziz didn't work on Sundays." }),
  OR("would", ["tea", "I'd", "a cup of", "like"], ["id like a cup of tea"], "I'd like a cup of tea."),
  OR("would", ["coffee", "Would", "like", "you", "some"], ["would you like some coffee"], "Would you like some coffee?"),
  OR("would", ["thank", "No,", "you"], ["no thank you"], "No, thank you."),
  OR("would", ["like", "some", "would", "She", "water"], ["she would like some water"], "She would like some water."),
  OR("would", ["this", "Would", "try", "you", "like", "to", "sandwich"], ["would you like to try this sandwich"], "Would you like to try this sandwich?"),
  CH("going", "I ___ to visit my uncle next week.", ["go", "'m going"], "'m going"),
  CH("going", "He ___ going to play tennis.", ["isn't", "doesn't"], "isn't"),
  CH("going", "___ going to study tonight?", ["Are you", "You are"], "Are you"),
  CH("going", "We are going ___ to London.", ["travel", "to travel"], "to travel"),
  CH("going", "Is she going ___ a teacher?", ["to be", "being"], "to be"),
  CH("going", "A: Are they going to watch the match tonight? B: Yes, they ___.", ["are", "do"], "are"),
  CH("hotel", "It has five floors, but there isn't a ___, so you need to use the stairs.", HOTEL, "lift", { box: 1 }),
  CH("hotel", "Every room has free ___, so you can use the internet.", HOTEL, "Wi-Fi", { box: 1 }),
  CH("hotel", "There is a ___ in every room where you can keep your money.", HOTEL, "safe", { box: 1 }),
  CH("hotel", "You can also buy drinks and ___ from the minibar.", HOTEL, "refreshments", { box: 1 }),
  CH("hotel", "All rooms have ___, so they are cool in summer.", HOTEL, "air conditioning", { box: 1 }),
  CH("hotel", "The bathrooms have a shower and a ___.", HOTEL, "bath", { box: 1 }),
  CH("hotel", "There are clean ___ every day.", HOTEL, "towels", { box: 1 }),
  CH("hotel", "Breakfast is served in the hotel ___.", HOTEL, "restaurant", { box: 1 }),
  CH("hotel", "There isn't a ___, but there is a sports centre nearby.", HOTEL, "gym", { box: 1 }),
  CH("hotel", "Guests can leave their cars in the ___.", HOTEL, "car park", { box: 1 }),
  GP("verbs", "My mother usually ___ dinner at 6 p.m.", ["cooks"], { ctx: VBOX }),
  GP("verbs", "I ___ online every weekend.", ["work"], { ctx: VBOX, note: "Har fe'l bir marta ishlatiladi: shop 4-gapga, play 10-gapga kerak, bu yerga work qoladi." }),
  GP("verbs", "We ___ films on Friday evenings.", ["watch"], { ctx: VBOX }),
  GP("verbs", "Does your sister ___ for clothes online?", ["shop"], { ctx: VBOX }),
  GP("verbs", "They ___ to music every morning.", ["listen"], { ctx: VBOX }),
  GP("verbs", "My dream is to ___ around the world.", ["travel"], { ctx: VBOX }),
  GP("verbs", "He likes to ___ books before bed.", ["read"], { ctx: VBOX }),
  GP("verbs", "I ___ photos with my camera.", ["take"], { ctx: VBOX }),
  GP("verbs", "My father doesn't ___ on Sundays.", ["go"], { ctx: VBOX, note: "Har fe'l bir marta ishlatiladi: work 2-gapda ketgan, qolgani go." }),
  GP("verbs", "Do you ___ computer games?", ["play"], { ctx: VBOX }),
  CH("born", "Albert Einstein ___ in 1955.", ["was born", "died"], "died", { ctx: "Albert Einstein, scientist, 14th March 1879 – 18th April 1955" }),
  CH("born", "Elvis Presley ___ in 1935.", ["was born", "died"], "was born", { ctx: "Elvis Presley, singer, 8th January 1935 – 16th August 1977" }),
  CH("born", "Audrey Hepburn ___ on 4th May.", ["was born", "died"], "was born", { ctx: "Audrey Hepburn, actress, 4th May 1929 – 20th January 1993" }),
  CH("born", "Pablo Picasso ___ on 8th April.", ["was born", "died"], "died", { ctx: "Pablo Picasso, artist, 25th October 1881 – 8th April 1973" }),
  CH("born", "Freddie Mercury ___ when he was forty-five.", ["was born", "died"], "died", { ctx: "Freddie Mercury, singer, 5th September 1946 – 24th November 1991" }),
  CH("mean", "This restaurant is awful. The food is terrible! What does awful mean?", ["very good", "really bad"], "really bad"),
  CH("mean", "Sarah is miserable because her best friend moved to another city. What does miserable mean?", ["very sad", "very happy"], "very sad"),
  CH("mean", "Take your umbrella. The weather is showery today. What does showery mean?", ["sunny", "rainy"], "rainy"),
  CH("mean", "My grandfather has physical problems with his legs. Physical problems are problems with your …", ["body", "memory"], "body"),
  CH("mean", "I can do my homework and listen to music at once. What does at once mean?", ["at the same time", "very slowly"], "at the same time"),
  CH("read", "Which text is an invitation to a festival?", ["A", "B", "C"], "A", { pass: 1, pts: 1 }),
  CH("read", "Which text talks about a past holiday?", ["A", "B", "C"], "B", { pass: 1, pts: 1 }),
  CH("read", "Which text is about a future trip?", ["A", "B", "C"], "C", { pass: 1, pts: 1 }),
  CH("read", "Which text talks about a hotel?", ["A", "B", "C"], "B", { pass: 1, pts: 1 }),
  CH("read", "Which text describes a festival in spring?", ["A", "B", "C"], "C", { pass: 1, pts: 1 }),
  GP("read", "When does the Flower Festival take place?", [["may(?! be)"]], { pass: 1, pts: 1, key: 1, show: "Every year in May." }),
  GP("read", "Who is Emma going to the festival with?", [["sister"]], { pass: 1, pts: 1, key: 1, show: "With her sister." }),
  GP("read", "Where did the writer of text B go last summer?", [["antalya", "turkey"]], { pass: 1, pts: 1, key: 1, show: "To Antalya in Turkey." }),
  GP("read", "How was the weather in Antalya?", [["hot"], ["sunny"]], { pass: 1, pts: 1, key: 1, show: "It was very hot and sunny." }),
  GP("read", "Why is the writer excited about going to Japan?", [["never(?! mind)"]], { pass: 1, pts: 1, key: 1, show: "Because he / she has never visited Japan before." })
];
const SECS = [
  { k: "G", n: "Grammar", min: 20, max: 25 },
  { k: "V", n: "Vocabulary", min: 20, max: 15 },
  { k: "R", n: "Reading", min: 15, max: 10 },
  { k: "W", n: "Writing", min: 15, max: 0 }
];
const TPL = ["My hometown is … It is a small / big town.", "There is a big park in the centre.", "There are many shops and cafes.", "There is also a cinema and a sports centre.", "The people are friendly.", "My friends live near my house.", "On Saturdays we play football in the park.", "I love my hometown because it is quiet and beautiful."];
const MODEL = "My hometown is a small town. There is a big park in the centre and there are many shops and cafes. There is also a new cinema and a sports centre. The people are friendly and kind. My friends live near my house. On Saturdays we play football in the park. I love my hometown because it is quiet and beautiful.";

/* ---------- helpers ---------- */
const pts = it => it.pts || 0.5;
const nrm = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/'/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const fmt = n => String(n).replace(".", ",");
const disp = it => it.show || (it.t === "ch" ? it.a : it.a[0]);
// Keyword answers: a whole word («may» is not in «maybe»), in a clause with no negation before it («not hot», «without her sister»).
const NEG = "\\b(not|no|nor|neither|without|isnt|wasnt|arent|werent|didnt|doesnt|dont)\\b.*";
const has = (ans, k) => String(ans).split(/[,.;:!?]|\bbut\b/i).map(nrm).some(c => new RegExp("\\b" + k + "\\b").test(c) && !new RegExp(NEG + "\\b" + k + "\\b").test(c));
const correct = (it, ans) => {
  if (ans == null || ans === "") return false;
  if (it.t === "ch") return ans === it.a;
  const n = nrm(ans);
  if (it.key) return it.a.every(g => g.some(k => has(ans, k)));
  return it.a.some(a => nrm(a) === n);
};
// Saved in the app state (S.mock), which syncs between devices through the account.
const blank = () => ({ res: {}, at: {}, essay: "", eUp: 0, ai: null, hide: 0 });
const load = () => { const S = C.state(); if (!S.mock || typeof S.mock !== "object") S.mock = blank(); const m = S.mock; m.res = m.res || {}; m.at = m.at || {}; return m; };
const store = () => C.save();
const words = v => (String(v).match(/[A-Za-z']+/g) || []).length;
const mmss = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");

let C = null;            // ctx from app.js
let RUN = null;          // current run state
let TICK = 0, SAVE_T = 0;
// r.end is the clock time the section ends at while the timer runs (0 when stopped); r.left is seconds left.
const syncLeft = r => { if (r && r.end) r.left = Math.max(0, (r.end - Date.now()) / 1000); };
const stopTick = () => { if (TICK) { clearInterval(TICK); TICK = 0; if (RUN) { syncLeft(RUN); RUN.end = 0; } } };

/* ---------- home card ---------- */
const hidden = () => (+load().hide || 0) > 0;
function card() {
  if (hidden()) return "";
  const d = load(), done = SECS.filter(s => d.res[s.k] != null || (s.k === "W" && words(d.essay) >= 40));
  const sum = SECS.reduce((a, s) => a + (d.res[s.k] || 0), 0);
  const sub = done.length ? `${done.length} / 4 bo'lim · ${fmt(sum)} / 50 ball` : "Grammar · Vocabulary · Reading · Writing";
  return `<section class="mx-home" aria-labelledby="mxh"><div class="tx"><span class="mx-k">Mock Exam</span><h2 id="mxh">To'liq sinov · 70 daqiqa</h2><p>${sub}</p></div><button class="mx-go" type="button" id="mxgo">${done.length ? "Davom etish" : "Boshlash"}</button><button class="mx-x" type="button" id="mxhide" aria-label="Mock Exam kartasini yashirish">${C.ICON.x}</button></section>`;
}
const setHide = on => { const d = load(); d.hide = on ? Date.now() : -Date.now(); store(); };
function bindCard() {
  const b = document.getElementById("mxgo"); if (b) b.onclick = () => C.go("mock");
  const x = document.getElementById("mxhide");
  if (x) x.onclick = () => { setHide(true); C.render(); C.toast("Mock Exam kartasi yashirildi", "Qaytarish", () => { setHide(false); C.render(); }, { type: "info", sub: "Mock Exam sahifasidan ham qaytarish mumkin" }); };
}

/* ---------- cover (#mock) ---------- */
function cover() {
  stopTick(); RUN = null;
  const d = load(), app = C.app, esc = C.esc;
  const sum = SECS.reduce((a, s) => a + (d.res[s.k] || 0), 0), any = SECS.some(s => d.res[s.k] != null);
  const row = s => {
    const v = d.res[s.k], w = s.k === "W" ? words(d.essay) : 0;
    const st = s.k === "W" ? (w ? `${w} so'z` : "Yozilmagan") : v != null ? `${fmt(v)} / ${s.max}` : "Yechilmagan";
    const ok = s.k === "W" ? w >= 40 : v != null;
    return `<button class="li" type="button" data-s="${s.k}"><span class="tx"><b>${s.n}</b><span>${s.min} daqiqa · ${s.max ? s.max + " ball" : "o'qituvchi baholaydi"}</span></span><span class="st${ok ? " full" : ""}">${esc(st)}</span><span class="go">${C.ICON.chev}</span></button>`;
  };
  app.innerHTML = `${C.nav("#", "Bugun", "Mock Exam")}<p class="eyb">Inter Nation · Beginner</p><h2 class="pg-h">Mock Exam sinovi</h2>
  <p class="sub">Varaqadagi kabi: vaqt, ball va savollar tartibi bir xil. Bo'limlarni ketma-ket yoki bittasini alohida yechish mumkin. Sinov paytida javob tekshirilmaydi — izoh oxirida.</p>
  <div class="stack">
    ${any ? `<section class="card mx-sum"><span class="mx-k">Oxirgi natija</span><p class="mx-score">${fmt(sum)}<small> / 50 ball + Writing</small></p>${SECS.filter(s => s.max).map(s => `<div class="mx-bar"><div class="l"><span>${s.n}</span><b>${d.res[s.k] != null ? fmt(d.res[s.k]) : "—"} / ${s.max}</b></div><div class="mx-m"><i style="width:${(d.res[s.k] || 0) / s.max * 100}%"></i></div></div>`).join("")}</section>` : ""}
    <button class="btn" type="button" id="mxall">Hammasini boshlash · 70 daq</button>
    <section class="sec"><div class="sec-h"><h2>Bo'limlar</h2><span class="n">4 ta</span></div><div class="list">${SECS.map(row).join("")}</div></section>
    <button class="btn ghost" type="button" id="mxvis">${hidden() ? "Bosh sahifada ko'rsatish" : "Bosh sahifadan yashirish"}</button>
  </div>`;
  document.getElementById("mxvis").onclick = () => { const h = hidden(); setHide(!h); cover(); C.toast(h ? "Karta bosh sahifaga qaytdi" : "Karta bosh sahifadan yashirildi", null, null, { type: "ok" }); };
  document.getElementById("mxall").onclick = () => start(0, true);
  app.querySelectorAll("[data-s]").forEach(b => b.onclick = () => start(SECS.findIndex(s => s.k === b.dataset.s), false));
}

/* ---------- run (#mock-run) ---------- */
function start(si, chain) {
  RUN = { si, chain, step: "intro", all: [], items: null, i: 0, ans: {}, mem: {}, left: 0, end: 0, paused: false, res: null, mode: "exam" };
  C.go("mock-run");
}
function page() {
  if (!RUN) return C.go("mock");
  const r = RUN;
  if (r.step === "intro") return intro();
  if (r.step === "quiz") return quiz();
  if (r.step === "secdone") return secDone();
  if (r.step === "write") return writing();
  if (r.step === "result") return result();
  if (r.step === "drill") return drill();
  return C.go("mock");
}
const secItems = s => ITEMS.filter(x => TOP[x.tp].s === s.k);
function intro() {
  stopTick();
  const r = RUN, s = SECS[r.si];
  if (s.k === "W") { r.step = "write"; r.left = s.min * 60; r.paused = false; return writing(); }
  const its = secItems(s);
  C.app.innerHTML = `${C.nav("#mock", "Mock Exam", s.n)}<section class="hero mx-intro"><span class="mx-k">${r.si + 1}-bo'lim / 4</span><h2>${s.n}</h2><p>${its.length} ta savol · ${s.min} daqiqa · ${s.max} ball</p><p class="muted">Javob tekshirilmaydi, izoh oxirida chiqadi. Taymerni pauza qilish mumkin. Vaqt tugasa bo'lim o'zi yopiladi.</p><button class="btn" type="button" id="mxstart">Boshlash</button></section>`;
  document.getElementById("mxstart").onclick = () => { r.items = its; r.i = 0; r.ans = {}; r.mem = {}; r.left = s.min * 60; r.paused = false; r.mode = "exam"; r.step = "quiz"; quiz(); };
}
function timerBox() {
  const r = RUN;
  return r.mode === "exam" ? `<span class="mx-tm" role="timer" aria-label="Qolgan vaqt"><span id="mxt">${mmss(Math.ceil(r.left))}</span><button type="button" id="mxp" aria-label="${r.paused ? "Davom ettirish" : "Pauza"}">${r.paused ? "▶" : "Ⅱ"}</button></span>` : "";
}
function runTick(onEnd) {
  stopTick();
  if (RUN && !RUN.paused) RUN.end = Date.now() + RUN.left * 1000;
  TICK = setInterval(() => {
    const r = RUN; if (!r || location.hash !== "#mock-run") return stopTick();
    if (r.paused) return;
    syncLeft(r); const t = document.getElementById("mxt");
    if (t) { t.textContent = mmss(Math.ceil(r.left)); t.parentNode.classList.toggle("low", r.left <= 60); }
    if (r.left <= 0) { stopTick(); C.toast("Vaqt tugadi", null, null, { type: "warn" }); onEnd(); }
  }, 1000);
}
function bindPause() {
  const p = document.getElementById("mxp"); if (!p) return;
  p.onclick = () => { syncLeft(RUN); RUN.paused = !RUN.paused; RUN.end = RUN.paused ? 0 : Date.now() + RUN.left * 1000; p.textContent = RUN.paused ? "▶" : "Ⅱ"; p.setAttribute("aria-label", RUN.paused ? "Davom ettirish" : "Pauza"); };
}
function quiz() {
  const r = RUN, esc = C.esc, it = r.items[r.i], exam = r.mode === "exam", s = SECS[r.si];
  const t = TOP[it.tp], last = r.i === r.items.length - 1;
  const title = exam ? s.n : "Xatolar";
  const qt = esc(it.q || "").replace(/___/g, '<span class="mx-gap">&nbsp;</span>');
  let body = "";
  if (it.t === "ch") body = `<div class="mx-opts${it.o.length > 3 ? " g2" : ""}" role="group" aria-label="Javob variantlari">${it.o.map(x => `<button type="button" class="opt" aria-pressed="${r.ans[it.id] === x}" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>`;
  else if (it.t === "gap") body = `<label class="label" for="mxin">${it.full ? "Gapni to'liq o'tgan zamonda yozing" : it.key ? "Qisqa javob yozing" : "Bo'sh joyga yozing"}</label><input class="mx-in" id="mxin" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(r.ans[it.id] || "")}">`;
  else { if (!it._w) it._w = C.shuffle(it.w); body = `<div class="mx-ans" aria-live="polite" aria-label="Siz tuzgan gap"></div><div class="mx-tiles" role="group" aria-label="So'zlar">${it._w.map((x, k) => `<button type="button" class="mx-tile" data-k="${k}" lang="en">${esc(x)}</button>`).join("")}</div><button type="button" class="btn ghost mx-clr" id="mxclr">Tozalash</button>`; }
  C.app.innerHTML = `${C.nav("#mock", "Mock Exam", title)}
  <div class="mx-q">
    <div class="mx-qh"><span>${r.i + 1} / ${r.items.length}</span>${timerBox()}</div>
    <div class="mx-pr"><i style="width:${(r.i / r.items.length) * 100}%"></i></div>
    ${it.pass ? PASS : ""}
    <p class="mx-ctx">${esc(t.n)}${it.ctx ? " · " + esc(it.ctx) : ""}</p>
    ${it.t === "ord" ? `<p class="mx-qt">So'zlarni tartib bilan qo'ying</p>` : `<p class="mx-qt" lang="en">${qt}</p>`}
    ${body}
    <div class="mx-fb" aria-live="polite"></div>
    <div class="mx-acts">${exam ? `<button type="button" class="btn ghost" id="mxprev"${r.i ? "" : " disabled"}>Oldingi</button><button type="button" class="btn" id="mxnext">${last ? "Bo'limni tugatish" : "Keyingi"}</button>` : `<button type="button" class="btn" id="mxchk">Tekshirish</button>`}</div>
  </div>`;
  const app = C.app;
  let checked = false;
  // leaving mid-exam asks first
  const bk = app.querySelector(".nb-back");
  if (bk && exam) bk.onclick = e => { e.preventDefault(); const n = Object.keys(r.ans).filter(k => r.ans[k]).length; C.confirmQuit(n, r.items.length, () => { stopTick(); C.go("mock"); }); };
  app.querySelectorAll(".mx-opts .opt").forEach(b => b.onclick = () => { if (checked) return; r.ans[it.id] = b.dataset.v; app.querySelectorAll(".mx-opts .opt").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  const inp = document.getElementById("mxin");
  if (inp) { inp.oninput = () => { r.ans[it.id] = inp.value; }; inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); (document.getElementById("mxchk") || document.getElementById("mxnext")).click(); } }; }
  if (it.t === "ord") {
    let sel = [];
    if (r.mem[it.id]) { const used = new Set(); r.mem[it.id].forEach(w => { const k = it._w.findIndex((x, j) => x === w && !used.has(j)); if (k > -1) { used.add(k); sel.push(k); } }); }
    const box = app.querySelector(".mx-ans");
    const draw = () => {
      box.innerHTML = sel.map((k, n) => `<button type="button" class="mx-tile in" data-n="${n}" lang="en" aria-label="${esc(it._w[k])} — olib tashlash">${esc(it._w[k])}</button>`).join("");
      app.querySelectorAll(".mx-tiles .mx-tile").forEach(b => { b.hidden = sel.includes(+b.dataset.k); });
      r.mem[it.id] = sel.map(k => it._w[k]); r.ans[it.id] = r.mem[it.id].join(" ");
      box.querySelectorAll(".mx-tile").forEach(b => b.onclick = () => { if (checked) return; sel.splice(+b.dataset.n, 1); draw(); (app.querySelector(".mx-tiles .mx-tile:not([hidden])") || box).focus(); });
    };
    app.querySelectorAll(".mx-tiles .mx-tile").forEach(b => b.onclick = () => { if (checked) return; sel.push(+b.dataset.k); draw(); const nx = app.querySelector(".mx-tiles .mx-tile:not([hidden])"); (nx || document.getElementById("mxchk") || document.getElementById("mxnext")).focus(); });
    document.getElementById("mxclr").onclick = () => { if (checked) return; sel = []; draw(); };
    draw();
  }
  const next = document.getElementById("mxnext"), prev = document.getElementById("mxprev"), chk = document.getElementById("mxchk");
  if (next) next.onclick = () => { if (!last) { r.i++; quiz(); window.scrollTo(0, 0); } else finishSec(); };
  if (prev) prev.onclick = () => { if (r.i > 0) { r.i--; quiz(); window.scrollTo(0, 0); } };
  if (chk) chk.onclick = () => {
    if (!checked) {
      const a = r.ans[it.id]; if (a == null || a === "") { C.toast("Avval javob bering", null, null, { type: "info" }); return; }
      checked = true; const ok = correct(it, a);
      app.querySelectorAll(".mx-opts .opt").forEach(b => { b.disabled = true; if (b.dataset.v === it.a) b.classList.add("ok"); else if (b.dataset.v === a) b.classList.add("bad"); });
      if (inp) inp.readOnly = true;
      app.querySelector(".mx-fb").innerHTML = `<div class="mx-f ${ok ? "ok" : "no"}"><b>${ok ? "To'g'ri" : "Xato"}</b>${ok ? "" : `<span>To'g'risi: <b lang="en">${esc(disp(it))}</b></span>`}${it.note ? `<span class="w">${esc(it.note)}</span>` : ""}${ok ? "" : `<span class="w">${esc(t.rule)}</span>`}</div>`;
      chk.textContent = last ? "Natijani ko'rish" : "Keyingi"; chk.focus();
    } else if (!last) { r.i++; quiz(); window.scrollTo(0, 0); }
    else { const res = r.items.map(x => ({ it: x, a: r.ans[x.id], ok: correct(x, r.ans[x.id]) })); r.res = { title: "Xatolar", rows: res, practice: true }; r.step = "result"; result(); }
  };
  if (exam) { bindPause(); runTick(finishSec); } else stopTick();
}
function finishSec() {
  stopTick();
  const r = RUN, s = SECS[r.si];
  const rows = r.items.map(x => ({ it: x, a: r.ans[x.id], ok: correct(x, r.ans[x.id]) }));
  const got = rows.reduce((a, x) => a + (x.ok ? pts(x.it) : 0), 0), mx = rows.reduce((a, x) => a + pts(x.it), 0);
  const sc = Math.round(got / mx * s.max * 2) / 2;
  const d = load(); d.res[s.k] = sc; d.at[s.k] = Date.now(); store();
  r.all.push({ s, rows, sc });
  if (r.chain && r.si < SECS.length - 1) { r.step = "secdone"; secDone(); }
  else { r.res = { title: r.chain ? "Natija" : s.n, rows: r.all.flatMap(x => x.rows), secs: r.chain ? r.all : [{ s, rows, sc }] }; r.step = "result"; result(); }
  window.scrollTo(0, 0);
}
function secDone() {
  stopTick();
  const r = RUN, x = r.all[r.all.length - 1], nx = SECS[r.si + 1];
  const wrong = x.rows.filter(y => !y.ok), dr = wrong.filter(y => canDrill(y.it));
  const fresh = dr.length && !x.drilled;
  C.app.innerHTML = `${C.nav("#mock", "Mock Exam", x.s.n)}<div class="stack">
    <section class="hero mx-intro"><span class="mx-k">${x.s.n} tugadi</span><p class="mx-score">${fmt(x.sc)}<small> / ${x.s.max}</small></p>
      <p class="muted">${wrong.length ? `${wrong.length} ta xato. ${x.drilled ? "Xatolar mustahkamlandi." : "Keyingi bo'limdan oldin ularni mustahkamlab oling: har xatoga boshqa so'zlar bilan 5 ta yangi gap."}` : "Xato yo'q."} Keyingisi: ${nx.n}, ${nx.min} daqiqa.</p>
      <div class="mx-acts">${fresh ? `<button class="btn" type="button" id="mxdr">Xatolarni mustahkamlash · ${dr.length} ta</button>` : ""}<button class="btn${fresh ? " ghost" : ""}" type="button" id="mxnx">${fresh ? "Keyingi bo'limga o'tish" : "Davom etish"}</button></div>
    </section>
    ${mistakes(wrong)}
  </div>`;
  const b = document.getElementById("mxdr"); if (b) b.onclick = () => startDrill(wrong, "secdone");
  document.getElementById("mxnx").onclick = () => { r.si++; r.step = "intro"; intro(); window.scrollTo(0, 0); };
}

/* ---------- mistakes: grouped list and the 5-sentence drill ---------- */
const canDrill = it => it.tp !== "read";
const qText = it => it.t === "ord" ? it.w.join(" / ") : it.q;
// Mistakes grouped by topic: the rule once, then each question with the answer given and the right one.
function mistakes(rows) {
  const esc = C.esc, wrong = rows.filter(x => !x.ok);
  if (!wrong.length) return "";
  const tps = [...new Set(wrong.map(x => x.it.tp))];
  return `<section class="sec"><div class="sec-h"><h2>Xatolaringiz</h2><span class="n">${wrong.length} ta</span></div>
    ${tps.map(tp => { const g = wrong.filter(x => x.it.tp === tp); return `<div class="card mx-mist"><div class="mx-mh"><b>${esc(TOP[tp].n)}</b><span>${g.length} ta</span></div><p class="mx-rule">${esc(TOP[tp].rule)}</p>${g.map(x => `<div class="r"><span lang="en">${esc(qText(x.it).replace(/___/g, "…"))}</span><span><s lang="en">${esc(x.a || "javob yo'q")}</s> → <b class="c" lang="en">${esc(disp(x.it))}</b></span>${x.it.note ? `<span class="n">${esc(x.it.note)}</span>` : ""}</div>`).join("")}</div>`; }).join("")}
  </section>`;
}
// Built-in sentences, used when the AI is off or fails: [sentence with one ___, accepted answers, Uzbek].
const BANK = {
  there: [["___ a cat under the table.", ["there is", "there's"], "Stol tagida mushuk bor."], ["___ three apples in the bag.", ["there are"], "Sumkada uchta olma bor."], ["A: Is there a pharmacy near here? B: Yes, ___.", ["there is"], "Ha, bor."], ["A: Are there any trains today? B: No, ___.", ["there aren't", "there are not"], "Yo'q, yo'q."], ["___ any milk in the fridge?", ["is there"], "Muzlatgichda sut bormi?"], ["___ many people at the bus stop.", ["there are"], "Bekatda odam ko'p."], ["___ any chairs in the room. (yo'q)", ["there aren't", "there are not"], "Xonada stul yo'q."]],
  can: [["My little brother ___ read. (✗)", ["can't", "cannot", "can not"], "Ukam o'qiy olmaydi."], ["___ you ride a bike?", ["can"], "Velosiped hayday olasanmi?"], ["Birds ___ fly. (✓)", ["can"], "Qushlar ucha oladi."], ["I ___ play the piano. (✗)", ["can't", "cannot", "can not"], "Men pianino chala olmayman."], ["A: Can your sister cook? B: Yes, she ___.", ["can"], "Ha, qila oladi."], ["We ___ Uzbek and Russian. (speak ✓)", ["can speak"], "Biz o'zbek va rus tilida gapira olamiz."]],
  like: [["She loves ___ (dance).", ["dancing"], "U raqs tushishni yaxshi ko'radi."], ["My father doesn't like ___ (watch) TV.", ["watching"], "Otam televizor ko'rishni yoqtirmaydi."], ["Do you like ___ (play) chess?", ["playing"], "Shaxmat o'ynashni yoqtirasanmi?"], ["They love ___ (swim) in the sea.", ["swimming"], "Ular dengizda suzishni yaxshi ko'radi."], ["I like listening ___ music.", ["to"], "Men musiqa tinglashni yoqtiraman."], ["We don't like ___ (get) up early.", ["getting"], "Biz erta turishni yoqtirmaymiz."]],
  past: [["Last night we ___ (cook) plov.", ["cooked"], "Kecha kechqurun palov pishirdik."], ["___ (he / be) at the park yesterday?", ["was he"], "U kecha parkda edimi?"], ["My friends ___ (not be) at the party.", ["weren't", "were not"], "Do'stlarim ziyofatda yo'q edi."], ["She ___ (go) to the market on Monday.", ["went"], "U dushanba kuni bozorga bordi."], ["I ___ (not watch) the film.", ["didn't watch", "did not watch"], "Men filmni ko'rmadim."], ["They ___ (be) tired after the trip.", ["were"], "Ular sayohatdan keyin charchagan edi."], ["___ (you / be) at home last weekend?", ["were you"], "O'tgan dam olish kuni uyda edingmi?"]],
  pastv: [["Yesterday I ___ (see) a big dog in the street.", ["saw"], "Kecha ko'chada katta it ko'rdim."], ["We ___ (buy) new shoes last week.", ["bought"], "O'tgan hafta yangi oyoq kiyim oldik."], ["He ___ (take) many photos in Samarkand.", ["took"], "U Samarqandda ko'p surat oldi."], ["My sister ___ (meet) her friend at the cafe.", ["met"], "Opam do'sti bilan kafeda uchrashdi."], ["They ___ (go) to the mountains in summer.", ["went"], "Ular yozda tog'ga borishdi."], ["I ___ (eat) an apple for breakfast.", ["ate"], "Nonushtaga olma yedim."]],
  rewrite: [["I drink tea every morning. → ___", ["I drank tea every morning."], "Har tongda choy ichdim."], ["She doesn't like coffee. → ___", ["She didn't like coffee.", "She did not like coffee."], "U qahvani yoqtirmasdi."], ["Do they play football? → ___", ["Did they play football?"], "Ular futbol o'ynashdimi?"], ["We live in a small house. → ___", ["We lived in a small house."], "Biz kichik uyda yashardik."], ["He goes to the gym on Mondays. → ___", ["He went to the gym on Mondays."], "U dushanbada sport zaliga borardi."], ["My brother doesn't drive. → ___", ["My brother didn't drive.", "My brother did not drive."], "Akam mashina haydamasdi."]],
  would: [["___ a glass of juice, please.", ["I'd like", "I would like"], "Bir stakan sharbat istardim."], ["Would you like ___ (eat) some cake?", ["to eat"], "Tort yeyishni xohlaysizmi?"], ["___ you like some bread?", ["would"], "Non xohlaysizmi?"], ["She'd like ___ (visit) Bukhara.", ["to visit"], "U Buxoroga borishni xohlaydi."], ["A: Would you like some tea? B: No, thank ___.", ["you"], "Yo'q, rahmat."], ["Would you like ___ (come) to my house?", ["to come"], "Uyimga kelishni xohlaysizmi?"]],
  going: [["I ___ going to call my mother tonight.", ["am", "m"], "Bugun kechqurun onamga qo'ng'iroq qilaman."], ["She ___ going to buy a new bag.", ["is", "s"], "U yangi sumka sotib olmoqchi."], ["They aren't going ___ (play) football tomorrow.", ["to play"], "Ular ertaga futbol o'ynamaydi."], ["___ you going to visit Tashkent?", ["are"], "Toshkentga bormoqchimisan?"], ["We're going ___ (watch) a film tonight.", ["to watch"], "Bugun kechqurun film ko'ramiz."], ["A: Is he going to cook? B: Yes, he ___.", ["is"], "Ha, pishiradi."]],
  hotel: [["Take the ___ to the fifth floor. (ko'targich)", ["lift"], "Beshinchi qavatga liftda chiqing."], ["Put your passport in the ___. (seyf)", ["safe"], "Pasportingizni seyfga qo'ying."], ["It's very hot. Please turn on the ___. (konditsioner)", ["air conditioning"], "Juda issiq, konditsionerni yoqing."], ["I need two clean ___, please. (sochiqlar)", ["towels"], "Ikkita toza sochiq kerak."], ["You can leave your car in the ___. (avtoturargoh)", ["car park"], "Mashinani avtoturargohda qoldirishingiz mumkin."], ["We had dinner in the hotel ___. (restoran)", ["restaurant"], "Mehmonxona restoranida kechki ovqat qildik."], ["I go to the ___ every morning. (sport zali)", ["gym"], "Har tongda sport zaliga boraman."], ["Is there free ___ in the room? (internet)", ["Wi-Fi", "wifi"], "Xonada bepul internet bormi?"], ["I'd like a room with a shower and a ___. (vanna)", ["bath"], "Dush va vannali xona istardim."]],
  verbs: [["My brother ___ (play) football every Sunday.", ["plays"], "Akam har yakshanba futbol o'ynaydi."], ["She ___ (watch) TV in the evening.", ["watches"], "U kechqurun televizor ko'radi."], ["Does he ___ (read) books?", ["read"], "U kitob o'qiydimi?"], ["My father doesn't ___ (work) on Fridays.", ["work"], "Otam juma kunlari ishlamaydi."], ["Aziza ___ (cook) lunch for her family.", ["cooks"], "Aziza oilasiga tushlik pishiradi."], ["He ___ (go) to the market on Saturdays.", ["goes"], "U shanba kunlari bozorga boradi."], ["My mother ___ (listen) to the radio in the car.", ["listens"], "Onam mashinada radio tinglaydi."]],
  born: [["I ___ in 1995. (tug'ilganman)", ["was born"], "Men 1995-yilda tug'ilganman."], ["Where ___ you born?", ["were"], "Qayerda tug'ilgansiz?"], ["My sister ___ in May. (tug'ilgan)", ["was born"], "Singlim may oyida tug'ilgan."], ["Navoi ___ in 1441 and died in 1501.", ["was born"], "Navoiy 1441-yilda tug'ilgan va 1501-yilda vafot etgan."], ["Mozart ___ in 1791, when he was 35.", ["died"], "Motsart 1791-yilda, 35 yoshida vafot etgan."], ["The old king ___ in his sleep. (vafot etdi)", ["died"], "Keksa qirol uyquda vafot etdi."]],
  mean: [["The weather is ___ today. Take an umbrella. (yomg'irli)", ["showery", "rainy"], "Bugun havo yomg'irli. Soyabon oling."], ["The film was ___. I didn't like it at all. (juda yomon)", ["awful"], "Film juda yomon edi."], ["He is ___ because he lost his phone. (juda xafa)", ["miserable"], "U telefonini yo'qotgani uchun juda xafa."], ["I can't eat and talk ___. (bir vaqtda)", ["at once"], "Bir vaqtda ham yeb, ham gapira olmayman."], ["Swimming is good for your ___ health. (tanaga oid)", ["physical"], "Suzish jismoniy sog'liq uchun foydali."], ["This soup is ___! (juda yomon)", ["awful"], "Bu sho'rva juda yomon!"]]
};
const shown = g => /^\s*___/.test(g.q) ? g.a[0].charAt(0).toUpperCase() + g.a[0].slice(1) : g.a[0];
function startDrill(rows, back) {
  const r = RUN, list = rows.filter(x => !x.ok && canDrill(x.it)), key = back + ":" + list.map(x => x.it.id).join();
  // Left half-way: go on from the same sentence, without new requests.
  if (r.kept && r.kept.key === key) {
    const d = r.drill = r.kept, set = d.sets[d.k]; r.kept = null;
    if (set && set.got[set.j]) set.j++;
    r.step = "drill"; drill(); window.scrollTo(0, 0); return;
  }
  r.kept = null;
  r.drill = { key, list, k: 0, sets: [], back, avoid: [], usedBank: {}, ans: "", checked: false };
  r.step = "drill"; want(0); want(1); drill(); window.scrollTo(0, 0);
}
// Five sentences for mistake k: from the AI when it is on, otherwise (or on failure) from BANK, never repeating within the run.
function bankSet(d, it) {
  const all = BANK[it.tp] || [], used = d.usedBank[it.tp] || (d.usedBank[it.tp] = []);
  let free = all.filter((_, i) => !used.includes(i)).map(x => all.indexOf(x));
  if (free.length < 5) { used.length = 0; free = all.map((_, i) => i); }
  const pick = C.shuffle(free).slice(0, 5); used.push(...pick);
  return pick.map(i => ({ q: all[i][0], a: all[i][1], uz: all[i][2] }));
}
function want(k, again) {
  const d = RUN.drill, row = d.list[k];
  if (!row || (d.sets[k] && !again)) return;
  const set = d.sets[k] = { st: "load", items: [], izoh: "", j: 0, got: [], round: again ? (d.sets[k] ? d.sets[k].round + 1 : 1) : 0 };
  const done = () => { if (RUN && RUN.drill === d && RUN.step === "drill" && d.k === k && location.hash === "#mock-run") drill(); };
  const fallback = () => { set.items = bankSet(d, row.it); set.src = "bank"; set.st = "ok"; done(); };
  if (!C.aiOn()) return fallback();
  const it = row.it, t = TOP[it.tp];
  C.aiAsk({ mode: "mashq5", topic: t.n, rule: t.rule, q: qText(it), wrong: row.a || "", answer: disp(it), avoid: d.avoid.slice(-20) })
    .then(x => {
      const g = x && Array.isArray(x.gaplar) ? x.gaplar.filter(y => y && typeof y.q === "string" && Array.isArray(y.a) && y.a.length) : [];
      if (g.length < 3) throw { code: "empty" };
      set.items = g.slice(0, 5); set.izoh = x.izoh || ""; set.src = "ai"; set.st = "ok"; d.avoid.push(...set.items.map(y => y.q)); done();
    })
    .catch(fallback);
}
function drill() {
  stopTick();
  const r = RUN, d = r.drill, esc = C.esc;
  if (!d) return C.go("mock");
  const n = d.list.length;
  const back = () => { r.step = d.back; r.kept = d.k < n ? d : null; r.drill = null; (d.back === "secdone" ? secDone : result)(); window.scrollTo(0, 0); };
  const nav = C.nav("#mock", "Mock Exam", "Mustahkamlash");
  // All mistakes done: per-mistake scores and the way back.
  if (d.k >= n) {
    const rows = d.list.map((x, i) => { const st = d.sets[i], ok = st ? st.got.filter(Boolean).filter(g => g.ok).length : 0, of = st ? st.items.length : 0; return `<div class="r"><span lang="en">${esc(qText(x.it).replace(/___/g, "…"))}</span><span class="${ok >= of - 1 ? "c" : "n"}">${ok} / ${of} to'g'ri · ${esc(TOP[x.it.tp].n)}</span></div>`; }).join("");
    if (d.back === "secdone") r.all[r.all.length - 1].drilled = true;
    else if (r.res) r.res.drilled = true;
    C.app.innerHTML = `${nav}<div class="stack"><section class="hero mx-intro"><span class="mx-k">Mustahkamlash tugadi</span><h2>${n} ta xato · ${d.sets.reduce((a, s) => a + (s ? s.got.filter(g => g && g.ok).length : 0), 0)} ta to'g'ri gap</h2><button class="btn" type="button" id="mxback">${d.back === "secdone" ? "Keyingi bo'limga o'tish" : "Natijaga qaytish"}</button></section><div class="card mx-rev">${rows}</div></div>`;
    document.getElementById("mxback").onclick = () => { if (d.back === "secdone") { r.drill = null; r.si++; r.step = "intro"; intro(); window.scrollTo(0, 0); } else back(); };
    bindBack(back); return;
  }
  const row = d.list[d.k], it = row.it, t = TOP[it.tp], set = d.sets[d.k];
  const head = `<div class="mx-qh"><span>Xato ${d.k + 1} / ${n}</span><span class="mx-dots" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => { const g = set && set.got[i]; return `<i class="${g ? (g.ok ? "ok" : "no") : set && set.j === i && set.st === "ok" ? "on" : ""}"></i>`; }).join("")}</span></div>
    <section class="card mx-mist mx-src"><div class="mx-mh"><b>${esc(t.n)}</b><span>imtihondagi xato</span></div><p lang="en" class="mx-oq">${esc(qText(it).replace(/___/g, "…"))}</p><p><s lang="en">${esc(row.a || "javob yo'q")}</s> → <b class="c" lang="en">${esc(disp(it))}</b></p><p class="mx-rule">${esc(set && set.izoh ? set.izoh : t.rule)}</p></section>`;
  if (!set || set.st === "load") {
    C.app.innerHTML = `${nav}<div class="mx-q">${head}<section class="card" aria-busy="true"><p class="muted">Boshqa so'zlar bilan 5 ta yangi gap tayyorlanmoqda…</p><div class="sk"></div><div class="sk" style="width:72%"></div><div class="sk" style="width:84%"></div></section></div>`;
    bindBack(back); return;
  }
  // This mistake's sentences are done: score, «5 more» when 2+ were wrong, next.
  if (set.j >= set.items.length) {
    const ok = set.got.filter(g => g && g.ok).length, weak = ok < set.items.length - 1, last = d.k === n - 1;
    C.app.innerHTML = `${nav}<div class="mx-q">${head}<section class="hero mx-intro"><span class="mx-k">${weak ? "Yana mashq kerak" : "Mustahkamlandi"}</span><p class="mx-score">${ok}<small> / ${set.items.length}</small></p><p class="muted">${weak ? "Shu qoidada yana 5 ta yangi gap yozib ko'ring." : "Bu qoida endi o'rganildi."}</p><div class="mx-acts">${weak ? `<button class="btn" type="button" id="mxmore">Yana 5 ta gap</button>` : ""}<button class="btn${weak ? " ghost" : ""}" type="button" id="mxnext">${last ? "Tugatish" : "Keyingi xato"}</button></div></section></div>`;
    const mo = document.getElementById("mxmore"); if (mo) mo.onclick = () => { want(d.k, true); drill(); };
    document.getElementById("mxnext").onclick = () => { d.k++; want(d.k + 1); drill(); window.scrollTo(0, 0); };
    bindBack(back); return;
  }
  const g = set.items[set.j];
  const q = esc(g.q).replace(/___/g, '<span class="mx-gap">&nbsp;</span>');
  C.app.innerHTML = `${nav}<div class="mx-q">${head}
    <p class="mx-ctx">${set.j + 1}-gap / ${set.items.length}${set.src === "bank" ? " · tayyor gaplardan" : ""}</p>
    <p class="mx-qt" lang="en">${q}</p>${g.uz ? `<p class="mx-uz">${esc(g.uz)}</p>` : ""}
    <label class="label" for="mxdin">${/→\s*___\s*$/.test(g.q) ? "Gapni to'liq yozing" : "Bo'sh joyga yozing"}</label>
    <input class="mx-in" id="mxdin" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
    <div class="mx-fb" aria-live="polite"></div>
    <div class="mx-acts"><button type="button" class="btn" id="mxdchk">Tekshirish</button></div></div>`;
  bindBack(back);
  const inp = document.getElementById("mxdin"), chk = document.getElementById("mxdchk");
  let checked = false;
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); chk.click(); } };
  chk.onclick = () => {
    if (!checked) {
      const a = inp.value.trim(); if (!a) { C.toast("Avval javob yozing", null, null, { type: "info" }); inp.focus(); return; }
      checked = true; inp.readOnly = true;
      const ok = correct({ t: "gap", a: g.a }, a);
      set.got[set.j] = { a, ok };
      C.app.querySelector(".mx-fb").innerHTML = `<div class="mx-f ${ok ? "ok" : "no"}"><b>${ok ? "To'g'ri" : "Xato"}</b>${ok ? "" : `<span>To'g'risi: <b lang="en">${esc(shown(g))}</b></span><span class="w">${esc(t.rule)}</span>`}</div>`;
      const dot = C.app.querySelectorAll(".mx-dots i")[set.j]; if (dot) dot.className = ok ? "ok" : "no";
      chk.textContent = set.j === set.items.length - 1 ? "Natija" : "Keyingi gap"; chk.focus();
    } else { set.j++; drill(); const ni = document.getElementById("mxdin"); if (ni) ni.focus(); }
  };
  inp.focus();
}
// The nav arrow leaves the drill back to where it started (section result or final result), not out of the exam.
function bindBack(back) { const b = C.app.querySelector(".nb-back"); if (b) b.onclick = e => { e.preventDefault(); back(); }; }

/* ---------- writing ---------- */
const TAL = [["joylar", "Shahringizdagi joylar"], ["odamlar", "Odamlar va do'stlar"], ["qiziq", "Qiziq joylar"]];
function aiView(a) {
  const esc = C.esc, q = Array.isArray(a.qadamlar) ? a.qadamlar.filter(x => x && (x.togri || x.nega)) : [];
  return `<section class="card mx-ai"><span class="mx-k">AI tekshiruvi</span>${a.izoh ? `<p>${esc(a.izoh)}</p>` : ""}
    <ul class="mx-chk">${TAL.map(([k, n]) => `<li class="${a.talablar && a.talablar[k] ? "y" : "n"}"><span class="d" aria-hidden="true">${a.talablar && a.talablar[k] ? "✓" : "–"}</span>${n}${a.talablar && a.talablar[k] ? "" : " — yo'q"}</li>`).join("")}</ul>
    ${q.length ? `<p class="mx-k mx-sub">Xatolar · ${q.length}</p><div class="mx-steps">${q.map(x => `<div class="r"><span>${x.xato ? `<s lang="en">${esc(x.xato)}</s> → ` : ""}<b lang="en">${esc(x.togri || "")}</b></span>${x.nega ? `<span class="n">${esc(x.nega)}</span>` : ""}</div>`).join("")}</div>` : `<p class="mx-okl">Grammatik xato topilmadi.</p>`}
    ${a.tuzatilgan ? `<details class="mx-pass"><summary>Tuzatilgan nusxa</summary><p lang="en">${esc(a.tuzatilgan)}</p></details>` : ""}</section>`;
}
function writing() {
  const r = RUN, esc = C.esc, d = load(), timed = r.chain || r.si === 3;
  C.app.innerHTML = `${C.nav("#mock", "Mock Exam", "Writing")}
  <div class="mx-q">
    ${timed ? `<div class="mx-qh"><span>4-bo'lim · 15 daqiqa</span>${timerBox()}</div>` : ""}
    <section class="card"><span class="mx-k">Writing · 40–70 so'z</span><p class="mx-qt" lang="en">Write a short essay about your hometown.</p>
      <ul class="mx-chk" id="mxck"><li data-r="places"><span class="d" aria-hidden="true">✓</span>Shahringizdagi joylar</li><li data-r="people"><span class="d" aria-hidden="true">✓</span>Odamlar va do'stlaringiz</li><li data-r="fun"><span class="d" aria-hidden="true">✓</span>Qiziq joylar (park, do'kon, kino, sport markazi)</li></ul></section>
    <label class="label" for="mxess">Inshoni shu yerga yozing</label>
    <textarea class="mx-ess" id="mxess" lang="en" spellcheck="true">${esc(d.essay)}</textarea>
    <div class="mx-wc"><span>So'zlar</span><b id="mxwn">0 / 40–70</b></div><div class="mx-m"><i id="mxwm"></i></div>
    <div id="mxww" aria-live="polite"></div>
    ${!r.chain && C.aiOn() ? `<button type="button" class="btn ghost mx-aib" id="mxai">${C.ICON.spark || ""}AI bilan tekshirish</button><div id="mxair" aria-live="polite"></div>` : ""}
    <p class="label mx-tl">Gap qoliplari — bosilsa qo'shiladi</p>
    <div class="mx-tpl">${TPL.map((t, k) => `<button type="button" class="mx-tile" data-t="${k}" lang="en">${esc(t)}</button>`).join("")}</div>
    <details class="mx-pass"><summary>Namuna insho (62 so'z) — o'zingiz yozib bo'lgach oching</summary><p lang="en">${MODEL}</p></details>
    <div class="mx-acts"><button type="button" class="btn" id="mxwd">${r.chain ? "Imtihonni tugatish" : "Saqlash"}</button></div>
  </div>`;
  const ta = document.getElementById("mxess");
  const upd = () => {
    const v = ta.value, w = words(v), l = v.toLowerCase(), dd = load(); if (dd.essay !== v) { dd.essay = v; dd.eUp = Date.now(); clearTimeout(SAVE_T); SAVE_T = setTimeout(store, 800); }
    document.getElementById("mxwn").textContent = w + " / 40–70";
    const m = document.getElementById("mxwm"); m.style.width = Math.min(100, w / 70 * 100) + "%"; m.style.background = w > 70 ? "var(--bad-strong)" : w >= 40 ? "var(--ok-strong)" : "var(--marker)";
    const R = { places: /\b(park|shops?|market|bazaar|cinema|museum|school|hospital|mosque|street|centre|center|cafes?|restaurants?|square|library)\b/.test(l), people: /\b(friends?|people|neighbou?rs?)\b/.test(l), fun: /\b(parks?|shops?|cinemas?|sports? cent(re|er)|stadium|gym)\b/.test(l) };
    C.app.querySelectorAll("#mxck li").forEach(li => li.classList.toggle("y", R[li.dataset.r]));
    const W = [];
    if (/\bthere is (many|lots|two|three|some)\b/.test(l)) W.push("«There is» + ko'plik bo'lmaydi: There are many shops.");
    if (/\bthere are a\b/.test(l)) W.push("«There are a» bo'lmaydi: There is a park.");
    if (/\b(like|love|likes|loves) (play|go|read|swim|watch|cook)\b/.test(l)) W.push("like + -ing: I like playing football.");
    if (w > 70) W.push("70 so'zdan oshdi, qisqartiring.");
    document.getElementById("mxww").innerHTML = W.map(x => `<p class="mx-warn">${esc(x)}</p>`).join("");
    return w;
  };
  const aiBox = document.getElementById("mxair"), aiBtn = document.getElementById("mxai");
  const showAi = () => { if (!aiBox) return; const a = load().ai; aiBox.innerHTML = a && a.for === ta.value && a.r ? aiView(a.r) : ""; };
  ta.oninput = () => { upd(); showAi(); }; upd(); showAi();
  if (aiBtn) aiBtn.onclick = async () => {
    const text = ta.value.trim(), w = words(text);
    if (w < 20) { C.toast("Kamida 20 so'z yozing", null, null, { type: "info", sub: "Hozir " + w + " so'z" }); return; }
    aiBtn.disabled = true; aiBtn.textContent = "Tekshirilmoqda…"; aiBtn.setAttribute("aria-busy", "true");
    aiBox.innerHTML = `<section class="card mx-ai"><div class="sk"></div><div class="sk" style="width:72%"></div><div class="sk" style="width:84%"></div></section>`;
    const sent = ta.value;
    try {
      const x = await C.aiAsk({ mode: "insho", answer: text });
      // A broken reply must not read as «no mistakes».
      const steps = x && Array.isArray(x.qadamlar) ? x.qadamlar.filter(q => q && (q.togri || q.nega)) : null;
      if (!steps || (x.qadamlar.length && !steps.length) || !TAL.every(([k]) => x.talablar && typeof x.talablar[k] === "boolean")) throw { code: "empty" };
      const rv = { izoh: x.izoh || "", talablar: x.talablar, qadamlar: steps, tuzatilgan: x.tuzatilgan || "" };
      // The essay may have changed meanwhile (here, on a reopened page or another device): never write the sent text back over it.
      const d = load(), same = d.essay === sent;
      // eUp stays: the text was not edited, and a newer essay from another device must still win the merge.
      if (same) { d.ai = { for: sent, t: Date.now(), r: rv }; clearTimeout(SAVE_T); store(); }
      const box = document.getElementById("mxair"), cur = document.getElementById("mxess");
      if (box && cur && cur.value === sent) box.innerHTML = aiView(rv);
      else if (aiBox.isConnected) aiBox.innerHTML = `<p class="mx-warn">Tekshiruv paytida insho o'zgardi. Bu natija oldingi matn uchun.</p>` + aiView(rv);
    } catch (e) { if (aiBox.isConnected) aiBox.innerHTML = ""; C.toast(C.aiErr(e.code), null, null, { type: "err" }); }
    finally { if (aiBtn.isConnected) { aiBtn.disabled = false; aiBtn.removeAttribute("aria-busy"); aiBtn.innerHTML = (C.ICON.spark || "") + "Qayta tekshirish"; } }
  };
  C.app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { ta.value = (ta.value.trim() + " " + TPL[+b.dataset.t]).trim(); upd(); showAi(); ta.focus(); });
  const fin = () => { stopTick(); if (r.chain) { r.res = { title: "Natija", rows: r.all.flatMap(x => x.rows), secs: r.all, essay: words(ta.value) }; r.step = "result"; result(); window.scrollTo(0, 0); } };
  document.getElementById("mxwd").onclick = () => { const w = upd(); clearTimeout(SAVE_T); store(); if (r.chain) fin(); else C.toast(w >= 40 ? "Saqlandi · " + w + " so'z" : "Saqlandi · yana " + (40 - w) + " so'z kerak", null, null, { type: w >= 40 ? "ok" : "info" }); };
  if (timed) { bindPause(); runTick(() => { if (r.chain) fin(); }); }
}

/* ---------- result ---------- */
function result() {
  stopTick();
  const r = RUN, res = r.res, esc = C.esc, rows = res.rows, ok = rows.filter(x => x.ok).length, wrong = rows.filter(x => !x.ok), dr = wrong.filter(x => canDrill(x.it));
  const tot = res.secs ? res.secs.reduce((a, x) => a + x.sc, 0) : 0, maxAll = res.secs ? res.secs.reduce((a, x) => a + x.s.max, 0) : 0;
  const head = res.practice
    ? `<span class="mx-k">Xatolar ustida ishlash</span><p class="mx-score">${ok}<small> / ${rows.length}</small></p><p class="muted">${wrong.length ? "Hali xato bo'lganlarini yana ishlash mumkin." : "Hammasi to'g'ri."}</p>`
    : `<span class="mx-k">${esc(res.title)}</span><p class="mx-score">${fmt(tot)}<small> / ${maxAll} ball${res.secs.length > 1 ? " + Writing" : ""}</small></p><p class="muted">${ok} / ${rows.length} ta to'g'ri javob${res.essay != null ? ` · insho ${res.essay} so'z` : ""}</p>`;
  C.app.innerHTML = `${C.nav("#mock", "Mock Exam", res.title)}<div class="stack">
    <section class="hero mx-intro">${head}
      ${!res.practice && res.secs.length > 1 ? res.secs.map(x => `<div class="mx-bar"><div class="l"><span>${x.s.n}</span><b>${fmt(x.sc)} / ${x.s.max}</b></div><div class="mx-m"><i style="width:${x.sc / x.s.max * 100}%"></i></div></div>`).join("") : ""}
    </section>
    <div class="mx-acts">${dr.length && !res.drilled ? `<button type="button" class="btn" id="mxredo">Xatolarni mustahkamlash · ${dr.length} ta</button>` : ""}${res.essay != null && C.aiOn() ? `<button type="button" class="btn ghost" id="mxessai">Inshoni AI bilan tekshirish</button>` : ""}<a class="btn ghost" href="#mock">Mock Exam</a></div>
    ${res.practice ? "" : mistakes(rows)}
    <details class="mx-pass mx-all"${wrong.length ? "" : " open"}><summary>Barcha javoblar · ${rows.length} ta</summary><div class="mx-rev">${rows.map(x => `<div class="r"><span lang="en">${esc(x.it.q ? x.it.q.replace(/___/g, "…") : x.it.w.join(" / "))}</span>${x.ok ? `<span class="c" lang="en">✓ ${esc(disp(x.it))}</span>` : `<span><s lang="en">${esc(x.a || "javob yo'q")}</s> → <span class="c" lang="en">${esc(disp(x.it))}</span></span>`}</div>`).join("")}</div></details>
  </div>`;
  const ea = document.getElementById("mxessai"); if (ea) ea.onclick = () => { start(3, false); };
  const rd = document.getElementById("mxredo");
  if (rd) rd.onclick = () => startDrill(wrong, "result");
}

window.MOCK = {
  init(ctx) { C = ctx; },
  card, bindCard, cover, page, stop: stopTick,
  _test: { ITEMS, SECS, correct, nrm, BANK }
};
})();
