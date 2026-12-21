/* Measurement: section 5 of the curriculum. */
(function(){
"use strict";
const { rnd, pick, shuffle, timeText } = Y4;
const dec = v => String(+v.toFixed(2));
const money = p => "£" + (p / 100).toFixed(2);
const NAMES = ["Amir", "Bella", "Chen", "Dev", "Ella", "Femi", "Grace", "Hugo", "Isla", "Jack", "Kemi", "Leo", "Maya", "Noah", "Priya", "Zara"];

/* ---------- Converting units ---------- */
// [big unit, small unit, how many small in one big, metric?]
const UNITS = [["km", "m", 1000, true], ["m", "cm", 100, true], ["cm", "mm", 10, true], ["kg", "g", 1000, true], ["l", "ml", 1000, true],
               ["hours", "minutes", 60], ["minutes", "seconds", 60], ["days", "hours", 24], ["weeks", "days", 7], ["years", "months", 12]];
const unit = (u, n) => n === 1 && u.endsWith("s") ? u.slice(0, -1) : u;      // "1 hour", "2 hours"
const fact = ([B, s, f]) => `1 ${unit(B, 1)} = ${f} ${s}`;
const convert = {
  id:"me-convert", name:"Converting units", emoji:"📏",
  desc:"1 cm = 10 mm · 1 m = 100 cm · 1 km = 1000 m · 1 kg = 1000 g · 1 l = 1000 ml · 1 hour = 60 minutes · 1 minute = 60 seconds · 1 day = 24 hours · 1 week = 7 days · 1 year = 12 months",
  levels:[
    { name:"Whole units", desc:"3 m = □ cm   ·   4000 g = □ kg" },
    { name:"Mixed units", desc:"2 m 35 cm = □ cm   ·   2 hours 15 minutes = □ minutes" },
    { name:"Decimals and comparing", desc:"1.5 km = □ m   ·   350 cm = □ m   ·   Which is longer?" }
  ],
  make(lv){
    if (lv === 1){
      const U = pick(UNITS), [B, s, f] = U, n = rnd(2, f <= 24 ? 6 : 9);
      if (Math.random() < .5) return { text:`${n} ${unit(B, n)} = □ ${s}`, answer:n * f, suffix:` ${s}`, maxLen:5, key:`${n}${B}>${s}`,
        explain:`<b>${n * f} ${s}</b><span class="why">${fact(U)}, so ${n} × ${f} = ${n * f}</span>`, solution:`${n} ${unit(B, n)} = ${n * f} ${s}` };
      return { text:`${n * f} ${s} = □ ${B}`, answer:n, suffix:` ${unit(B, n)}`, key:`${n * f}${s}>${B}`,
        explain:`<b>${n} ${unit(B, n)}</b><span class="why">${fact(U)}, so ${n * f} ÷ ${f} = ${n}</span>`, solution:`${n * f} ${s} = ${n} ${unit(B, n)}` };
    }
    if (lv === 2){
      const U = pick(UNITS), [B, s, f] = U, n = rnd(1, f <= 24 ? 5 : 9), b = rnd(2, f - 1), tot = n * f + b;   // b ≥ 2, so the answer unit (e.g. " minutes") is always plural
      if (Math.random() < .5) return { text:`${n} ${unit(B, n)} ${b} ${unit(s, b)} = □ ${s}`, answer:tot, suffix:` ${s}`, maxLen:5, key:`${n}${B}${b}>${s}`,
        explain:`<b>${tot} ${s}</b><span class="why">${fact(U)}: ${n} × ${f} = ${n * f}, then ${n * f} + ${b} = ${tot}</span>`, solution:`${n} ${unit(B, n)} ${b} ${unit(s, b)} = ${tot} ${s}` };
      return { text:`${tot} ${s} = ${n} ${unit(B, n)} □ ${s}`, answer:b, suffix:` ${s}`, maxLen:4, key:`${tot}${s}>${B}`,
        explain:`<b>${b} ${unit(s, b)}</b><span class="why">${fact(U)}: ${n} ${unit(B, n)} = ${n * f} ${s}, and ${tot} − ${n * f} = ${b}</span>`, solution:`${tot} ${s} = ${n} ${unit(B, n)} ${b} ${unit(s, b)}` };
    }
    const metric = UNITS.filter(u => u[3] && u[2] >= 100), U = pick(metric), [B, s, f] = U, form = rnd(1, 3);
    const big = rnd(1, 9) + pick([.5, .25, .75, .1, .2, .4, .6]);                 // e.g. 2.5 km
    const small = Math.round(big * f);
    if (form === 1) return { text:`${dec(big)} ${B} = □ ${s}`, answer:small, suffix:` ${s}`, maxLen:5, key:`${big}${B}>${s}`,
      explain:`<b>${small} ${s}</b><span class="why">${fact(U)}, so ${dec(big)} × ${f} = ${small}</span>`, solution:`${dec(big)} ${B} = ${small} ${s}` };
    if (form === 2) return { text:`${small} ${s} = □ ${B}`, input:"decimal", answer:+big.toFixed(2), suffix:` ${B}`, key:`${small}${s}>${B}`,
      explain:`<b>${dec(big)} ${B}</b><span class="why">${fact(U)}, so ${small} ÷ ${f} = ${dec(big)}</span>`, solution:`${small} ${s} = ${dec(big)} ${B}` };
    // which is more? one amount in each unit, close together
    let other; do { other = small + pick([-1, 1]) * rnd(1, 4) * f / 20; } while (other <= 0 || other === small);
    const A = `${dec(big)} ${B}`, Bt = `${other} ${s}`;
    const word = { km:"longer", m:"longer", kg:"heavier", l:"more" }[B];
    const answer = small > other ? A : Bt;
    return { text:`Which is ${word}?`, input:"choice", choices:shuffle([A, Bt]), answer, key:`${A}|${Bt}`,
      explain:`<b>${answer}</b><span class="why">Change them to the same unit: ${A} = ${small} ${s}, and ${small} ${small > other ? ">" : "<"} ${other}</span>`,
      solution:`${A} = ${small} ${s}, so ${answer} is ${word}` };
  }
};

/* ---------- shapes for perimeter and area ---------- */
// a rectangle w × h with 0–2 rectangular corners cut out: an L, T, U or step shape with no holes
function rectilinear(){
  for (;;){
    const w = rnd(3, 7), h = rnd(3, 6);
    const corners = shuffle(["tl", "tr", "bl", "br"]).slice(0, rnd(1, 2));
    const cuts = corners.map(c => ({ c, cw:rnd(1, w - 2), ch:rnd(1, h - 2) }));
    if (cuts.reduce((a, x) => a + x.cw, 0) > w - 1 || cuts.reduce((a, x) => a + x.ch, 0) > h - 1) continue;
    const cells = [];
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++){
      const cut = cuts.some(({ c:k, cw, ch }) =>
        (k[0] === "t" ? r < ch : r >= h - ch) && (k[1] === "l" ? c < cw : c >= w - cw));
      if (!cut) cells.push([r, c]);
    }
    return { cells, w, h };
  }
}
function perimeterOf(cells){
  const on = new Set(cells.map(([r, c]) => r + "," + c));
  let p = 0;
  for (const [r, c] of cells) for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) if (!on.has((r + dr) + "," + (c + dc))) p++;
  return p;
}
const onGrid = (cells, w, h) => Y4.draw.gridShape(cells.map(([r, c]) => [r + 1, c + 1]), h + 2, w + 2);
const rectCells = (w, h) => { const out = []; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) out.push([r, c]); return out; };
// an L-shape: W wide, H tall, with a cw × ch notch cut from the top right
function lShape(){
  const W = rnd(6, 15), H = rnd(5, 12), cw = rnd(2, W - 3), ch = rnd(2, H - 3);
  return { W, H, cw, ch, points:[[0, 0], [W - cw, 0], [W - cw, ch], [W, ch], [W, H], [0, H]] };
}

