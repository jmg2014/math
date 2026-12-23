/* Saved progress for the whole app (kept in this browser, on this device).
   - "ttt-v1": the Times Tables page (same format as before, so old progress still works)
   - "y4-v1":  every other topic: one record per skill */
(function(){
"use strict";
const Y4 = window.Y4 = window.Y4 || {};
Y4.TOPICS = Y4.TOPICS || [];          // each topic's skills.js adds itself here
const KEY = "y4-v1", TT = "ttt-v1";

function read(k){ try { return JSON.parse(localStorage.getItem(k) || "null"); } catch(e){ return null; } }
function write(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
function blank(){ return { skills:{}, sound:null, days:{}, daily:{ last:null, streak:0, best:0 } }; }
/* Everything read from storage or a backup file is rebuilt here from known fields and types only.
   The pages put these values straight into their HTML, so text from a tampered file must never get through.
   When you save a new field, add it here too, or it is dropped the next time the app is opened. */
const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
const num = (v, max = 1e12) => typeof v === "number" && v >= 0 ? Math.min(Math.round(v), max) : 0;
const level = (v, max) => Math.max(1, num(v, max));
const last = v => v === 0 || v === 1 ? v : null;
const DATE = /^\d{4}-\d\d-\d\d$/, date = v => typeof v === "string" && DATE.test(v) ? v : null;
const list = v => Array.isArray(v) ? v : [];
function mapOf(o, key, fn){
  const out = {};
  if (isObj(o)) for (const [k, v] of Object.entries(o)) if (key.test(k) && isObj(v)) out[k] = fn(v);
  return out;
}
const cleanFact = f => ({ seen:num(f.seen), correct:num(f.correct), streak:num(f.streak), last:last(f.last) });
const cleanHistory = h => list(h).filter(isObj).slice(-60)
  .map(x => ({ date:String(x.date || "").replace(/[<>"'&`]/g, "").slice(0, 40), score:num(x.score) }));
function cleanTT(t){
  if (!isObj(t)) return null;
  const mock = isObj(t.mock) ? t.mock : {}, clock = isObj(t.clock) ? t.clock : {}, streak = isObj(t.streak) ? t.streak : {};
  const out = {
    facts:mapOf(t.facts, /^\d{1,2}x\d{1,2}$/, f => Object.assign(cleanFact(f), { times:list(f.times).slice(-5).map(x => num(x)) })),
    dfacts:mapOf(t.dfacts, /^\d{1,3}\/\d{1,2}$/, cleanFact),
    tables:mapOf(t.tables, /^\d{1,2}$/, x => ({ level:level(x.level, 4), star:x.star === true })),
    mock:{ best:typeof mock.best === "number" ? num(mock.best, 25) : null, history:cleanHistory(mock.history) },
    clock:{ best:num(clock.best), history:cleanHistory(clock.history) },
    streak:{ best:num(streak.best) }
  };
  if (typeof t.sound === "boolean") out.sound = t.sound;
  return out;
}
function cleanSkill(s){
  const out = { level:level(s.level, 3), star:s.star === true, seen:num(s.seen), correct:num(s.correct), streak:num(s.streak), last:last(s.last), lastDate:date(s.lastDate) };
  if (s.learnSeen === true) out.learnSeen = true;
  if (typeof s.mixLv === "number"){ out.mixLv = level(s.mixLv, 3); out.mixRun = num(s.mixRun); }
  return out;
}
function cleanY4(d){
  if (!isObj(d)) return blank();
  const daily = isObj(d.daily) ? d.daily : {};
  return {
    skills:mapOf(d.skills, /^[a-z]+-[a-z0-9]+$/, cleanSkill),
    sound:typeof d.sound === "boolean" ? d.sound : null,
    days:mapOf(d.days, DATE, x => ({ n:num(x.n), ok:num(x.ok), ms:num(x.ms) })),
    daily:{ last:date(daily.last), streak:num(daily.streak), best:num(daily.best) }
  };
}
const readTT = () => cleanTT(read(TT));
let data = cleanY4(read(KEY));

/* The browser can keep an old page in memory (Back button) or have the app open in two tabs. Without this, the old
   page's next save would wipe out what was done since. So: load again when the saved progress changed elsewhere. */
const raw = () => { try { return localStorage.getItem(KEY) + "|" + localStorage.getItem(TT); } catch(e){ return ""; } };
let known = raw();
const listeners = [];
function refresh(){
  const now = raw();
  if (now === known) return;
  known = now; data = cleanY4(read(KEY));
  listeners.forEach(fn => fn());
}
window.addEventListener("storage", refresh);                                 // saved in another tab
window.addEventListener("pageshow", e => { if (e.persisted) refresh(); });   // came back with the Back button
document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;   // local date
const today = () => dayKey(new Date());

const P = Y4.prog = {
  save(){ write(KEY, data); known = raw(); },
  onChange(fn){ listeners.push(fn); },                // called when progress was changed by another page or tab
  get sound(){
    if (typeof data.sound === "boolean") return data.sound;
    const t = readTT(); return !(t && t.sound === false);   // follow the old Times Tables setting
  },
  set sound(v){ data.sound = !!v; P.save(); },

  /* one record per skill: level unlocked (1–3), star when level 3 is passed, and answer history */
  skill(id){
    return data.skills[id] || (data.skills[id] = { level:1, star:false, seen:0, correct:0, streak:0, last:null, lastDate:null });
  },
  peek(id){ return data.skills[id] || null; },
  record(id, ok, ms){
    const s = P.skill(id);
    s.seen++; s.last = ok ? 1 : 0; s.lastDate = today();
    if (ok){ s.correct++; s.streak++; } else s.streak = 0;
    P.logDay(ok, ms);                                  // saves too
  },
  /* answers per day, for the grown-ups' view: { "2026-11-15": { n, ok, ms } } */
  logDay(ok, ms){
    const d = data.days[today()] || (data.days[today()] = { n:0, ok:0, ms:0 });
    d.n++; if (ok) d.ok++; d.ms += Math.min(ms || 0, 60000);     // cap: a question left open doesn't count as an hour
    const keys = Object.keys(data.days).sort();
    while (keys.length > 120) delete data.days[keys.shift()];
    P.save();
  },
  get days(){ return data.days; },
  /* a times tables fact answered outside the Times Tables page (same rules as that page) */
  recordFact(a, b, ok, ms){
    const t = readTT() || { facts:{}, tables:{}, mock:{ best:null, history:[] }, clock:{ best:0, history:[] }, streak:{ best:0 } };
    const k = a <= b ? a + "x" + b : b + "x" + a;
    const f = t.facts[k] || (t.facts[k] = { seen:0, correct:0, streak:0, last:null, times:[] });
    f.seen++; f.last = ok ? 1 : 0;
    if (ok){ f.correct++; if (ms <= 6000) f.streak++; } else f.streak = 0;
    f.times.push(Math.round(ms)); if (f.times.length > 5) f.times.shift();
    write(TT, t);
    P.logDay(ok, ms);
  },
  /* a division fact, e.g. 56 ÷ 7, for the ÷ grid on the Times Tables page: { "56/7": {seen, correct, streak, last} }.
     Not timed like the check, so up to 10 seconds still counts towards "mastered". (The answer is logged by record().) */
  recordDivFact(dividend, divisor, ok, ms){
    const t = readTT() || { facts:{}, tables:{}, mock:{ best:null, history:[] }, clock:{ best:0, history:[] }, streak:{ best:0 } };
    const d = t.dfacts || (t.dfacts = {}), k = dividend + "/" + divisor;
    const f = d[k] || (d[k] = { seen:0, correct:0, streak:0, last:null });
    f.seen++; f.last = ok ? 1 : 0;
    if (ok){ f.correct++; if (ms <= 10000) f.streak++; } else f.streak = 0;
    write(TT, t);
  },
  /* Levels can also move on in the daily mix: 4 right in a row at a skill's current level unlocks the next level,
     and 6 right in a row at level 3 earns the ⭐. Returns a message when something is unlocked, otherwise null. */
  mixProgress(id, lv, ok, name){
    const s = P.skill(id);
    if (s.mixLv !== s.level){ s.mixLv = s.level; s.mixRun = 0; }      // a new level (maybe from a topic page): start counting again
    if (lv !== s.level || s.star && s.level === 3) return null;        // only questions at the skill's current level count
    s.mixRun = ok ? (s.mixRun || 0) + 1 : 0;
    let msg = null;
    if (s.level < 3 && s.mixRun >= 4){ s.level++; s.mixLv = s.level; s.mixRun = 0; msg = `🔓 ${name}: level ${s.level} unlocked!`; }
    else if (s.level === 3 && !s.star && s.mixRun >= 6){ s.star = true; s.mixRun = 0; msg = `⭐ ${name} mastered!`; }
    P.save();
    return msg;
  },
  /* the daily mix streak: days in a row with a finished daily mix */
  get daily(){ return data.daily; },
  dailyDone(){
    const d = data.daily, t = today(), y = P.yesterday();
    if (d.last === t) return false;                   // already done today
    d.streak = d.last === y ? d.streak + 1 : 1;
    d.best = Math.max(d.best || 0, d.streak); d.last = t;
    P.save();
    return true;
  },
  today,
  yesterday(){ const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); },   // not "24 hours ago": some days have 25 hours
  dayKey,
  topicStars(topic){ return topic.skills.filter(s => { const r = P.peek(s.id); return r && r.star; }).length; },

  /* Times Tables data (read by the main page) */
  timesTables(){ return readTT(); },

  /* one backup file for everything */
  backup(){ return { app:"year4-maths", version:2, savedAt:new Date().toISOString(), timesTables:readTT(), year4:data }; },
  restore(obj){
    if (obj && obj.app === "year4-maths"){
      if (!isObj(obj.timesTables) && !isObj(obj.year4)) throw new Error("not a backup");
      if (isObj(obj.timesTables)) write(TT, cleanTT(obj.timesTables));
      if (isObj(obj.year4)){ data = cleanY4(obj.year4); P.save(); }
      return;
    }
    const d = obj && obj.data ? obj.data : obj;             // an older Times Tables backup file
    if (!isObj(d) || !isObj(d.facts) || !isObj(d.tables)) throw new Error("not a backup");
    write(TT, cleanTT(d));
  },
  resetAll(){ data = blank(); P.save(); try { localStorage.removeItem(TT); } catch(e){} }
};
})();
