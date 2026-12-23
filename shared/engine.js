/* Question engine shared by every page: play screen, keypads, timer, sound, results.
   Load after progress.js.

   A question is an object:
     text      what is asked (HTML allowed)
     picture   optional HTML/SVG shown above it
     input     "number" (default) | "fraction" | "choice" |
               "column" (a number typed into a column sum from Y4.draw.column, ones first) |
               "decimal" (a number with a decimal point key; 3.2 and 3.20 both count) |
               "time" (a time like 7:45 with a colon key; answer is {h, m}; any12:true also accepts 19:45) |
               "tap" (tap one [data-tap] part of the picture; answer is its data-tap value) |
               "cells" (tap [data-cell] squares on and off, then "Check"; answer is the list of data-cell values) |
               "bars" (tap a [data-col][data-h] part of a chart to set that column's height, then "Check";
                       answer is { column: height }, see Y4.draw.makeChart)
     answer    number, {n, d} for fractions, or the right choice text
     choices   list of texts, for input "choice"
     check     optional function(given) → true/false, to accept more than one answer
     maxLen    longest number that can be typed (default 3, or 6 for decimals)
     prefix, suffix   shown around the typed answer, e.g. "£" or "p"
     neg       true to show a "minus" key, for negative answers
     explain   HTML shown when the answer is wrong
     solution  short text for the "to practise" list on the results screen
     tag       optional: shown after the title in the top bar
     help      optional function → HTML explaining the words and method (a skill's learn()); shows a 📖 button.
               helpTitle is the overlay's heading. Opening help before answering sets q.helped = true, so pages can
               leave that answer out of the score (it is still recorded as practice).
*/
(function(){
"use strict";
const Y4 = window.Y4 = window.Y4 || {};
const $ = Y4.$ = s => document.querySelector(s);

/* ---------- helpers ---------- */
Y4.shuffle = arr => { for (let i = arr.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
Y4.pick = arr => arr[Math.floor(Math.random() * arr.length)];
Y4.rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
Y4.weightedPick = function(items, weights, n){
  const it = items.slice(), w = weights.slice(), out = [];
  while (out.length < n && it.length){
    const tot = w.reduce((s,x) => s + x, 0);
    let r = Math.random() * tot, i = 0;
    while (i < w.length - 1 && r >= w[i]){ r -= w[i]; i++; }
    out.push(it[i]); it.splice(i,1); w.splice(i,1);
  }
  return out;
};
Y4.frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
Y4.show = function(id){
  if (id !== "play"){ document.body.classList.remove("exam", "practice", "loading"); if (Y4.closeHelp) Y4.closeHelp(); }
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
  window.scrollTo(0,0);
};

/* ---------- sound & confetti ---------- */
let actx = null;
function tone(freqs){
  if (!Y4.prog.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime;
    freqs.forEach((f,i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = t0 + i * .1;
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.25, t + .015);
      g.gain.exponentialRampToValueAtTime(.0001, t + .2);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .22);
    });
  } catch(e){}
}
const goodSound = () => tone([660, 880]);
const badSound  = () => tone([300, 220]);
const winSound  = () => tone([523, 659, 784, 1047]);
function confetti(){
  const box = document.createElement("div"); box.className = "confetti";
  const em = ["⭐","🎉","✨","🌟","🎊"];
  for (let i = 0; i < 40; i++){
    const s = document.createElement("span");
    s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDelay = Math.random() * .8 + "s";
    s.style.fontSize = (18 + Math.random() * 22) + "px";
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}
Y4.sound = { good:goodSound, bad:badSound, win:winSound };
Y4.confetti = confetti;

/* ---------- play & results screens (added to every page) ---------- */
document.body.insertAdjacentHTML("beforeend", `
<section id="play" class="screen">
  <div class="playtop">
    <button id="quitBtn" class="ghost">✕ Stop</button>
    <button id="helpBtn" class="ghost" aria-label="Help: what the words mean" style="display:none">📖</button>
    <span id="practiceBadge">practice</span>
    <span id="playTitle"></span>
    <span id="timeLeft">Time left: <b id="timeLeftN"></b></span>
    <span id="progress"></span>
  </div>
  <div class="timer" id="timerWrap"><div id="timerBar"></div></div>
  <p id="loadingMsg"></p>
  <div class="playbody">
    <div class="qside">
      <div id="qpic" class="qpic"></div>
      <div id="qtext" class="q"></div>
      <div id="answer" class="answer"></div>
      <div id="feedback" class="feedback"></div>
      <div id="cont"></div>
    </div>
    <div class="pad" id="pad">
      <button data-k="1">1</button><button data-k="2">2</button><button data-k="3">3</button>
      <button data-k="4">4</button><button data-k="5">5</button><button data-k="6">6</button>
      <button data-k="7">7</button><button data-k="8">8</button><button data-k="9">9</button>
      <button data-k="del" class="del" aria-label="Delete">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok" aria-label="Enter">Enter</button>
      <button data-k="next" id="nextKey" class="wide"></button>
    </div>
    <div class="choices" id="choices"></div>
  </div>
</section>
<section id="results" class="screen">
  <div class="res">
    <h1 id="resTitle"></h1>
    <div id="resScore" class="bigscore"></div>
    <p id="resMsg" style="font-size:1.2rem"></p>
    <div id="resList"></div>
    <div id="resButtons" class="btnrow"></div>
  </div>
</section>
<div id="helpPop" class="helppop" hidden role="dialog" aria-modal="true" aria-labelledby="helpTitle">
  <div class="helpbox">
    <div class="helphead"><h2 id="helpTitle"></h2><button id="helpClose" class="ghost" aria-label="Close">✕</button></div>
    <div id="helpBody" class="learn"></div>
    <div class="helpfoot"><button id="helpDone" class="btn primary"></button></div>
  </div>
</div>`);

/* ---------- help overlay: explains a skill's words, from the topic page or during a question ----------
   Y4.showHelp(title, html, { done:"Got it ▶", onClose }) · Y4.closeHelp() closes without calling onClose */
let helpClose = null;
const helpIsOpen = () => !$("#helpPop").hidden;
Y4.showHelp = function(title, html, o){
  o = o || {};
  $("#helpTitle").textContent = title;
  $("#helpBody").innerHTML = html;
  $("#helpDone").textContent = o.done || "Back ▶";
  helpClose = o.onClose || null;
  $("#helpPop").hidden = false;
  $("#helpPop").scrollTop = 0;
};
Y4.closeHelp = function(byUser){
  if (!helpIsOpen()) return;
  $("#helpPop").hidden = true;
  $("#helpBody").innerHTML = "";
  if (S && S.helpAt){ S.start += performance.now() - S.helpAt; S.helpAt = null; }   // time spent reading doesn't count
  const fn = helpClose; helpClose = null;
  if (byUser && fn) fn();
  else if (byUser && S && S.held){ S.held = false; nextQuestion(); }   // the next question waited for the help to close
};
/* a skill's help, marking that it has been seen (so its explanation isn't opened automatically again) */
/* building blocks for a skill's learn(): a section with a heading, text and pictures; a captioned picture;
   (cls "wide" for a full-width picture such as a number line or a chart); a grid of cards [picture, name, text]
   (cls "three" for 3 across); BREAK starts a new row of pictures */
Y4.learn = {
  sec:(title, text, pics) => `<section class="learn-sec"><h3>${title}</h3>${text ? `<p>${text}</p>` : ""}${pics ? `<div class="learn-pics">${pics}</div>` : ""}</section>`,
  fig:(pic, cap, cls) => `<figure class="learn-pic ${cls || ""}">${pic}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`,
  cards:(list, cls) => `<div class="learn-cards ${cls || ""}">${list.map(([pic, name, text]) => `<div class="learn-card">${pic || ""}<b>${name}</b><small>${text}</small></div>`).join("")}</div>`,
  BREAK:`<div class="learn-break"></div>`
};
Y4.helpFor = skill => () => { const r = Y4.prog.skill(skill.id); if (!r.learnSeen){ r.learnSeen = true; Y4.prog.save(); } return skill.learn(); };

Y4.showResults = function(o){
  $("#resTitle").textContent = o.title;
  $("#resScore").textContent = o.score;
  $("#resMsg").textContent = o.msg;
  const seen = new Set();
  const missed = o.missed.filter(r => { const k = r.q.key || r.q.text; if (seen.has(k)) return false; seen.add(k); return true; });
  $("#resList").innerHTML = missed.length
    ? `<h3>${o.missedTitle || "To practise"}</h3><div class="chips">${missed.map(r =>
        `<span class="chip"><b>${r.q.solution}</b><small>${r.givenText === null ? "no answer" : "you said " + r.givenText}</small></span>`).join("")}</div>`
    : "";
  const box = $("#resButtons"); box.innerHTML = "";
  o.buttons.forEach(([label, fn, cls]) => {
    const b = document.createElement("button");
    b.textContent = label; b.className = "btn " + (cls || ""); b.onclick = fn;
    box.appendChild(b);
  });
  Y4.show("results");
  if (o.celebrate){ confetti(); winSound(); }
};

/* ---------- question engine ----------
   startSession(cfg) options:
     title, questions[], gen(prev, i) to make questions without end,
     limit (ms per question), total (ms for the whole round), feedback (show right/wrong),
     exam/practice (Mock Check look), noRecord, requeue + maxQ (wrong ones come back),
     waitOnWrong (wait for "Next" after a wrong answer), stopOnWrong, okDelay, badDelay,
     countdown + intro, onAnswer(q, ok, ms, given), onFinish(results) */
let S = null, sid = 0;
const inputOf = q => (q && q.input) || "number";
function later(fn, ms){ const id = S && S.id; setTimeout(() => { if (S && S.id === id) fn(); }, ms); }
function stopSession(){ if (Y4.closeHelp) Y4.closeHelp(); if (S){ if (S.raf) cancelAnimationFrame(S.raf); if (S.raf2) cancelAnimationFrame(S.raf2); } S = null; }
function finishSession(){ const s = S; stopSession(); s.onFinish(s.results); }
function updateProgress(){
  let t;
  if (S.total) t = `⏱ ${Math.max(0, Math.ceil((S.end - performance.now()) / 1000))}s · ✓ ${S.right}`;
  else if (S.stopOnWrong) t = `🔥 ${S.right}`;
  else t = `${S.i + 1} / ${S.questions.length}`;
  $("#progress").textContent = t;
}
function begin(){
  if (S.total){                // one clock for the whole round (Beat the Clock)
    S.end = performance.now() + S.total;
    const id = S.id;
    const loop = () => {
      if (!S || S.id !== id) return;
      const rem = S.end - performance.now();
      setBar(Math.max(0, rem / S.total)); updateProgress();
      if (rem > 0) S.raf2 = requestAnimationFrame(loop);
    };
    S.raf2 = requestAnimationFrame(loop);
    later(finishSession, S.total);
  }
  nextQuestion();
}
function setBar(frac){
  const bar = $("#timerBar");
  bar.style.width = (frac * 100) + "%";
  bar.className = frac < .25 ? "low" : frac < .5 ? "mid" : "";
}
function renderAnswer(){
  const el = $("#answer"), q = S.questions[S.i];
  el.classList.remove("wrong");
  if (inputOf(q) === "fraction"){
    el.classList.add("fracbox");
    el.innerHTML = `<span class="frac"><span data-part="n" class="${S.part === "n" ? "on" : ""}">${S.fn || "&nbsp;"}</span><i></i>` +
                   `<span data-part="d" class="${S.part === "d" ? "on" : ""}">${S.fd || "&nbsp;"}</span></span>`;
    $("#nextKey").textContent = S.part === "n" ? "Bottom number ⬇" : "⬆ Top number";
  } else if (inputOf(q) === "column"){            // digits fill the answer row of the sum, from the right
    const cells = [...document.querySelectorAll("#qpic .colans span")], a = S.answer;
    cells.forEach((c, i) => {
      const j = cells.length - 1 - i;                 // position counted from the right
      c.textContent = j < a.length ? a[a.length - 1 - j] : "";
      c.classList.toggle("cur", j === a.length && a.length < (q.maxLen || 3));
    });
    const row = document.querySelector("#qpic .colans");
    if (row) row.classList.remove("wrong");
  } else {
    el.classList.remove("fracbox");
    const typed = (S.neg ? "−" : "") + S.answer, pre = q.prefix || "", suf = q.suffix || "";
    el.textContent = typed || pre || suf ? pre + typed + suf : " ";
    $("#nextKey").textContent = inputOf(q) === "decimal" ? "Decimal point ." : inputOf(q) === "time" ? "Colon :" : S.neg ? "Make it positive +" : "Make it negative −";
  }
}
function startSession(cfg){
  stopSession();
  S = Object.assign({ i:0, right:0, results:[], answer:"", fn:"", fd:"", part:"n", busy:true, id:++sid }, cfg);
  Y4.show("play");
  document.body.classList.toggle("exam", !!cfg.exam);
  document.body.classList.toggle("practice", !!cfg.practice);
  document.body.classList.remove("loading");
  $("#timeLeftN").textContent = cfg.limit ? cfg.limit / 1000 : "";
  $("#playTitle").textContent = cfg.title;
  $("#timerWrap").style.display = (cfg.limit || cfg.total) ? "" : "none";
  setBar(1);
  $("#feedback").textContent = ""; $("#feedback").className = "feedback";
  $("#cont").innerHTML = ""; $("#qpic").innerHTML = "";
  $("#qtext").classList.remove("long");
  $("#pad").style.display = ""; $("#nextKey").style.display = "none"; $("#choices").style.display = "none";
  $("#helpBtn").style.display = "none";
  if (cfg.countdown){
    $("#progress").textContent = "";
    $("#answer").style.visibility = "hidden";
    let n = 3;
    const tick = () => {
      if (n === 0){ begin(); return; }
      $("#qtext").textContent = n;
      $("#feedback").textContent = cfg.intro || `${cfg.questions.length} questions · ${cfg.limit / 1000} seconds each`;
      n--; later(tick, 1000);
    };
    tick();
  } else begin();
}
function nextQuestion(){
  if (S.gen && S.i >= S.questions.length) S.questions.push(S.gen(S.questions[S.i - 1], S.i));
  if (S.i >= S.questions.length){ finishSession(); return; }
  const q = S.questions[S.i];
  if (S.exam && !S.loaded){    // "Question 5…" screen for 3 seconds, like the official check
    S.busy = true; S.loaded = true;
    document.body.classList.add("loading");
    $("#loadingMsg").textContent = `${S.practice ? "Practice question" : "Question"} ${S.i + 1}…`;
    later(nextQuestion, 3000);
    return;
  }
  S.loaded = false;
  document.body.classList.remove("loading");
  $("#playTitle").textContent = q.tag ? `${S.title} · ${q.tag}` : S.title;   // e.g. which skill a daily mix question is from
  updateProgress();
  const mode = inputOf(q), qt = $("#qtext");
  qt.innerHTML = q.text || "";
  qt.classList.toggle("long", !!(q.long || qt.textContent.length > 16 || /[a-z]{3}/.test(qt.textContent)));   // words, not a sum
  $("#qpic").innerHTML = q.picture || "";
  $("#helpBtn").style.display = q.help ? "" : "none";
  S.answer = ""; S.fn = ""; S.fd = ""; S.part = "n"; S.neg = false; S.choice = undefined; S.cells = new Set(); S.bars = {};
  const ans = $("#answer");
  ans.style.visibility = "visible";
  const noPad = mode === "choice" || mode === "tap" || mode === "cells" || mode === "bars";
  ans.style.display = noPad || mode === "column" ? "none" : "";
  $("#pad").style.display = noPad ? "none" : "";
  $("#nextKey").style.display = mode === "fraction" || mode === "decimal" || mode === "time" || (mode === "number" && q.neg) ? "" : "none";
  const ch = $("#choices");
  ch.style.display = mode === "choice" || mode === "cells" || mode === "bars" ? "" : "none";
  ch.innerHTML = mode === "choice" ? q.choices.map((c,i) => `<button class="choice" data-c="${i}">${c}</button>`).join("")
               : mode === "cells" || mode === "bars" ? `<button class="choice check" data-check>Check ✓</button>` : "";
  renderAnswer();
  $("#feedback").textContent = ""; $("#feedback").className = "feedback";
  $("#cont").innerHTML = "";
  fitPicture();
  S.busy = false;
  S.start = performance.now();
  if (S.limit){
    setBar(1);
    const id = S.id, qi = S.i;
    const live = () => S && S.id === id && S.i === qi && !S.busy;
    const loop = () => {
      if (!live()) return;
      const left = S.limit - (performance.now() - S.start);
      setBar(Math.max(0, left / S.limit));
      $("#timeLeftN").textContent = Math.max(0, Math.ceil(left / 1000));
      S.raf = requestAnimationFrame(loop);
    };
    S.raf = requestAnimationFrame(loop);
    // time's up: whatever is typed counts, like the real check
    setTimeout(() => { if (live()) submit(); }, S.limit);
  }
}
/* On upright screens the answer buttons are under the picture: make the picture smaller if they don't fit */
function fitPicture(){
  const pic = $("#qpic"), st = pic.style;
  st.width = st.zoom = st.margin = "";
  if (!pic.firstChild || getComputedStyle($(".playbody")).display === "grid") return;
  const buttons = [...document.querySelectorAll("#pad button, #choices button")].filter(b => b.offsetParent);
  if (!buttons.length) return;
  const over = Math.max(...buttons.map(b => b.getBoundingClientRect().bottom)) + window.scrollY + 8 - window.innerHeight;
  const r = pic.getBoundingClientRect();
  if (over <= 0 || !r.height) return;
  st.width = r.width + "px"; st.margin = "0 auto 10px";        // same layout, only smaller
  st.zoom = Math.max(.5, (r.height - over) / r.height);
}
window.addEventListener("resize", () => { if (S && !S.busy) fitPicture(); });   // e.g. the tablet was turned
function readGiven(q){
  const m = inputOf(q);
  if (m === "fraction"){
    if (S.fn === "" && S.fd === "") return null;
    return { n: S.fn === "" ? null : +S.fn, d: S.fd === "" ? null : +S.fd };
  }
  if (m === "choice" || m === "tap") return S.choice === undefined ? null : S.choice;
  if (m === "cells") return [...S.cells].sort();
  if (m === "bars"){                                  // every column that can be drawn, 0 if not touched
    const out = {};
    document.querySelectorAll("#qpic [data-col]").forEach(e => { out[e.dataset.col] = S.bars[e.dataset.col] || 0; });
    return out;
  }
  if (m === "time") return readTime(S.answer);
  if (S.answer === "" || S.answer === "0.") return null;
  const v = m === "decimal" ? parseFloat(S.answer) : parseInt(S.answer, 10);
  return S.neg && v !== 0 ? -v : v;
}
/* "7:45", "745" or "1530" → {h, m}; a bad time (like 7:75) → {bad:true} */
function readTime(t){
  if (t === "" || t === ":") return null;
  let h, m;
  if (t.includes(":")){ const [a, b] = t.split(":"); h = +a; m = b === "" ? 0 : +b; if (b.length === 1) m = +b; }
  else if (t.length <= 2){ h = +t; m = 0; }
  else { h = +t.slice(0, -2); m = +t.slice(-2); }
  if (!(m >= 0 && m < 60 && h >= 0 && h < 24)) return { bad:true, text:t };
  return { h, m };
}
Y4.timeText = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
function givenText(q, g){
  if (g === null) return null;
  if (inputOf(q) === "time") return g.bad ? g.text : Y4.timeText(g.h, g.m);
  if (inputOf(q) === "cells") return `${g.length} square${g.length === 1 ? "" : "s"} coloured`;
  if (inputOf(q) === "bars") return Object.entries(g).map(([c, h]) => `${c} ${h * (q.unit || 1)}`).join(", ");
  if (inputOf(q) === "tap") return q.tapText ? q.tapText(g) : String(g);
  if (inputOf(q) === "fraction") return `${g.n === null ? "?" : g.n}/${g.d === null ? "?" : g.d}`;
  const shown = q.prefix === "£" ? g.toFixed(2) : String(g).replace("-", "−");
  return (q.prefix || "") + shown + (q.suffix || "");
}
function isRight(q, g){
  if (g === null) return false;
  if (q.check) return !!q.check(g);
  if (inputOf(q) === "fraction")   // any equal fraction counts (2/4 = 1/2)
    return g.n !== null && !!g.d && g.n * q.answer.d === g.d * q.answer.n;
  if (inputOf(q) === "decimal") return Math.abs(g - q.answer) < 1e-6;
  if (inputOf(q) === "cells") return g.length === q.answer.length && q.answer.every(k => S.cells.has(k));
  if (inputOf(q) === "bars") return Object.keys(q.answer).every(c => g[c] === q.answer[c]);
  if (inputOf(q) === "time") return !g.bad && g.m === q.answer.m && (q.any12 ? g.h % 12 === q.answer.h % 12 : g.h === q.answer.h);
  return g === q.answer;
}
function submit(){
  if (!S || S.busy) return;
  S.busy = true;
  if (S.raf) cancelAnimationFrame(S.raf);
  const q = S.questions[S.i];
  const ms = performance.now() - S.start;
  const given = readGiven(q);
  const ok = isRight(q, given);
  const timedOut = !!S.limit && ms >= S.limit;
  if (S.onAnswer && !S.noRecord) S.onAnswer(q, ok, ms, given);
  if (ok) S.right++;
  S.results.push({ q, given, givenText:givenText(q, given), ok, ms });

  if (!S.feedback){            // Mock Check: no feedback, 3-second pause like the real thing
    $("#qtext").textContent = "";
    $("#answer").style.visibility = "hidden";
    setBar(1); $("#timeLeftN").textContent = S.limit / 1000;
    S.i++;
    if (S.exam) nextQuestion(); else later(nextQuestion, S.pause || 3000);
    return;
  }
  if (inputOf(q) === "tap"){                       // show the right place, and the wrong tap
    document.querySelectorAll("#qpic [data-tap]").forEach(t => {
      if (t.dataset.tap === String(q.answer)) t.classList.add("right");
      else if (t.dataset.tap === given) t.classList.add("wrongpick");
    });
  }
  if (inputOf(q) === "bars"){                      // outline the right height in any column that is wrong
    document.querySelectorAll("#qpic [data-col]").forEach(e => {
      const c = e.dataset.col, want = q.answer[c];
      if (want !== undefined && (S.bars[c] || 0) !== want){
        e.closest("svg").querySelectorAll(`[data-col="${c}"]`).forEach(x => x.classList.toggle("want", +x.dataset.h <= want));
        e.closest("svg").querySelectorAll(`[data-col="${c}"]`).forEach(x => x.classList.toggle("wanttop", +x.dataset.h === want));
      }
    });
    $("#choices").innerHTML = "";
  }
  if (inputOf(q) === "cells"){
    const want = new Set(q.answer);
    document.querySelectorAll("#qpic [data-cell]").forEach(c => {
      const k = c.dataset.cell, on = S.cells.has(k);
      if (want.has(k) && !on) c.classList.add("missed");
      if (!want.has(k) && on) c.classList.add("wrongpick");
    });
    $("#choices").innerHTML = "";
  }
  if (inputOf(q) === "choice"){
    document.querySelectorAll("#choices .choice").forEach(b => {
      const c = q.choices[+b.dataset.c];
      if (c === q.answer) b.classList.add("right");
      else if (c === given) b.classList.add("wrongpick");
    });
  }
  const fb = $("#feedback");
  if (ok){
    fb.textContent = Y4.pick(["✓ Correct!", "✓ Yes!", "✓ Great!", "✓ Spot on!", "✓ Super!"]) + (q.helped ? " (with 📖 help)" : "");
    fb.className = "feedback good"; goodSound();
  } else {
    fb.innerHTML = `${timedOut && given === null ? "⏰ Time's up! " : "✗ "}${q.explain}`;
    fb.className = "feedback bad"; badSound();
    $("#answer").classList.add("wrong");
    const row = document.querySelector("#qpic .colans");
    if (row){ row.classList.add("wrong"); row.querySelectorAll(".cur").forEach(c => c.classList.remove("cur")); }
    if (S.requeue && S.questions.length < S.maxQ){
      S.questions.splice(Math.min(S.questions.length, S.i + 4), 0, Object.assign({}, q, { retry:true, helped:false }));
    }
  }
  updateProgress();
  if (S.stopOnWrong && !ok){ later(finishSession, 2200); return; }
  if (S.waitOnWrong && !ok){   // give time to read the working, then tap Next
    S.waiting = true; S.waitFrom = performance.now();
    $("#cont").innerHTML = `<button class="btn primary" id="contBtn">Next ▶</button>`;
    return;
  }
  S.i++;
  // if the 📖 help was opened in this pause, don't start the next question behind it
  later(() => { if (helpIsOpen()) S.held = true; else nextQuestion(); }, ok ? (S.okDelay || 700) : (S.badDelay || 2200));
}
function proceed(){
  if (performance.now() - S.waitFrom < 500) return;   // a double tap on the answer mustn't skip the explanation
  S.waiting = false; $("#cont").innerHTML = ""; S.i++; nextQuestion();
}
function press(k){
  if (!S) return;
  if (S.waiting){ if (k === "ok") proceed(); return; }
  if (S.busy) return;
  const q = S.questions[S.i], m = inputOf(q);
  if (m === "choice" || m === "tap") return;
  if (m === "cells" || m === "bars"){ if (k === "ok") submit(); return; }
  if (m === "fraction"){
    const key = S.part === "n" ? "fn" : "fd";
    if (k === "ok"){
      if (S.fn !== "" && S.fd !== ""){ submit(); return; }
      if (S.fn !== "") S.part = "d";
    }
    else if (k === "del"){ if (S[key] === "" && S.part === "d") S.part = "n"; else S[key] = S[key].slice(0, -1); }
    else if (k === "next") S.part = S.part === "n" ? "d" : "n";
    else if (S[key].length < 2) S[key] += k;
    renderAnswer();
    return;
  }
  const col = m === "column";                       // column sums are filled in from the right
  if (k === "del") S.answer = col ? S.answer.slice(1) : S.answer.slice(0, -1);
  else if (k === "ok"){ if (S.answer !== "") submit(); return; }
  else if (k === "next"){
    if (m === "decimal"){ if (!S.answer.includes(".")) S.answer += S.answer === "" ? "0." : "."; }
    else if (m === "time"){ if (!S.answer.includes(":") && S.answer !== "") S.answer += ":"; }
    else if (q.neg) S.neg = !S.neg;
    else return;
  }
  else if (m === "time"){                          // at most 2 digits after the colon
    const after = S.answer.includes(":") ? S.answer.split(":")[1] : null;
    if (after !== null ? after.length < 2 : S.answer.length < 4) S.answer += k;
  }
  else if (S.answer.length < (q.maxLen || (m === "decimal" ? 6 : 3))) S.answer = col ? k + S.answer : S.answer + k;
  renderAnswer();
}
function choose(i){
  if (!S || S.busy) return;
  const q = S.questions[S.i];
  if (inputOf(q) !== "choice" || i < 0 || i >= q.choices.length) return;
  S.choice = q.choices[i];
  submit();
}
Y4.startSession = startSession;
Y4.stopSession = stopSession;

/* ---------- wiring ---------- */
$("#pad").addEventListener("pointerdown", e => {
  const b = e.target.closest("button[data-k]"); if (!b) return;
  e.preventDefault();
  b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120);
  press(b.dataset.k);
});
$("#choices").addEventListener("click", e => {
  const b = e.target.closest("[data-c]"); if (b) choose(+b.dataset.c);
  if (e.target.closest("[data-check]") && S && !S.busy) submit();
});
$("#qpic").addEventListener("click", e => {          // tapping the picture
  if (!S || S.busy) return;
  const q = S.questions[S.i], m = inputOf(q);
  const t = e.target.closest("[data-tap]");
  if (m === "tap" && t){ S.choice = t.dataset.tap; t.classList.add("picked"); submit(); return; }
  const c = e.target.closest("[data-cell]");
  if (m === "cells" && c){
    const k = c.dataset.cell;
    if (S.cells.has(k)) S.cells.delete(k); else S.cells.add(k);
    c.classList.toggle("on", S.cells.has(k));
  }
  const b = e.target.closest("[data-col][data-h]");
  if (m === "bars" && b){                           // set the column's height; tapping the top again lowers it by one
    const col = b.dataset.col, h = +b.dataset.h;
    S.bars[col] = S.bars[col] === h ? h - 1 : h;
    document.querySelectorAll(`#qpic [data-col="${col}"]`).forEach(x => {
      x.classList.toggle("on", +x.dataset.h <= S.bars[col]);
      x.classList.toggle("top", +x.dataset.h === S.bars[col]);
    });
  }
});
$("#answer").addEventListener("pointerdown", e => {
  const p = e.target.closest("[data-part]");
  if (p && S && !S.busy){ S.part = p.dataset.part; renderAnswer(); }
});
$("#cont").addEventListener("click", e => { if (e.target.closest("#contBtn") && S && S.waiting) proceed(); });
$("#helpBtn").addEventListener("click", () => {
  if (!S) return;
  const q = S.questions[S.busy && !S.waiting ? S.i - 1 : S.i];     // in the pause after a right answer: the one just answered
  if (!q || !q.help) return;
  if (!S.busy){ q.helped = true; S.helpAt = performance.now(); }   // asked before answering: not counted in the score
  Y4.showHelp(q.helpTitle || "📖 Help", q.help());
});
$("#helpClose").addEventListener("click", () => Y4.closeHelp(true));
$("#helpDone").addEventListener("click", () => Y4.closeHelp(true));
document.addEventListener("keydown", e => {
  if (helpIsOpen()){ if (e.key === "Escape") Y4.closeHelp(true); return; }   // keys don't reach the question behind
  if (!$("#play").classList.contains("active") || !S) return;
  const q = S.questions[S.i];
  if (!S.busy && inputOf(q) === "choice" && /^[1-9]$/.test(e.key)){ choose(+e.key - 1); return; }
  if (/^[0-9]$/.test(e.key)) press(e.key);
  else if (e.key === "Backspace"){ e.preventDefault(); press("del"); }
  else if (e.key === "Enter"){ e.preventDefault(); if (!e.repeat) press("ok"); }   // holding Enter counts once
  else if (e.key === "/" || e.key === "-" || e.key === "." || e.key === "," || e.key === ":" || e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); press("next"); }
});
$("#quitBtn").addEventListener("click", () => { stopSession(); if (Y4.onQuit) Y4.onQuit(); });

/* ---------- offline support (works on https sites such as GitHub Pages) ---------- */
Y4.registerOffline = function(path){
  if ("serviceWorker" in navigator && window.isSecureContext){
    window.addEventListener("load", () => { navigator.serviceWorker.register(path).catch(() => {}); });
  }
};
})();