/* ---------- Perimeter ---------- */
const perimeter = {
  id:"me-perimeter", name:"Perimeter", emoji:"📐",
  desc:"The perimeter is the distance all the way round the edge of a shape. Add up the lengths of all the sides.",
  levels:[
    { name:"Rectangles on squares", desc:"Count the sides of the squares round the edge (in cm or m)" },
    { name:"Other shapes on squares", desc:"L shapes, T shapes and steps" },
    { name:"Using lengths", desc:"A garden 12 m by 7 m · L shapes · find a missing side" }
  ],
  make(lv){
    const u = Math.random() < .4 ? "m" : "cm";      // centimetres and metres (a garden, a playground…)
    const each = `Each square has sides of 1 ${u}.`;
    if (lv === 1){
      const w = rnd(2, 7), h = rnd(2, 5), p = 2 * (w + h);
      return { text:`${each} What is the perimeter of the rectangle?`, picture:onGrid(rectCells(w, h), w, h), answer:p, suffix:` ${u}`, key:`r${w}x${h}`,
        explain:`<b>${p} ${u}</b><span class="why">${w} + ${h} + ${w} + ${h} = ${p}</span>`, solution:`${w} ${u} by ${h} ${u} rectangle: perimeter ${p} ${u}` };
    }
    if (lv === 2){
      const { cells, w, h } = rectilinear(), p = perimeterOf(cells);
      return { text:`${each} What is the perimeter of the shape?`, picture:onGrid(cells, w, h), answer:p, suffix:` ${u}`, key:JSON.stringify(cells),
        explain:`<b>${p} ${u}</b><span class="why">Count every square side on the thick edge. Mark where you start so you don't count any twice.</span>`,
        solution:`Perimeter ${p} ${u}` };
    }
    const form = rnd(1, 4);
    if (form === 1){
      const l = rnd(5, 25), w = rnd(2, l - 1), p = 2 * (l + w);
      return { text:"What is the perimeter of the rectangle?", picture:Y4.draw.labelledShape([[0, 0], [l, 0], [l, w], [0, w]], [`${l} ${u}`, `${w} ${u}`, null, null]),
        answer:p, suffix:` ${u}`, key:`R${l}x${w}`,
        explain:`<b>${p} ${u}</b><span class="why">Opposite sides of a rectangle are the same: ${l} + ${w} + ${l} + ${w} = ${p}</span>`, solution:`${l} ${u} by ${w} ${u}: perimeter ${p} ${u}` };
    }
    if (form === 2){
      const s = rnd(3, 15);
      return { text:`A square has sides of ${s} ${u}. What is its perimeter?`, answer:4 * s, suffix:` ${u}`, key:`sq${s}`,
        explain:`<b>${4 * s} ${u}</b><span class="why">A square has 4 equal sides: 4 × ${s} = ${4 * s}</span>`, solution:`4 × ${s} = ${4 * s} ${u}` };
    }
    if (form === 3){
      const L = lShape(), { W, H, cw, ch } = L, p = 2 * (W + H);
      return { text:"What is the perimeter of the shape? (Not drawn to scale.)", long:true,
        picture:Y4.draw.labelledShape(L.points, [null, `${ch} ${u}`, [`${cw} ${u}`, "in"], null, `${W} ${u}`, `${H} ${u}`]), answer:p, suffix:` ${u}`, key:`L${W}/${H}/${cw}/${ch}`,
        explain:`<b>${p} ${u}</b><span class="why">First find the missing sides: top = ${W} − ${cw} = ${W - cw} ${u}, right = ${H} − ${ch} = ${H - ch} ${u}.<br>` +
                `Then add all six: ${W - cw} + ${ch} + ${cw} + ${H - ch} + ${W} + ${H} = ${p}</span>`, solution:`L shape: perimeter ${p} ${u}` };
    }
    const l = rnd(4, 20), w = rnd(2, l), p = 2 * (l + w);
    return { text:`A rectangle has a perimeter of ${p} ${u}. One side is ${l} ${u} long. How long is the shorter side?`.replace("the shorter side", l === w ? "the other side" : w < l ? "the shorter side" : "the longer side"),
      answer:w, suffix:` ${u}`, key:`P${p}/${l}`,
      explain:`<b>${w} ${u}</b><span class="why">Two sides of ${l} ${u} make ${2 * l} ${u}. ${p} − ${2 * l} = ${2 * w} ${u} for the other two sides, so each is ${2 * w} ÷ 2 = ${w} ${u}</span>`,
      solution:`${l} + ${w} + ${l} + ${w} = ${p} ${u}` };
  }
};

/* ---------- Area ---------- */
const area = {
  id:"me-area", name:"Area", emoji:"⬛",
  desc:"Area is how much flat space a shape covers. Count the squares inside it. Each square is 1 square centimetre (1 cm²).",
  levels:[
    { name:"Rectangles on squares", desc:"Count the squares (or rows × columns)" },
    { name:"Other shapes on squares", desc:"L shapes, T shapes and steps" },
    { name:"Using lengths", desc:"A rectangle 8 cm by 5 cm · L shapes" }
  ],
  make(lv){
    const each = "Each square is 1 cm².";
    if (lv === 1){
      const w = rnd(2, 7), h = rnd(2, 5);
      return { text:`${each} What is the area of the rectangle?`, picture:onGrid(rectCells(w, h), w, h), answer:w * h, suffix:" cm²", key:`r${w}x${h}`,
        explain:`<b>${w * h} cm²</b><span class="why">${h} rows of ${w} squares: ${h} × ${w} = ${w * h}</span>`, solution:`${w} × ${h} rectangle: area ${w * h} cm²` };
    }
    if (lv === 2){
      const { cells, w, h } = rectilinear();
      return { text:`${each} What is the area of the shape?`, picture:onGrid(cells, w, h), answer:cells.length, suffix:" cm²", key:JSON.stringify(cells),
        explain:`<b>${cells.length} cm²</b><span class="why">Count the squares row by row and add them up. Or: the whole rectangle is ${w} × ${h} = ${w * h}, minus the ${w * h - cells.length} missing squares.</span>`,
        solution:`Area ${cells.length} cm²` };
    }
    if (Math.random() < .5){
      const l = rnd(3, 12), w = rnd(2, 9);
      return { text:"What is the area of the rectangle?", picture:Y4.draw.labelledShape([[0, 0], [l, 0], [l, w], [0, w]], [`${l} cm`, `${w} cm`, null, null]),
        answer:l * w, suffix:" cm²", maxLen:4, key:`R${l}x${w}`,
        explain:`<b>${l * w} cm²</b><span class="why">It would hold ${w} rows of ${l} squares: ${l} × ${w} = ${l * w}</span>`, solution:`${l} × ${w} = ${l * w} cm²` };
    }
    const L = lShape(), { W, H, cw, ch } = L, a = W * H - cw * ch;
    return { text:"What is the area of the shape? (Not drawn to scale.)", long:true,
      picture:Y4.draw.labelledShape(L.points, [null, `${ch} cm`, [`${cw} cm`, "in"], null, `${W} cm`, `${H} cm`]), answer:a, suffix:" cm²", maxLen:4, key:`L${W}/${H}/${cw}/${ch}`,
      explain:`<b>${a} cm²</b><span class="why">The whole rectangle is ${W} × ${H} = ${W * H}. The missing corner is ${cw} × ${ch} = ${cw * ch}. ${W * H} − ${cw * ch} = ${a}</span>`,
      solution:`L shape: area ${a} cm²` };
  }
};

/* ---------- Time ---------- */
const T = (h, m) => timeText(h, m);
const pastWords = (h, m) => {
  const hh = h % 12 || 12, next = hh % 12 + 1;
  if (m === 0) return `${hh} o'clock`;
  if (m === 15) return `quarter past ${hh}`;
  if (m === 30) return `half past ${hh}`;
  if (m === 45) return `quarter to ${next}`;
  return m < 30 ? `${m} minute${m === 1 ? "" : "s"} past ${hh}` : `${60 - m} minute${m === 59 ? "" : "s"} to ${next}`;
};
const ampm = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
const time = {
  id:"me-time", name:"Telling the time", emoji:"🕒",
  desc:"The short hand shows the hour, the long hand shows the minutes. In 24-hour time, afternoon hours go on from 12: 1 pm = 13:00, 6 pm = 18:00. Tap “Colon :” to type the :",
  levels:[
    { name:"Read the clock", desc:"To 5 minutes, written like 7:45" },
    { name:"To the minute, and 24-hour time", desc:"3:45 pm = 15:45   ·   18:20 = 6:20 pm" },
    { name:"How long?", desc:"Start and end times, minutes between, 25 minutes later" }
  ],
  make(lv){
    if (lv === 1 || (lv === 2 && Math.random() < .35)){
      const h = rnd(1, 12), m = lv === 1 ? 5 * rnd(0, 11) : rnd(1, 59);
      return { text:"What time does the clock show?", picture:Y4.draw.clock(h, m), input:"time", any12:true, answer:{ h, m }, key:`c${h}:${m}`,
        explain:`<b>${T(h, m)}</b><span class="why">${pastWords(h, m)}. The short hand is ${m === 0 ? "on" : "just past"} ${h}, and the long hand shows ${m === 0 ? "o'clock" : `${m} minute${m === 1 ? "" : "s"}`}.</span>`,
        solution:`The clock shows ${T(h, m)}` };
    }
    if (lv === 2){
      const h = rnd(1, 23), m = rnd(0, 59);
      if (Math.random() < .5){
        const hh = h === 12 ? 11 : h;
        return { text:`Write ${ampm(hh, m)} in 24-hour time.`, input:"time", answer:{ h:hh, m }, key:`24${hh}:${m}`,
          explain:`<b>${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")}</b><span class="why">${hh < 12 ? "Morning times stay the same." : `Afternoon: add 12 to the hour: ${hh - 12} + 12 = ${hh}`}</span>`,
          solution:`${ampm(hh, m)} = ${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")}` };
      }
      const H = rnd(13, 23), right = ampm(H, m);
      const wrongs = [ampm(H - 12, m), ampm(H - 10 > 12 ? H - 10 : H - 10 + 12, m), `${H}:${String(m).padStart(2, "0")} pm`];
      return { text:`Write ${H}:${String(m).padStart(2, "0")} as a 12-hour time.`, input:"choice", choices:shuffle([right, ...new Set(wrongs.filter(w => w !== right))].slice(0, 4)),
        answer:right, key:`12${H}:${m}`,
        explain:`<b>${right}</b><span class="why">Take 12 from the hour: ${H} − 12 = ${H - 12}. It's after midday, so it's pm.</span>`, solution:`${H}:${String(m).padStart(2, "0")} = ${right}` };
    }
    const form = rnd(1, 3);
    if (form === 1){
      const sh = rnd(8, 18), sm = 5 * rnd(0, 11), dh = rnd(0, 2), dm = 5 * rnd(1, 11);
      const end = sh * 60 + sm + dh * 60 + dm, eh = Math.floor(end / 60), em = end % 60;
      const what = pick(["A film", "A football match", "A school trip", "A party", "A swimming lesson"]);
      const dur = `${dh ? `${dh} hour${dh > 1 ? "s" : ""} ` : ""}${dm} minutes`;
      return { text:`${what} starts at ${T(sh, sm).padStart(5, "0")} and lasts ${dur}. What time does it end?`, input:"time", answer:{ h:eh, m:em }, key:`e${sh}:${sm}+${dh}:${dm}`,
        explain:`<b>${T(eh, em).padStart(5, "0")}</b><span class="why">${dh ? `${T(sh, sm)} + ${dh} hour${dh > 1 ? "s" : ""} = ${T(sh + dh, sm)}, then ` : ""}add ${dm} minutes: ${T(eh, em)}</span>`,
        solution:`${T(sh, sm)} + ${dur} = ${T(eh, em)}` };
    }
    if (form === 2){
      const sh = rnd(7, 17), sm = 5 * rnd(1, 11), d = 5 * rnd(3, 14), end = sh * 60 + sm + d, eh = Math.floor(end / 60), em = end % 60;
      const toHour = 60 - sm;
      return { text:`How many minutes is it from ${T(sh, sm)} to ${T(eh, em)}?`, answer:d, suffix:" minutes", key:`d${sh}:${sm}+${d}`,
        explain:`<b>${d} minutes</b><span class="why">${eh > sh ? `${T(sh, sm)} to ${T(sh + 1, 0)} is ${toHour} minutes, then ${T(sh + 1, 0)} to ${T(eh, em)} is ${d - toHour} minutes: ${toHour} + ${d - toHour} = ${d}` : `${em} − ${sm} = ${d}`}</span>`,
        solution:`${T(sh, sm)} to ${T(eh, em)} = ${d} minutes` };
    }
    const h = rnd(1, 12), m = 5 * rnd(0, 11), add = 5 * rnd(2, 9), end = h * 60 + m + add, eh = Math.floor(end / 60), em = end % 60;
    return { text:`What time will it be in ${add} minutes?`, picture:Y4.draw.clock(h, m), input:"time", any12:true, answer:{ h:eh % 12 || 12, m:em }, key:`l${h}:${m}+${add}`,
      explain:`<b>${T(eh % 12 || 12, em)}</b><span class="why">The clock shows ${T(h, m)}. ${T(h, m)} + ${add} minutes = ${T(eh % 12 || 12, em)}</span>`,
      solution:`${T(h, m)} + ${add} minutes = ${T(eh % 12 || 12, em)}` };
  }
};

/* ---------- Money ---------- */
const COINS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
const SHOP = [["🍎 Apple", 35, 90], ["🥪 Sandwich", 185, 350], ["🧃 Juice", 65, 140], ["📒 Notebook", 120, 299], ["✏️ Pencil", 25, 75], ["🍪 Biscuits", 89, 199], ["⚽ Ball", 350, 799]];
const priceList = items => `<table class="pv menu">${items.map(([n, p]) => `<tr><th>${n}</th><td>${money(p)}</td></tr>`).join("")}</table>`;
const moneySkill = {
  id:"me-money", name:"Money", emoji:"💰",
  desc:"£1 = 100p. Add pounds and pence carefully: it can help to change everything into pence first.",
  levels:[
    { name:"Count the money", desc:"Coins and notes" },
    { name:"Shopping", desc:"Add up the prices on a price list" },
    { name:"How many and how much", desc:"4 tickets at £3.25 · how many pens for £2? · share £12 between 4" }
  ],
  make(lv){
    if (lv === 1){
      const small = Math.random() < .4;
      const pool = small ? COINS.slice(0, 6) : COINS;
      const list = Array.from({ length:rnd(3, 6) }, () => pick(pool)).sort((a, b) => b - a);
      const tot = list.reduce((a, b) => a + b, 0);
      const running = []; let acc = 0; for (const v of list){ acc += v; running.push(acc < 100 ? `${acc}p` : money(acc)); }
      if (tot < 100) return { text:"How much money is there?", picture:Y4.draw.coins(list), answer:tot, suffix:"p", key:list.join(","),
        explain:`<b>${tot}p</b><span class="why">Start with the biggest: ${running.join(", ")}</span>`, solution:`${list.map(v => v + "p").join(" + ")} = ${tot}p` };
      return { text:"How much money is there?", picture:Y4.draw.coins(list), input:"decimal", prefix:"£", answer:tot / 100, key:list.join(","),
        explain:`<b>${money(tot)}</b><span class="why">Start with the biggest: ${running.join(", ")}</span>`, solution:`Total ${money(tot)}` };
    }
    if (lv === 2){
      const items = shuffle(SHOP.slice()).slice(0, 4).map(([n, lo, hi]) => [n, Math.round(rnd(lo, hi) / 5) * 5]);
      const buy = shuffle(items.slice()).slice(0, rnd(2, 3)), tot = buy.reduce((a, [, p]) => a + p, 0);
      const names = buy.map(([n]) => "the " + n.split(" ").slice(1).join(" ").toLowerCase());
      return { text:`How much do ${names.length === 2 ? names.join(" and ") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1]} cost altogether?`,
        picture:priceList(items), input:"decimal", prefix:"£", answer:tot / 100, key:buy.map(b => b.join()).join("|"),
        explain:`<b>${money(tot)}</b><span class="why">${buy.map(([, p]) => money(p)).join(" + ")} = ${money(tot)}</span>`,
        solution:`${buy.map(([, p]) => money(p)).join(" + ")} = ${money(tot)}` };
    }
    const form = rnd(1, 3);
    if (form === 1){
      const n = rnd(2, 6), p = Math.round(rnd(105, 495) / 5) * 5, what = pick(["cinema tickets", "comics", "bus tickets", "packs of cards", "swimming tickets"]);
      return { text:`${n} ${what} cost ${money(p)} each. How much do they cost altogether?`, input:"decimal", prefix:"£", answer:n * p / 100, key:`${n}x${p}`,
        explain:`<b>${money(n * p)}</b><span class="why">In pence: ${p} × ${n} = ${n * p}p = ${money(n * p)}</span>`, solution:`${n} × ${money(p)} = ${money(n * p)}` };
    }
    if (form === 2){
      const p = pick([15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 80]), have = pick([100, 200, 300, 500]), k = Math.floor(have / p), left = have - k * p;
      return { text:`Pens cost ${p}p each. How many pens can you buy with ${money(have).replace(".00", "")}?`, answer:k, key:`${p}in${have}`,
        explain:`<b>${k}</b> pen${k === 1 ? "" : "s"}<span class="why">${money(have).replace(".00", "")} = ${have}p. ${k} × ${p} = ${k * p}p${left ? `, with ${left}p left over (not enough for another)` : ""}.</span>`,
        solution:`${have}p ÷ ${p}p = ${k}${left ? ` (${left}p left)` : ""}` };
    }
    const n = rnd(2, 5), each = Math.round(rnd(105, 450) / 5) * 5, tot = n * each, who = pick(NAMES);
    return { text:`${who} and ${n - 1 === 1 ? "a friend" : `${n - 1} friends`} share ${money(tot)} equally. How much does each person get?`, input:"decimal", prefix:"£", answer:each / 100, key:`${tot}/${n}`,
      explain:`<b>${money(each)}</b><span class="why">That's ${n} people. In pence: ${tot} ÷ ${n} = ${each}p = ${money(each)}</span>`, solution:`${money(tot)} ÷ ${n} = ${money(each)}` };
  }
};

/* ---------- Estimate and measure ---------- */
// [thing, sensible estimate, silly ones]
const LENGTHS = [
  ["a pencil", "15 cm", ["15 m", "15 mm", "1 km"]], ["the height of a door", "2 m", ["2 cm", "20 m", "2 km"]],
  ["a football pitch", "100 m", ["100 cm", "10 km", "1 m"]], ["a bus", "10 m", ["10 cm", "100 m", "1 km"]],
  ["a ladybird", "8 mm", ["8 cm", "8 m", "80 cm"]], ["a classroom", "8 m", ["8 cm", "80 m", "8 km"]],
  ["a walk of one hour", "5 km", ["5 m", "50 km", "5 cm"]], ["a child's shoe", "20 cm", ["20 m", "2 mm", "2 m"]],
  ["a bed", "2 m", ["20 cm", "20 m", "2 km"]], ["a grain of rice", "5 mm", ["5 cm", "5 m", "50 cm"]]
];
const OTHERS = [
  ["the mass of an apple", "100 g", ["100 kg", "1 g", "10 kg"]], ["the mass of a bag of sugar", "1 kg", ["1 g", "100 kg", "10 g"]],
  ["the mass of a Year 4 child", "30 kg", ["30 g", "300 kg", "3 kg"]], ["the mass of a car", "1000 kg", ["10 kg", "100 g", "1 kg"]],
  ["the mass of a paperclip", "1 g", ["1 kg", "100 g", "10 kg"]], ["what a teaspoon holds", "5 ml", ["5 l", "500 ml", "50 l"]],
  ["what a cup holds", "250 ml", ["250 l", "2 ml", "25 l"]], ["what a bath holds", "100 l", ["100 ml", "1 l", "10 ml"]],
  ["what a bucket holds", "10 l", ["10 ml", "100 l", "1 ml"]], ["how long it takes to brush your teeth", "2 minutes", ["2 seconds", "2 hours", "2 days"]],
  ["how long a school day lasts", "6 hours", ["6 minutes", "6 days", "60 hours"]], ["how long a blink takes", "less than 1 second", ["1 minute", "1 hour", "10 minutes"]],
  ["how long the summer holiday lasts", "6 weeks", ["6 days", "6 months", "6 hours"]]
];
const estimate = {
  id:"me-estimate", name:"Estimate and measure", emoji:"📐",
  desc:"Get to know some benchmarks: a door is about 2 m tall, a bag of sugar is 1 kg, a cup holds about 250 ml. To measure with a ruler, line the end up with 0, or count the cm between the two ends.",
  levels:[
    { name:"Estimate lengths", desc:"Is a pencil about 15 cm, 15 m or 15 mm?" },
    { name:"Estimate mass, capacity and time", desc:"An apple · a bath · brushing your teeth" },
    { name:"Measure with a ruler", desc:"How long is the pencil, in cm or mm?" }
  ],
  make(lv){
    if (lv < 3){
      const [thing, right, wrong] = pick(lv === 1 ? LENGTHS : OTHERS);
      const ask = lv === 1 ? `What is the best estimate for ${thing.startsWith("the ") ? "" : "the length of "}${thing}?` : `What is the best estimate for ${thing}?`;
      return { text:ask, input:"choice", choices:shuffle([right, ...wrong]), answer:right, key:thing,
        explain:`<b>${right}</b><span class="why">Benchmarks: 1 cm is about the width of your finger, 1 m is a big step, 1 kg is a bag of sugar, 1 litre is a big bottle of water.</span>`,
        solution:`${thing}: about ${right}` };
    }
    const thing = pick(["pencil", "bar"]), cm = 15, mm = Math.random() < .5;
    let from, to;
    do { from = Math.random() < .5 ? 0 : rnd(1, 4); to = from + (mm ? rnd(25, 110) / 10 : rnd(3, 11)); } while (to > cm - .5);
    to = +to.toFixed(1);
    const len = +(to - from).toFixed(1), ans = mm ? Math.round(len * 10) : len;
    return { text:`How long is the ${thing === "pencil" ? "pencil" : "ribbon"}, in ${mm ? "millimetres" : "centimetres"}?`, picture:Y4.draw.ruler(cm, from, to, thing), answer:ans, suffix:mm ? " mm" : " cm", key:`ru${from}-${to}${mm}`,
      explain:`<b>${ans} ${mm ? "mm" : "cm"}</b><span class="why">${from ? `It starts at ${from} cm, not 0, so count from there: ${to} − ${from} = ${len} cm.` : `It starts at 0 and ends at ${to} cm.`}${mm ? ` 1 cm = 10 mm, so ${len} cm = ${ans} mm.` : ""}</span>`,
      solution:`${from} cm to ${to} cm = ${mm ? ans + " mm" : len + " cm"}` };
  }
};

/* ---------- 📖 Learn it: the words and the method for each skill (fixed pictures, the same every time) ---------- */
const { sec, fig, cards, BREAK } = Y4.learn;
const D = Y4.draw;
const lsPic = (pts, labels) => `<div style="max-width:320px;margin:0 auto">${D.labelledShape(pts, labels)}</div>`;   // labels stay readable
const big = t => `<div style="font-size:2.4rem;line-height:1.1">${t}</div>`;           // an emoji picture for a card

convert.learn = () =>
  sec("The facts to know",
    "Each question uses one of these. <b>Kilo</b> means 1000: 1 km = 1000 m and 1 kg = 1000 g. Time is different: there are <b>60</b> minutes in an hour, not 100.",
    fig(D.table(["", "Facts"], [
      ["Length", "1 cm = 10 mm<br>1 m = 100 cm<br>1 km = 1000 m"],
      ["Mass", "1 kg = 1000 g"],
      ["Capacity", "1 l = 1000 ml"],
      ["Time", "1 minute = 60 seconds<br>1 hour = 60 minutes<br>1 day = 24 hours<br>1 week = 7 days<br>1 year = 12 months"]]), "", "wide")) +
  sec("Big unit to small unit, or back",
    `<ol class="learn-steps">
      <li><b>Big → small</b>: you need lots of the small unit, so <b>multiply</b>. 12 m = 12 × 100 = <b>1200 cm</b>.</li>
      <li><b>Small → big</b>: you need fewer of the big unit, so <b>divide</b>. 6000 ml = 6000 ÷ 1000 = <b>6 l</b>.</li></ol>`,
    fig(D.ruler(3, 0, 1, "bar"), "1 cm has 10 small marks: 1 cm = 10 mm")) +
  sec("Mixed units",
    `Change the big part, then add the small part. 4 kg 50 g: 4 kg = 4000 g, and 4000 + 50 = <b>4050 g</b>.<br>
     Going back: 200 minutes = □ hours □ minutes. 3 hours = 180 minutes, and 200 − 180 = <b>20</b>, so 3 hours 20 minutes.`) +
  sec("Watch out",
    "2 m 7 cm is <b>207 cm</b>, not 27 cm: 2 m is 200 cm. And 1 hour 30 minutes is <b>90 minutes</b>, not 130: an hour is 60 minutes.") +
  sec("Decimals",
    "0.5 is a half. 0.25 is a quarter. 0.75 is three quarters. Half of 1000 m is 500 m, so 4.5 km = 4000 m + 500 m = <b>4500 m</b>. 0.1 km = 100 m, so 0.4 km = <b>400 m</b>. For metres: 0.4 m = <b>40 cm</b>.",
    fig(D.numberLine(0, 1000, 50, [{ v:100, label:"0.1" }, { v:250, label:"0.25" }, { v:500, label:"0.5" }, { v:750, label:"0.75" }], 5),
      "1 km = 1000 m, so 0.5 km = 500 m. It works the same for 1 m = 100 cm: 0.5 m = 50 cm.", "wide")) +
  sec("Decimals going back",
    "Small unit to big unit: split off the whole units first. 7250 ml = 7000 ml + 250 ml. 7000 ml = 7 l, and 250 ml is a quarter of a litre (0.25). So 7250 ml = <b>7.25 l</b>. 650 cm = 6 m and 50 cm = <b>6.5 m</b>. Tap “Decimal point .” to type the point.") +
  sec("Which is longer, heavier or more?",
    "Don't just look at the bigger number. First change both to the <b>same unit</b>, then compare. 1.75 kg or 1900 g? 1.75 kg = 1750 g, and 1750 < 1900, so <b>1900 g</b> is heavier.");

/* the L shape used in both perimeter and area: 10 wide, 8 tall, a 4 × 3 corner cut from the top right */
const L_PTS = [[0, 0], [6, 0], [6, 3], [10, 3], [10, 8], [0, 8]];
const L_GRID = [[0,0],[0,1],[1,0],[1,1],[2,0],[2,1],[2,2],[2,3]];          // an L on squares: 4 + 2 + 2… rows
perimeter.learn = () =>
  sec("All the way round",
    "The <b>perimeter</b> is the distance all the way round the edge, like walking round a field. On squares, count the sides of the squares along the thick edge. Each one is 1 cm (or 1 m).",
    fig(onGrid(rectCells(8, 2), 8, 2), "8 + 2 + 8 + 2 = 20 cm", "wide")) +
  sec("Shapes with corners cut out",
    "Count every square side on the thick edge, even the short ones that go in. Put your finger where you start so you don't count any side twice.",
    fig(onGrid(L_GRID, 4, 3), "2 + 2 + 2 + 1 + 4 + 3 = 14 cm")) +
  sec("Rectangles and squares with lengths",
    "Opposite sides of a rectangle are the same length, so add both lengths twice: 9 + 4 + 9 + 4 = <b>26 m</b>. A square has 4 equal sides, so multiply: a 6 cm square is 4 × 6 = <b>24 cm</b>.",
    fig(lsPic([[0, 0], [9, 0], [9, 4], [0, 4]], ["9 m", "4 m", null, null]), "Only two sides are labelled", "wide")) +
  sec("L shapes: find the missing sides",
    `<ol class="learn-steps">
      <li>Top: the bottom is 10 cm, take away the 4 cm step: 10 − 4 = <b>6 cm</b>.</li>
      <li>Right: the left is 8 cm, take away the 3 cm step: 8 − 3 = <b>5 cm</b>.</li>
      <li>Add all six sides: 6 + 3 + 4 + 5 + 10 + 8 = <b>36 cm</b>.</li></ol>`,
    fig(lsPic(L_PTS, ["? cm", "3 cm", ["4 cm", "in"], "? cm", "10 cm", "8 cm"]), "Not drawn to scale", "wide")) +
  sec("Working backwards",
    "A rectangle has a perimeter of 30 cm and one side is 10 cm. Two sides of 10 cm make 20 cm. 30 − 20 = 10 cm is left for the other two sides, so each is 10 ÷ 2 = <b>5 cm</b>.") +
  sec("Perimeter is not area",
    "Perimeter is the edge, like a fence round a garden. Area is the space inside, like the grass. Don't count the squares inside for perimeter.");

area.learn = () =>
  sec("Count the squares inside",
    "<b>Area</b> is how much flat space a shape covers. Count the squares inside it. Each square is <b>1 cm²</b>: 1 square centimetre.",
    fig(onGrid(rectCells(4, 3), 4, 3), "12 squares: area 12 cm²")) +
  sec("Rows × columns",
    "For a rectangle you don't have to count one by one. It has 3 rows of 4 squares: 3 × 4 = <b>12 cm²</b>.") +
  sec("Shapes with corners cut out",
    "Count the squares row by row and add them up. Or: count the whole rectangle, then take away the missing squares.",
    fig(onGrid(L_GRID, 4, 3), "2 + 2 + 4 = 8 cm². Or 3 × 4 = 12, take away 4 missing = 8 cm².")) +
  sec("Rectangles with lengths",
    "Imagine the squares inside. A rectangle 7 cm by 4 cm would hold 4 rows of 7 squares: 7 × 4 = <b>28 cm²</b>. Write the answer in cm², not cm.",
    fig(lsPic([[0, 0], [7, 0], [7, 4], [0, 4]], ["7 cm", "4 cm", null, null]), "", "wide")) +
  sec("L shapes with lengths",
    `<ol class="learn-steps">
      <li>The whole rectangle: 10 × 8 = <b>80</b>.</li>
      <li>The missing corner: 4 × 3 = <b>12</b>.</li>
      <li>Take it away: 80 − 12 = <b>68 cm²</b>.</li></ol>`,
    fig(lsPic(L_PTS, [null, "3 cm", ["4 cm", "in"], null, "10 cm", "8 cm"]), "Not drawn to scale", "wide")) +
  sec("Area is not perimeter",
    "Area is the space <b>inside</b> (cm²). Perimeter is the distance <b>round the edge</b> (cm). The 4 by 3 rectangle at the top has area 12 cm² but perimeter 4 + 3 + 4 + 3 = 14 cm.");

time.learn = () =>
  sec("The two hands",
    "The <b>short hand</b> shows the hour. The <b>long hand</b> shows the minutes: count in <b>5s</b> round the numbers, 1 is 5 minutes, 2 is 10, 3 is 15… 6 is 30.",
    fig(D.clock(4, 25), "Short hand just past 4, long hand on 5: 5 × 5 = 25 minutes. <b>4:25</b>")) +
  sec("Past and to",
    "Before the long hand reaches 6, say <b>past</b>: 2:15 is quarter past 2. After 6, say <b>to</b> the next hour: 2:45 is quarter to 3 (15 minutes before 3). Write the hour the short hand has gone past, even if it's nearly at the next number.",
    fig(D.clock(2, 15), "quarter past 2 = <b>2:15</b>") + fig(D.clock(2, 30), "half past 2 = <b>2:30</b>") + BREAK +
    fig(D.clock(2, 45), "quarter to 3 = <b>2:45</b>") + fig(D.clock(2, 40), "20 minutes to 3 = <b>2:40</b>")) +
  sec("To the minute, and typing it",
    "Count in 5s up to the last number the long hand passed, then count on the little marks one at a time. Type the hours, tap <b>“Colon :”</b>, then the minutes: 10:38. Under 10 minutes, type the 0: 4:05.",
    fig(D.clock(10, 38), "Past the 7: 35, then 3 more marks: 38. <b>10:38</b>")) +
  sec("am, pm and 24-hour time",
    "<b>am</b> is from midnight to midday, <b>pm</b> is from midday to midnight. From 1 pm onwards, <b>add 12</b> to the hour (12 midday stays 12:00). Going back, <b>take 12 away</b> and write pm. Morning times stay the same.",
    fig(D.table(["12-hour", "24-hour"], [["7:10 am", "07:10"], ["12:00 midday", "12:00"], ["1:00 pm", "13:00"], ["3:37 pm", "15:37"], ["11:50 pm", "23:50"]]), "", "wide")) +
  sec("How many minutes from … to …?",
    "Count on to the next o'clock, then on to the end. From 8:47 to 9:12: 8:47 → 9:00 is <b>13</b> minutes, 9:00 → 9:12 is <b>12</b> minutes, 13 + 12 = <b>25 minutes</b>.") +
  sec("What time will it end?",
    "Add the hours first, then the minutes. If the minutes go past 60, cross into the next hour. 13:48 + 1 hour 25 minutes: 13:48 + 1 hour = 14:48, then 12 minutes gets to 15:00 and 13 more makes <b>15:13</b>.") +
  sec("Which kind of time?",
    "If the question uses 24-hour time, answer in 24-hour time too. With a clock picture, read the clock first, then add on.");

const coinsOf = l => D.coins(l);
moneySkill.learn = () =>
  sec("Coins and notes",
    "<b>£1 = 100p</b>. These are the coins and notes.",
    fig(coinsOf([1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]), "£5 and £10 are notes; the rest are coins", "wide")) +
  sec("Counting money",
    "Start with the biggest and count on. For £1 or more, type the pounds, tap <b>“Decimal point .”</b>, then the pence: £1.05 is <b>1.05</b>, not 1.5. Under £1, just type the pence.",
    fig(coinsOf([200, 50, 20, 5, 2]), "£2, £2.50, £2.70, £2.75, <b>£2.77</b>", "wide")) +
  sec("Adding prices",
    "Change every price into pence, add, then change back. £0.48 is 48p. £1.96 + £0.48 = 196p + 48p = 244p = <b>£2.44</b>.") +
  sec("Lots of the same price",
    "Multiply in pence. 3 comics at £1.37: 137 × 3 = 411p = <b>£4.11</b>.") +
  sec("How many can I buy?",
    "Change the pounds to pence, then count up in the price. Rubbers at 40p with £3: £3 = 300p. 40, 80, 120, 160, 200, 240, 280: <b>7 rubbers</b>. The 20p left over isn't enough for another one.") +
  sec("Lots to count?",
    "Jump in tens. Pens at 15p with £5: 10 pens cost 150p, so 30 pens cost 450p. 50p is left, which buys 3 more (45p). That's <b>33 pens</b>.") +
  sec("Sharing equally",
    "Count the people first: “Ben and 3 friends” is <b>4</b> people. Then divide in pence: £9.20 = 920p, 920 ÷ 4 = 230p = <b>£2.30</b> each.") +
  sec("Big amounts to share",
    "Split the number into easy parts. £13.35 ÷ 3: 1335p = 1200p + 135p. 1200 ÷ 3 = 400 and 135 ÷ 3 = 45, so it's <b>445p = £4.45</b> each.");

estimate.learn = () =>
  sec("Which unit?",
    "Think how big the thing is, then pick a unit that fits. Try each answer: “Is a toothbrush 18 m? No, that's longer than a classroom!” “Is a bucket 10 ml? No, that's 2 spoonfuls!” A door is about 2 m tall, and a cup holds about 250 ml.",
    cards([[big("🐜"), "mm", "tiny things, like an ant"], [big("📘"), "cm", "things you can hold, like a book"],
           [big("🏠"), "m", "rooms, people, buildings"], [big("🛣️"), "km", "journeys, like to the next town"]])) +
  sec("Benchmarks to remember",
    "",
    cards([[big("☝️"), "1 cm", "about the width of your finger"], [big("🚶"), "1 m", "one big step"],
           [big("🍬"), "1 g and 1 kg", "a sweet is a few grams; a bag of sugar is 1 kg"],
           [big("🚗"), "1000 kg", "a small car"],
           [big("🥄"), "ml and l", "a spoonful is a few ml; a big bottle of water is 1 litre"],
           [big("⏱️"), "seconds and minutes", "a clap takes 1 second; a song is about 3 minutes"],
           [big("📅"), "hours, days, weeks, months", "a night's sleep is hours; a holiday is days or weeks"]])) +
  sec("Measuring with a ruler",
    "Line the end of the object up with <b>0</b>, not with the end of the ruler. Then read the number at the other end.",
    fig(D.ruler(10, 0, 6, "pencil"), "Starts at 0, ends at 6: <b>6 cm</b>", "wide")) +
  sec("Not starting at 0",
    "If it doesn't start at 0, count the cm between the two ends, or take away: end − start. For mm, find the length in cm first, then change it to mm.",
    fig(D.ruler(10, 2, 9, "bar"), "Starts at 2, ends at 9: 9 − 2 = <b>7 cm</b>", "wide")) +
  sec("Millimetres",
    "Each cm has <b>10</b> small marks, so 1 cm = 10 mm. The longer mark in the middle is 5 mm. Count the whole cm, times 10, then add the small marks.",
    fig(D.ruler(10, 0, 4.3, "bar"), "4 cm and 3 small marks: 40 + 3 = <b>43 mm</b>", "wide"));

Y4.TOPICS.push({ id:"measurement", title:"Measurement", emoji:"📏",
  skills:[convert, estimate, perimeter, area, time, moneySkill] });
})();
