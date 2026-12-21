/* Fractions & decimals: section 4 of the curriculum. */
(function(){
"use strict";
const { rnd, pick, shuffle, frac } = Y4;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const dec = v => String(+v.toFixed(2));              // 0.30000000004 → "0.3"
const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;   // "1 tenth", "3 tenths"
const money = p => "£" + (p / 100).toFixed(2);      // pence → "£3.45"
const NAMES = ["Amir", "Bella", "Chen", "Dev", "Ella", "Femi", "Grace", "Hugo", "Isla", "Jack", "Kemi", "Leo", "Maya", "Noah", "Priya", "Zara"];

/* ---------- Equivalent fractions ---------- */
function simpleFraction(maxD){
  let a, b; do { b = rnd(2, maxD); a = rnd(1, b - 1); } while (gcd(a, b) !== 1);
  return [a, b];
}
const equivalent = {
  id:"fr-equiv", name:"Equivalent fractions", emoji:"🍕",
  desc:`Equivalent fractions are the same amount: ${frac(1,2)} = ${frac(2,4)} = ${frac(4,8)}. Multiply (or divide) the top and bottom by the same number.`,
  levels:[
    { name:"With pictures", desc:"½ = □/8, with fraction bars" },
    { name:"Missing numbers", desc:"2/3 = □/12   ·   6/9 = 2/□" },
    { name:"Spot and simplify", desc:"Which is equal to ¾?   ·   Simplify 8/12" }
  ],
  make(lv){
    if (lv === 1){
      const [a, b] = simpleFraction(5), k = rnd(2, Math.floor(12 / b));
      return { text:`${frac(a, b)} = ${frac("□", b * k)}`, answer:a * k, key:`${a}/${b}=?/${b * k}`,
        picture:Y4.draw.fracBar(b, a, `${a}/${b}`) + Y4.draw.fracBar(b * k, 0, `?/${b * k}`),
        explain:`${frac(a, b)} = ${frac(`<b>${a * k}</b>`, b * k)}<span class="why">Each part is split into ${k}, so ${a} × ${k} = ${a * k}</span>` +
                Y4.draw.fracBar(b, a, `${a}/${b}`) + Y4.draw.fracBar(b * k, a * k, `${a * k}/${b * k}`),
        solution:`${a}/${b} = ${a * k}/${b * k}` };
    }
    if (lv === 2){
      const [a, b] = simpleFraction(10), k = rnd(2, Math.max(2, Math.floor(60 / b / 2)));
      const form = rnd(1, 3), A = a * k, B = b * k;
      const why = `${a}/${b} = ${A}/${B}: the top and bottom are both × ${k}`;
      if (form === 1) return { text:`${frac(a, b)} = ${frac("□", B)}`, answer:A, key:`${a}/${b}=?/${B}`,
        explain:`□ = <b>${A}</b><span class="why">${b} × ${k} = ${B}, so ${a} × ${k} = ${A}</span>`, solution:why };
      if (form === 2) return { text:`${frac(A, B)} = ${frac(a, "□")}`, answer:b, key:`${A}/${B}=${a}/?`,
        explain:`□ = <b>${b}</b><span class="why">${A} ÷ ${k} = ${a}, so ${B} ÷ ${k} = ${b}</span>`, solution:why };
      return { text:`${frac(A, B)} = ${frac("□", b)}`, answer:a, key:`${A}/${B}=?/${b}`,
        explain:`□ = <b>${a}</b><span class="why">${B} ÷ ${k} = ${b}, so ${A} ÷ ${k} = ${a}</span>`, solution:why };
    }
    const [a, b] = simpleFraction(8), k = rnd(2, 4);
    if (Math.random() < .5){
      const right = frac(a * k, b * k);
      const wrongs = new Set();
      const tryAdd = (n, d) => { if (n > 0 && d > 0 && n * b !== d * a) wrongs.add(frac(n, d)); };
      tryAdd(a + k, b + k); tryAdd(a, b * k); tryAdd(a * k, b); tryAdd(b, a); tryAdd(a * k + 1, b * k); tryAdd(a + 1, b + 1); tryAdd(a * k, b * k + k);
      return { text:`Which fraction is equal to ${frac(a, b)}?`, input:"choice", choices:shuffle([right, ...shuffle([...wrongs]).slice(0, 3)]), answer:right, key:`w${a}/${b}x${k}`,
        explain:`${right}<span class="why">${a} × ${k} = ${a * k} and ${b} × ${k} = ${b * k}. Adding the same number to the top and bottom does not work!</span>`,
        solution:`${a}/${b} = ${a * k}/${b * k}` };
    }
    return { text:`Write ${frac(a * k, b * k)} in its simplest form.`, input:"fraction", answer:{ n:a, d:b }, key:`s${a * k}/${b * k}`,
      check:g => g.n === a && g.d === b,
      explain:`${frac(a * k, b * k)} = <b>${frac(a, b)}</b><span class="why">Divide the top and bottom by ${k}. ${a} and ${b} can't both be divided again.</span>`,
      solution:`${a * k}/${b * k} = ${a}/${b}` };
  }
};

/* ---------- Adding and subtracting fractions ---------- */
const addSub = {
  id:"fr-addsub", name:"Add and subtract fractions", emoji:"➕",
  desc:`When the bottom numbers are the same, add or subtract the top numbers and keep the bottom number: ${frac(2,7)} + ${frac(3,7)} = ${frac(5,7)}.`,
  levels:[
    { name:"Adding, with pictures", desc:"1/5 + 2/5" },
    { name:"Adding and subtracting", desc:"7/9 − 4/9   ·   3/11 + 5/11" },
    { name:"Trickier", desc:"1 − 3/8   ·   2/9 + 4/9 − 1/9   ·   3/7 + □/7 = 6/7" }
  ],
  make(lv){
    if (lv === 1){
      const d = rnd(3, 10), a = rnd(1, d - 2), b = rnd(1, d - 1 - a);
      return { text:`${frac(a, d)} + ${frac(b, d)} =`, input:"fraction", answer:{ n:a + b, d }, key:`${a}+${b}/${d}`,
        picture:Y4.draw.fracBar(d, a, `${a}/${d}`) + Y4.draw.fracBar(d, b, `${b}/${d}`),
        explain:`<b>${frac(a + b, d)}</b><span class="why">Add the tops: ${a} + ${b} = ${a + b}. Keep the bottom: ${d}.</span>${Y4.draw.fracBar(d, a + b, `${a + b}/${d}`)}`,
        solution:`${a}/${d} + ${b}/${d} = ${a + b}/${d}` };
    }
    if (lv === 2){
      const d = rnd(4, 12);
      if (Math.random() < .5){
        const a = rnd(1, d - 2), b = rnd(1, d - 1 - a);
        return { text:`${frac(a, d)} + ${frac(b, d)} =`, input:"fraction", answer:{ n:a + b, d }, key:`${a}+${b}/${d}`,
          explain:`<b>${frac(a + b, d)}</b><span class="why">${a} + ${b} = ${a + b}, and the bottom stays ${d}.</span>`, solution:`${a}/${d} + ${b}/${d} = ${a + b}/${d}` };
      }
      const a = rnd(2, d - 1), b = rnd(1, a - 1);
      return { text:`${frac(a, d)} − ${frac(b, d)} =`, input:"fraction", answer:{ n:a - b, d }, key:`${a}-${b}/${d}`,
        explain:`<b>${frac(a - b, d)}</b><span class="why">${a} − ${b} = ${a - b}, and the bottom stays ${d}.</span>`, solution:`${a}/${d} − ${b}/${d} = ${a - b}/${d}` };
    }
    const d = rnd(4, 12), form = rnd(1, 3);
    if (form === 1){
      const a = rnd(1, d - 1);
      return { text:`1 − ${frac(a, d)} =`, input:"fraction", answer:{ n:d - a, d }, key:`1-${a}/${d}`,
        explain:`<b>${frac(d - a, d)}</b><span class="why">1 whole = ${d}/${d}. ${d} − ${a} = ${d - a}</span>`, solution:`1 − ${a}/${d} = ${d - a}/${d}` };
    }
    if (form === 2){
      let a, b, c; do { a = rnd(1, d - 2); b = rnd(1, d - 1 - a); c = rnd(1, a + b - 1); } while (a + b - c < 1);
      return { text:`${frac(a, d)} + ${frac(b, d)} − ${frac(c, d)} =`, input:"fraction", answer:{ n:a + b - c, d }, key:`${a}+${b}-${c}/${d}`,
        explain:`<b>${frac(a + b - c, d)}</b><span class="why">${a} + ${b} = ${a + b}, then ${a + b} − ${c} = ${a + b - c}</span>`, solution:`${a}/${d} + ${b}/${d} − ${c}/${d} = ${a + b - c}/${d}` };
    }
    const a = rnd(1, d - 2), c = rnd(a + 1, d - 1);
    return { text:`${frac(a, d)} + ${frac("□", d)} = ${frac(c, d)}`, answer:c - a, key:`${a}+?=${c}/${d}`,
      explain:`□ = <b>${c - a}</b><span class="why">${c} − ${a} = ${c - a}</span>`, solution:`${a}/${d} + ${c - a}/${d} = ${c}/${d}` };
  }
};

/* ---------- Fraction of an amount ---------- */
const ofAmount = {
  id:"fr-of", name:"Fraction of an amount", emoji:"🍬",
  desc:`To find ${frac(3,4)} of 20: divide by the bottom number (20 ÷ 4 = 5), then multiply by the top number (5 × 3 = 15).`,
  levels:[
    { name:"Unit fractions", desc:"⅓ of 24   ·   ⅕ of 35" },
    { name:"Any fraction", desc:"¾ of 20   ·   ⅖ of 35" },
    { name:"Word problems", desc:"3/8 of 32 children walk to school…" }
  ],
  make(lv){
    if (lv === 1){
      const b = rnd(2, 10), m = rnd(2, 12), n = b * m;
      return { text:`${frac(1, b)} of ${n} =`, answer:m, key:`1/${b}of${n}`,
        explain:`<b>${m}</b><span class="why">${n} ÷ ${b} = ${m}</span>`, solution:`1/${b} of ${n} = ${m}` };
    }
    let a, b; do { b = rnd(3, 10); a = rnd(2, b - 1); } while (gcd(a, b) !== 1);
    const m = rnd(2, lv === 2 ? 10 : 12), n = b * m, r = a * m;
    const why = `${n} ÷ ${b} = ${m}, then ${m} × ${a} = ${r}`;
    if (lv === 2) return { text:`${frac(a, b)} of ${n} =`, answer:r, key:`${a}/${b}of${n}`,
      explain:`<b>${r}</b><span class="why">${why}</span>`, solution:`${a}/${b} of ${n} = ${r}` };
    const who = pick(NAMES), form = rnd(1, 4);
    if (form === 1) return { text:`There are ${n} children in a school club. ${frac(a, b)} of them walk to school. How many children walk?`, answer:r, key:`w${a}/${b}of${n}`,
      explain:`<b>${r}</b> children<span class="why">${why}</span>`, solution:`${a}/${b} of ${n} = ${r}` };
    if (form === 2) return { text:`${who} had £${n} and spent ${frac(a, b)} of it. How much money is left?`, answer:n - r, prefix:"£", key:`m${a}/${b}of${n}`,
      explain:`<b>£${n - r}</b> is left<span class="why">Spent: ${why}. Left: £${n} − £${r} = £${n - r}</span>`, solution:`£${n} − ${a}/${b} of £${n} = £${n - r}` };
    if (form === 3) return { text:`A farmer has ${n} sheep. ${frac(a, b)} of them are white. How many sheep are not white?`, answer:n - r, key:`s${a}/${b}of${n}`,
      explain:`<b>${n - r}</b> sheep<span class="why">White: ${why}. Not white: ${n} − ${r} = ${n - r}</span>`, solution:`${n} − ${a}/${b} of ${n} = ${n - r}` };
    return { text:`${frac(1, b)} of a number is ${m}. What is the number?`, answer:n, key:`inv1/${b}=${m}`,
      explain:`<b>${n}</b><span class="why">There are ${b} equal parts of ${m}: ${m} × ${b} = ${n}</span>`, solution:`1/${b} of ${n} = ${m}` };
  }
};

/* ---------- Tenths and hundredths ---------- */
const tenths = {
  id:"fr-tenths", name:"Tenths and hundredths", emoji:"🔟",
  desc:`A tenth is 1 of 10 equal parts: ${frac(1,10)} = 0.1. A hundredth is 1 of 100 equal parts: ${frac(1,100)} = 0.01. Learn these too: ${frac(1,4)} = 0.25, ${frac(1,2)} = 0.5, ${frac(3,4)} = 0.75. Tap “Decimal point .” to type the point.`,
  levels:[
    { name:"Tenths", desc:"3/10 = 0.3" },
    { name:"Hundredths, ¼, ½, ¾", desc:"47/100 = 0.47   ·   ¾ = 0.75" },
    { name:"Counting and how many", desc:"Count up and down: 0.98, 0.99, □ · 1.01, 1.00, □ · hundredths in 0.6?" }
  ],
  make(lv){
    if (lv === 1){
      const n = rnd(1, 9);
      if (Math.random() < .5) return { text:`${frac(n, 10)} as a decimal =`, input:"decimal", answer:n / 10, key:`t${n}`,
        picture:Y4.draw.fracBar(10, n), explain:`<b>0.${n}</b><span class="why">${pl(n, "tenth")} = 0.${n}</span>`, solution:`${n}/10 = 0.${n}` };
      if (Math.random() < .5) return { text:`0.${n} = ${frac("□", 10)}`, answer:n, key:`d${n}`,
        explain:`<b>${n}</b>/10<span class="why">The first digit after the point is tenths: 0.${n} = ${pl(n, "tenth")}</span>`, solution:`0.${n} = ${n}/10` };
      return { text:"What decimal is coloured?", input:"decimal", answer:n / 10, picture:Y4.draw.fracBar(10, n), key:`p${n}`,
        explain:`<b>0.${n}</b><span class="why">${n} of the 10 parts are coloured: ${n}/10 = 0.${n}</span>`, solution:`${n}/10 = 0.${n}` };
    }
    if (lv === 2){
      const r = Math.random();
      if (r < .3){
        const f = pick([[1, 4, 0.25], [1, 2, 0.5], [3, 4, 0.75]]);
        if (Math.random() < .5) return { text:`${frac(f[0], f[1])} as a decimal =`, input:"decimal", answer:f[2], key:`k${f[0]}/${f[1]}`,
          explain:`<b>${f[2]}</b><span class="why">${f[0]}/${f[1]} = ${f[2] * 100}/100 = ${f[2]}</span>`, solution:`${f[0]}/${f[1]} = ${f[2]}` };
        const right = frac(f[0], f[1]);
        return { text:`${f[2]} as a fraction is…`, input:"choice", choices:shuffle([frac(1, 4), frac(1, 2), frac(3, 4), frac(Math.round(f[2] * 100), 10)].filter((c, i, A) => A.indexOf(c) === i)),
          answer:right, key:`kf${f[2]}`, explain:`${right}<span class="why">${f[2]} = ${f[2] * 100} hundredths = ${f[0]}/${f[1]}</span>`, solution:`${f[2]} = ${f[0]}/${f[1]}` };
      }
      const n = Math.random() < .3 ? rnd(1, 9) : rnd(11, 99);
      const d = dec(n / 100);
      if (r < .65) return { text:`${frac(n, 100)} as a decimal =`, input:"decimal", answer:n / 100, key:`h${n}`,
        picture:Y4.draw.hundredSquare(n), explain:`<b>${d}</b><span class="why">${pl(n, "hundredth")} = ${d}${n < 10 ? ". Don't forget the 0 in the tenths place!" : ""}</span>`, solution:`${n}/100 = ${d}` };
      return { text:`${d} = ${frac("□", 100)}`, answer:n, key:`hd${n}`,
        explain:`<b>${n}</b>/100<span class="why">${d} = ${pl(n, "hundredth")}</span>`, solution:`${d} = ${n}/100` };
    }
    const form = rnd(1, 3);
    if (form === 1){                                  // count in tenths or hundredths, across a whole number
      const step = Math.random() < .5 ? 1 : 10, whole = rnd(0, 4), down = Math.random() < .5;   // counting up or down
      const cross = whole * 100 + 100;                                            // the whole number it passes, in hundredths
      const start = down ? cross + rnd(1, 2) * step : cross + rnd(0, 1) * step;   // picked once for the whole sequence
      const terms = down ? [0, 1, 2, 3].map(i => start - i * step)                  // e.g. 1.02, 1.01, 1.00, 0.99
                         : [3, 2, 1, 0].map(i => start - i * step);                 // e.g. 0.98, 0.99, 1.00, 1.01
      const gap = rnd(1, 3);
      const show = terms.map((t, i) => i === gap ? "□" : (t / 100).toFixed(step === 10 ? 1 : 2)).join(", ");
      const fx = v => (v / 100).toFixed(step === 10 ? 1 : 2), W = (cross / 100).toFixed(2);
      const how = step === 1 ? `hundredths: ${down ? "− 0.01" : "+ 0.01"}` : `tenths: ${down ? "− 0.1" : "+ 0.1"}`;
      return { text:show, input:"decimal", answer:terms[gap] / 100, key:show,
        explain:`<b>${fx(terms[gap])}</b><span class="why">Counting ${down ? "down" : "up"} in ${how} each time. ${step === 1 ? (down ? `Before ${W} comes ${fx(cross - 1)}: one hundredth less than ${cross / 100}.` : `After ${fx(cross - 1)} comes the next whole number, ${W}.`) : ""}</span>`,
        solution:terms.map(fx).join(", ") };
    }
    if (form === 2){
      const t = rnd(1, 9);
      return { text:`How many hundredths are there in 0.${t}?`, answer:t * 10, key:`hin${t}`,
        explain:`<b>${t * 10}</b><span class="why">1 tenth = 10 hundredths, so ${pl(t, "tenth")} = ${t * 10} hundredths (0.${t} = 0.${t}0)</span>`, solution:`0.${t} = ${t * 10} hundredths` };
    }
    const n = rnd(11, 59);
    return { text:`How many tenths are there in ${dec(n / 10)}?`, answer:n, key:`tin${n}`,
      explain:`<b>${n}</b><span class="why">Each whole one is 10 tenths: ${Math.floor(n / 10)} × 10 + ${n % 10} = ${n}</span>`, solution:`${dec(n / 10)} = ${n} tenths` };
  }
};

/* ---------- Dividing by 10 and 100 ---------- */
const divide = {
  id:"fr-divide", name:"÷ 10 and ÷ 100", emoji:"➗",
  desc:"When you divide by 10, every digit moves one place to the right: ones become tenths, and tenths become hundredths. When you divide by 100, every digit moves two places to the right.",
  levels:[
    { name:"÷ 10", desc:"35 ÷ 10 = 3.5 · what is the 5 worth in the answer?" },
    { name:"÷ 100, and tenths ÷ 10", desc:"35 ÷ 100 = 0.35   ·   0.3 ÷ 10 = 0.03" },
    { name:"Missing numbers", desc:"□ ÷ 10 = 4.6   ·   63 ÷ □ = 0.63" }
  ],
  make(lv){
    if (Math.random() < .3){                          // the value of each digit in the answer: ones, tenths, hundredths
      const by = lv === 1 ? 10 : pick([10, 100]);
      let n; do { n = rnd(11, 99); } while (n % 10 === 0 || Math.floor(n / 10) === n % 10);
      const tens = Math.floor(n / 10), ones = n % 10, which = pick(["tens", "ones"]), d = which === "tens" ? tens : ones;
      const PLACE = by === 10 ? { tens:"ones", ones:"tenths" } : { tens:"tenths", ones:"hundredths" };
      const say = (k, place) => `${k} ${k === 1 ? place.replace(/s$/, "") : place}`;
      const right = say(d, PLACE[which]), r = dec(n / by);
      return { text:`${n} ÷ ${by} = ${r}. What is the ${d} worth in the answer?`, input:"choice",
        choices:["tens", "ones", "tenths", "hundredths"].map(pl => say(d, pl)), answer:right, key:`dv${n}/${by}${which}`,
        explain:`<b>${right}</b><span class="why">The ${d} was ${say(d, which)}; dividing by ${by} moved it ${by === 10 ? "one place" : "two places"} to the right.</span>${Y4.draw.decimalChart([[n, ""], [r, `÷ ${by}`]])}`,
        solution:`In ${r}, the ${d} is ${right}` };
    }
    if (lv > 1 && Math.random() < .35){              // tenths ÷ 10 make hundredths: 0.3 ÷ 10 = 0.03, 4.7 ÷ 10 = 0.47
      const t = Math.random() < .5 ? rnd(1, 9) : rnd(11, 99), v = dec(t / 10), r = dec(t / 100);
      return { text:`${v} ÷ 10 =`, input:"decimal", answer:t / 100, key:`t${t}/10`,
        explain:`<b>${r}</b><span class="why">Dividing by 10 moves every digit one place to the right, so tenths become hundredths.${t < 10 ? ` ${t} tenth${t === 1 ? "" : "s"} ÷ 10 = ${t} hundredth${t === 1 ? "" : "s"}.` : ""}</span>${Y4.draw.decimalChart([[v, ""], [r, "÷ 10"]])}`,
        solution:`${v} ÷ 10 = ${r}` };
    }
    const n = Math.random() < .35 ? rnd(1, 9) : rnd(11, 99);
    if (lv < 3 || Math.random() < .3){
      const by = lv === 1 ? 10 : lv === 2 ? 100 : pick([10, 100]), r = dec(n / by);
      return { text:`${n} ÷ ${by} =`, input:"decimal", answer:n / by, key:`${n}/${by}`,
        explain:`<b>${r}</b><span class="why">The digits move ${by === 10 ? "one place" : "two places"} to the right.</span>${Y4.draw.decimalChart([[n, ""], [r, `÷ ${by}`]])}`,
        solution:`${n} ÷ ${by} = ${r}` };
    }
    const by = pick([10, 100]), r = dec(n / by);
    if (Math.random() < .5) return { text:`□ ÷ ${by} = ${r}`, answer:n, key:`?/${by}=${r}`,
      explain:`□ = <b>${n}</b><span class="why">Multiply back: ${r} × ${by} = ${n}</span>${Y4.draw.decimalChart([[n, ""], [r, `÷ ${by}`]])}`, solution:`${n} ÷ ${by} = ${r}` };
    return { text:`${n} ÷ □ = ${r}`, answer:by, key:`${n}/?=${r}`,
      explain:`□ = <b>${by}</b><span class="why">The digits moved ${by === 10 ? "one place" : "two places"} to the right.</span>${Y4.draw.decimalChart([[n, ""], [r, `÷ ${by}`]])}`, solution:`${n} ÷ ${by} = ${r}` };
  }
};

/* ---------- Rounding and comparing decimals ---------- */
const compare = {
  id:"fr-compare", name:"Round and compare decimals", emoji:"⚖️",
  desc:"To round to the nearest whole number, look at the tenths: 5 or more rounds up. To compare decimals, look at the whole numbers first, then the tenths, then the hundredths. 0.4 is bigger than 0.38!",
  levels:[
    { name:"Round to a whole number", desc:"Round 3.7 to the nearest whole number" },
    { name:"<, > or =", desc:"0.4 ◯ 0.38" },
    { name:"Order four decimals", desc:"Which is the largest: 0.5, 0.45, 0.54, 0.05?" }
  ],
  make(lv){
    if (lv === 1){
      const w = rnd(0, 19), t = rnd(1, 9), v = w + t / 10, r = t >= 5 ? w + 1 : w;
      return { text:`Round ${dec(v)} to the nearest whole number.`, answer:r, key:`r${v}`,
        explain:`<b>${r}</b><span class="why">The tenths digit is ${t}, so round ${t >= 5 ? "up" : "down"}.</span>${Y4.draw.numberLine(w, w + 1, .1, [{ v, cls:"start", label:dec(v) }, { v:r, cls:"end" }], 5)}`,
        solution:`${dec(v)} → ${r}` };
    }
    if (lv === 2){
      const w = rnd(0, 9), a1 = rnd(1, 9);
      let A = w + a1 / 10, B;
      const kind = rnd(1, 4);
      if (kind === 1) B = w + rnd(1, 9) / 10 + rnd(1, 9) / 100;                    // 0.4 vs 0.38
      else if (kind === 2) B = w + rnd(1, 99) / 100;
      else if (kind === 3) B = A;                                                    // 0.5 vs 0.50
      else B = rnd(0, 9) + rnd(1, 99) / 100;
      if (Math.random() < .5) [A, B] = [B, A];
      const ta = kind === 3 && Math.random() < .5 ? A.toFixed(2) : dec(A), tb = dec(B);
      const sign = A > B + 1e-9 ? ">" : A < B - 1e-9 ? "<" : "=";
      const pa = A.toFixed(2), pb = B.toFixed(2);
      return { text:`${ta} ◯ ${tb}`, input:"choice", choices:["<", ">", "="], answer:sign, key:`${ta}?${tb}`,
        explain:`${ta} <b>${sign}</b> ${tb}<span class="why">Write them with the same number of digits: ${pa} and ${pb}. ${sign === "=" ? "They are the same." : `${sign === ">" ? pa : pb} is bigger.`}</span>`,
        solution:`${ta} ${sign} ${tb}` };
    }
    const w = rnd(0, 5), d1 = rnd(1, 9);
    let d2; do { d2 = rnd(1, 9); } while (d2 === d1);
    const set = [w + d1 / 10, w + d1 / 10 + d2 / 100, w + d2 / 10 + d1 / 100, w + d2 / 100].map(v => +v.toFixed(2));
    const nums = shuffle([...new Set(set)]), big = Math.random() < .5;
    const sorted = nums.slice().sort((x, y) => x - y), ans = dec(big ? sorted[sorted.length - 1] : sorted[0]);
    return { text:`Which is the ${big ? "largest" : "smallest"}?`, input:"choice", choices:nums.map(dec), answer:ans, key:nums.join("|") + big,
      explain:`<b>${ans}</b><span class="why">With two decimal places: ${sorted.map(v => v.toFixed(2)).join(" < ")}</span>`,
      solution:`${big ? "Largest" : "Smallest"}: ${ans}` };
  }
};

/* ---------- Money and measures ---------- */
const ITEMS = [["a comic", 120, 480], ["a pen", 45, 199], ["a sandwich", 150, 395], ["a toy car", 199, 650], ["a drink", 65, 175], ["a book", 299, 799], ["a ball", 250, 899]];
const priceOf = it => Math.round(rnd(it[1], it[2]) / 5) * 5;
const moneyMeasures = {
  id:"fr-money", name:"Money and measures", emoji:"💷",
  desc:"£1 = 100p, so £3.45 = 345p. Line up the decimal points when you add or subtract. Tap “Decimal point .” to type the point.",
  levels:[
    { name:"Pounds and pence", desc:"£3.45 = □p   ·   275p = £□   ·   £2.35 + £1.40" },
    { name:"Change", desc:"Pay with £5 for something costing £2.65" },
    { name:"Two steps", desc:"Buy two things and work out the change   ·   ribbons and weights" }
  ],
  make(lv){
    if (lv === 1){
      const p = rnd(105, 995), form = rnd(1, 3);
      if (form === 1) return { text:`How many pence is ${money(p)}?`, answer:p, suffix:"p", maxLen:4, key:`p${p}`,
        explain:`<b>${p}p</b><span class="why">£1 = 100p, so ${money(p)} = ${p}p</span>`, solution:`${money(p)} = ${p}p` };
      if (form === 2) return { text:`Write ${p}p in pounds.`, input:"decimal", prefix:"£", answer:p / 100, key:`l${p}`,
        explain:`<b>${money(p)}</b><span class="why">100p = £1, so ${p}p = ${money(p)}</span>`, solution:`${p}p = ${money(p)}` };
      const a = rnd(110, 550), b = rnd(105, 440);
      return { text:`${money(a)} + ${money(b)} =`, input:"decimal", prefix:"£", answer:(a + b) / 100, key:`${a}+${b}`,
        explain:`<b>${money(a + b)}</b><span class="why">In pence: ${a}p + ${b}p = ${a + b}p = ${money(a + b)}</span>`, solution:`${money(a)} + ${money(b)} = ${money(a + b)}` };
    }
    if (lv === 2){
      const it = pick(ITEMS), cost = priceOf(it), paid = [500, 1000, 2000].find(x => x > cost);
      return { text:`${pick(NAMES)} buys ${it[0]} for ${money(cost)} and pays with ${money(paid).replace(".00", "")}. How much change?`, input:"decimal", prefix:"£", answer:(paid - cost) / 100,
        key:`c${cost}/${paid}`,
        explain:`<b>${money(paid - cost)}</b><span class="why">${money(paid)} − ${money(cost)} = ${money(paid - cost)} (in pence: ${paid} − ${cost} = ${paid - cost})</span>`,
        solution:`${money(paid)} − ${money(cost)} = ${money(paid - cost)}` };
    }
    const form = rnd(1, 3);
    if (form === 1){
      let i1, i2; do { i1 = pick(ITEMS); i2 = pick(ITEMS); } while (i1 === i2);
      const c1 = priceOf(i1), c2 = priceOf(i2), paid = [500, 1000, 2000].find(x => x > c1 + c2);
      return { text:`${pick(NAMES)} buys ${i1[0]} for ${money(c1)} and ${i2[0]} for ${money(c2)}, and pays with ${money(paid).replace(".00", "")}. How much change?`,
        input:"decimal", prefix:"£", answer:(paid - c1 - c2) / 100, key:`cc${c1}/${c2}/${paid}`,
        explain:`<b>${money(paid - c1 - c2)}</b><span class="why">Step 1: ${money(c1)} + ${money(c2)} = ${money(c1 + c2)}<br>Step 2: ${money(paid)} − ${money(c1 + c2)} = ${money(paid - c1 - c2)}</span>`,
        solution:`${money(paid)} − (${money(c1)} + ${money(c2)}) = ${money(paid - c1 - c2)}` };
    }
    if (form === 2){                                  // lengths in tenths of a metre
      const L = rnd(30, 60), a = rnd(5, 15), b = rnd(5, 15);
      return { text:`A ribbon is ${dec(L / 10)} m long. ${dec(a / 10)} m is cut off for a present and ${dec(b / 10)} m for a card. How much ribbon is left?`,
        input:"decimal", suffix:" m", answer:(L - a - b) / 10, key:`rb${L}/${a}/${b}`,
        explain:`<b>${dec((L - a - b) / 10)} m</b><span class="why">Step 1: ${dec(a / 10)} + ${dec(b / 10)} = ${dec((a + b) / 10)}<br>Step 2: ${dec(L / 10)} − ${dec((a + b) / 10)} = ${dec((L - a - b) / 10)}</span>`,
        solution:`${dec(L / 10)} − ${dec(a / 10)} − ${dec(b / 10)} = ${dec((L - a - b) / 10)} m` };
    }
    const a = rnd(105, 295), b = rnd(40, a - 20);   // weights in hundredths of a kg
    return { text:`A bag of apples weighs ${dec(a / 100)} kg and a bag of pears weighs ${dec(b / 100)} kg. How much heavier are the apples?`,
      input:"decimal", suffix:" kg", answer:(a - b) / 100, key:`kg${a}/${b}`,
      explain:`<b>${dec((a - b) / 100)} kg</b><span class="why">${(a / 100).toFixed(2)} − ${(b / 100).toFixed(2)} = ${((a - b) / 100).toFixed(2)}. Line up the decimal points!</span>`,
      solution:`${dec(a / 100)} − ${dec(b / 100)} = ${dec((a - b) / 100)} kg` };
  }
};

/* ---------- 📖 Learn it: the words and the method for each skill (fixed pictures, the same every time) ---------- */
const { sec, fig, cards, BREAK } = Y4.learn;
const D = Y4.draw;
const TYPE_FRAC = "To type a fraction: type the top number, tap <b>Bottom number ⬇</b>, then type the bottom number.";
const TYPE_DEC = "To type a decimal, tap <b>Decimal point .</b> for the point.";
/* `total` dots shared into `groups` equal boxes; the first `on` boxes are coloured */
function groupsPic(total, groups, on){
  const per = total / groups, bw = 26 + per * 22, gap = 10, W = groups * (bw + gap) - gap + 4, H = 52;
  let s = "";
  for (let g = 0; g < groups; g++){
    const x = 2 + g * (bw + gap);
    s += `<rect class="pie ${g < on ? "on" : ""}" x="${x}" y="4" width="${bw}" height="40" rx="8"/>`;
    for (let i = 0; i < per; i++) s += `<circle cx="${x + 24 + i * 22}" cy="24" r="7" class="nl-pt"/>`;
  }
  return `<div class="fbar"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg></div>`;
}
/* a column sum with the answer filled in (the answer has as many characters as the longer number) */
const colDone = (top, op, bottom, ans) => { let i = 0; const a = String(ans).split("");
  return D.column(top, op, bottom, a.length).replace(/<span class="">\u200b<\/span>/g, () => `<span class="">${a[i++]}</span>`); };
/* boxes with a number written in each (for "1/5 of a number is 6") */
function boxesPic(n, label){
  const bw = 60, W = n * bw + 4;
  let s = "";
  for (let i = 0; i < n; i++) s += `<rect class="pie ${i === 0 ? "on" : ""}" x="${2 + i * bw}" y="4" width="${bw}" height="44" rx="4"/><text x="${2 + i * bw + bw / 2}" y="33" class="nl-lab">${label}</text>`;
  return `<div class="fbar"><svg viewBox="0 0 ${W} 52" aria-hidden="true">${s}</svg></div>`;
}

equivalent.learn = () =>
  sec("The top and the bottom number",
    `The <b>bottom number</b> (the <b>denominator</b>) says how many <b>equal parts</b> the whole is cut into. The <b>top number</b> (the <b>numerator</b>) says how many of those parts you have.`,
    fig(D.fracBar(5, 3, "3/5"), `Cut into 5 equal parts, 3 coloured: ${frac(3, 5)}`, "wide")) +
  sec("Equivalent fractions",
    "<b>Equivalent</b> means <b>the same amount</b>. Cut each part into smaller parts: you get more parts, but the coloured amount stays the same.",
    fig(D.fracBar(3, 2, "2/3") + D.fracBar(6, 4, "4/6") + D.fracBar(12, 8, "8/12"), `${frac(2, 3)} = ${frac(4, 6)} = ${frac(8, 12)}: the same amount is coloured`, "wide")) +
  sec("Finding a missing number",
    `Whatever you do to the bottom, do the same to the top. <b>Multiply</b> to make bigger numbers, <b>divide</b> to make smaller ones.<ol class="learn-steps">
      <li>${frac(3, 5)} = ${frac("□", 40)}: How do you get from 5 to 40? 40 ÷ 5 = <b>8</b>, so it's × 8. Do the same to the top: 3 × 8 = <b>24</b>.</li>
      <li>${frac(14, 35)} = ${frac(2, "□")}: How do you get from 14 to 2? 14 ÷ 2 = <b>7</b>, so it's ÷ 7. Do the same to the bottom: 35 ÷ 7 = <b>5</b>.</li></ol>`) +
  sec("Don't add!",
    `Adding the same number to the top and bottom does <b>not</b> work. ${frac(1, 2)} → ${frac(2, 3)} (adding 1 to both) is a different amount. To check a choice, ask: were the top and bottom <b>multiplied</b> by the same number? ${frac(4, 10)}: 2 × 2 = 4 and 5 × 2 = 10. Yes, so ${frac(4, 10)} = ${frac(2, 5)}. ${frac(4, 7)}: no.`,
    fig(D.fracBar(2, 1, "1/2") + D.fracBar(3, 2, "2/3"), `${frac(1, 2)} and ${frac(2, 3)} are not the same`, "wide")) +
  sec("Simplest form",
    `To <b>simplify</b>, divide the top and bottom by the same number. Keep going until the top and bottom are not in the same times table (except the 1 times table). ${TYPE_FRAC}<ol class="learn-steps">
      <li>${frac(18, 24)}: both are even, ÷ 2 → ${frac(9, 12)}</li>
      <li>${frac(9, 12)}: both are in the 3 times table, ÷ 3 → ${frac(3, 4)}</li>
      <li>Nothing divides 3 and 4 again, so ${frac(3, 4)} is the simplest form.</li></ol>`);

addSub.learn = () =>
  sec("Same bottom number: add the tops",
    `When the bottom numbers are the same, the parts are the same size, so just count them. <b>Add the top numbers</b> and <b>keep the bottom number</b>. Don't add the bottoms! ${TYPE_FRAC}`,
    fig(D.fracBar(15, 4, "4/15") + D.fracBar(15, 7, "7/15") + D.fracBar(15, 11, "11/15"), `${frac(4, 15)} + ${frac(7, 15)} = ${frac(11, 15)}: 4 + 7 = 11, the bottom stays 15`, "wide")) +
  sec("Subtracting",
    `Take away the top numbers and keep the bottom: ${frac(13, 15)} − ${frac(6, 15)} = ${frac(7, 15)}, because 13 − 6 = 7.`) +
  sec("One whole",
    `A whole is all the parts: 1 = ${frac(8, 8)} = ${frac(5, 5)} = ${frac(10, 10)}. So to work out 1 − ${frac(4, 15)}, change the 1 into ${frac(15, 15)}: ${frac(15, 15)} − ${frac(4, 15)} = ${frac(11, 15)}.`,
    fig(D.fracBar(15, 15, "1"), `1 whole = ${frac(15, 15)}`, "wide") + fig(D.fracBar(15, 11, "11/15"), `Take 4 away: ${frac(11, 15)} left`, "wide")) +
  sec("Three fractions",
    `Work from left to right, one step at a time: ${frac(3, 20)} + ${frac(9, 20)} − ${frac(5, 20)}. First 3 + 9 = 12, then 12 − 5 = 7, so the answer is ${frac(7, 20)}.`) +
  sec("A missing part",
    `${frac(4, 15)} + ${frac("□", 15)} = ${frac(13, 15)}: what do you add to 4 to make 13? Take away to find it: 13 − 4 = 9. Type just the missing number, <b>9</b>.`);

ofAmount.learn = () =>
  sec("A unit fraction of an amount",
    `A <b>unit fraction</b> has 1 on top, like ${frac(1, 4)}. To find ${frac(1, 4)} of 12, share 12 into 4 equal groups. One group is 3. So you just <b>divide by the bottom number</b>: 12 ÷ 4 = 3.`,
    fig(groupsPic(12, 4, 1), `${frac(1, 4)} of 12 = 3`, "wide")) +
  sec("Any fraction of an amount",
    `<ol class="learn-steps"><li><b>Divide by the bottom number</b> to find one part.</li><li><b>Multiply by the top number</b> because you want that many parts.</li></ol>
      ${frac(3, 4)} of 12: 12 ÷ 4 = 3, then 3 × 3 = 9.`,
    fig(groupsPic(12, 4, 3), `${frac(3, 4)} of 12 = 9: 3 of the 4 groups`, "wide")) +
  sec("What is left?",
    `Read the question carefully. If it asks how many are <b>left</b>, or how many are <b>not</b> something, find the fraction first, then take it away from the whole. A shop has 30 apples and sells ${frac(2, 3)} of them: 30 ÷ 3 = 10, 10 × 2 = 20 sold, so 30 − 20 = <b>10</b> are left.`) +
  sec("Working backwards",
    `${frac(1, 5)} of a number is 6. That means the number is cut into 5 equal parts and each part is 6. So <b>multiply</b>: 6 × 5 = 30.`,
    fig(boxesPic(5, 6), `5 parts of 6 make 30`, "wide"));

tenths.learn = () =>
  sec("Tenths",
    `Cut 1 whole into 10 equal parts: each part is <b>one tenth</b>, ${frac(1, 10)} = 0.1. The first digit after the <b>decimal point</b> is the tenths. ${TYPE_DEC}`,
    fig(D.fracBar(10, 3), `3 parts out of 10: ${frac(3, 10)} = 0.3`, "wide") + fig(D.decimalChart([["0.3", "3 tenths"]]), "")) +
  sec("Hundredths",
    `Cut 1 whole into 100 equal parts: each is <b>one hundredth</b>, ${frac(1, 100)} = 0.01. The second digit after the point is the hundredths.`,
    fig(D.hundredSquare(23), `${frac(23, 100)} = 0.23: 2 whole rows (2 tenths) and 3 more squares (3 hundredths)`) +
    fig(D.decimalChart([["0.23", "23 hundredths"]]), "")) +
  sec("Don't forget the 0",
    `${frac(7, 100)} is 7 hundredths, so the 7 goes in the hundredths place and a 0 holds the tenths place: 0.07, not 0.7.`,
    fig(D.decimalChart([["0.7", "7 tenths"], ["0.07", "7 hundredths"]]), "")) +
  sec("Halves and quarters",
    `Learn these by heart. ${frac(1, 2)} = ${frac(50, 100)} = 0.5 · ${frac(1, 4)} = ${frac(25, 100)} = 0.25 · ${frac(3, 4)} = ${frac(75, 100)} = 0.75`,
    fig(D.hundredSquare(25), frac(1, 4) + " = 0.25") + fig(D.hundredSquare(50), frac(1, 2) + " = 0.5") + fig(D.hundredSquare(75), frac(3, 4) + " = 0.75")) +
  sec("Counting in tenths and hundredths",
    `<ol class="learn-steps"><li>Up in tenths: 0.8, 0.9, <b>1.0</b>. 10 tenths make a whole.</li><li>Up in hundredths: 2.98, 2.99, <b>3.00</b>.</li><li>Down in tenths: 1.1, 1.0, <b>0.9</b>.</li><li>Down in hundredths: 3.01, 3.00, <b>2.99</b>.</li></ol>`,
    fig(D.numberLine(.6, 1.4, .1, [{ v:1, cls:"end", label:"1.0" }]), "Counting in tenths across 1: 0.8, 0.9, 1.0, 1.1, 1.2", "wide")) +
  sec("How many tenths? How many hundredths?",
    "1 whole = <b>10 tenths</b>, and 1 tenth = <b>10 hundredths</b>. In 6.3, the 6 wholes are 60 tenths. Add the 3 tenths: 60 + 3 = <b>63 tenths</b>. And 0.8 = 0.80 = <b>80 hundredths</b>.");

divide.learn = () =>
  sec("÷ 10: one place to the right",
    `When you divide by 10, every digit moves <b>one place to the right</b>: tens become ones, and ones become tenths. ${TYPE_DEC}`,
    fig(D.decimalChart([[46, ""], ["4.6", "÷ 10"]]), "46 ÷ 10 = 4.6", "wide")) +
  sec("÷ 100: two places to the right",
    "When you divide by 100, every digit moves <b>two places to the right</b>. If the ones place is empty, write a 0 there. If the tenths place is empty, write a 0 there too: 8 ÷ 100 = 0.08.",
    fig(D.decimalChart([[46, ""], ["0.46", "÷ 100"]]), "46 ÷ 100 = 0.46") + fig(D.decimalChart([[8, ""], ["0.08", "÷ 100"]]), "8 ÷ 100 = 0.08")) +
  sec("Tenths ÷ 10",
    "Every digit moves one place to the right. Ones become tenths. Tenths become hundredths. So 5.2 ÷ 10 = 0.52.",
    fig(D.decimalChart([["0.6", ""], ["0.06", "÷ 10"]]), "0.6 ÷ 10 = 0.06") + fig(D.decimalChart([["5.2", ""], ["0.52", "÷ 10"]]), "5.2 ÷ 10 = 0.52")) +
  sec("What is a digit worth?",
    "Look at the column the digit lands in: T = tens, O = ones, t = tenths, h = hundredths. In 4.6 the 4 is worth 4 <b>ones</b> and the 6 is worth 6 <b>tenths</b>. In 0.46 the 4 is worth 4 <b>tenths</b> and the 6 is worth 6 <b>hundredths</b>.") +
  sec("Missing numbers",
    `<ol class="learn-steps"><li>□ ÷ 10 = 7.2: use the inverse and multiply back. 7.2 × 10 = <b>72</b> (the digits move back to the left).</li>
      <li>53 ÷ □ = 0.53: count how many places the digits moved. Two places, so it was <b>÷ 100</b>. One place would be ÷ 10.</li></ol>`);

compare.learn = () =>
  sec("Rounding to the nearest whole number",
    "Look at the <b>tenths</b> digit (just after the point). 1, 2, 3 or 4: round <b>down</b> (the whole number stays). 5, 6, 7, 8 or 9: round <b>up</b> to the next whole number. Exactly halfway, like 6.5, rounds up to 7.",
    fig(D.numberLine(6, 7, .1, [{ v:6.3, cls:"start", label:"6.3" }, { v:6.8, cls:"start", label:"6.8" }], 5), "6.3 is nearer to 6, so it rounds to 6. 6.8 is nearer to 7, so it rounds to 7.", "wide")) +
  sec("Comparing: look at the places",
    "Compare the <b>whole numbers</b> first. If they are the same, compare the <b>tenths</b>, then the <b>hundredths</b>. 0.4 is bigger than 0.38: 4 tenths beat 3 tenths. Don't be tricked because 38 looks bigger than 4!",
    fig(D.decimalChart([["0.4", "4 tenths"], ["0.38", "3 tenths, 8 hundredths"]]), "")) +
  sec("Make them the same length",
    "A 0 on the end doesn't change a decimal: 0.4 = 0.40, and 0.5 = 0.50. Write both with two digits after the point, then compare: 0.40 and 0.38, and 40 hundredths is more than 38 hundredths.") +
  sec("<, > and =",
    "<b>&gt;</b> means <b>greater than</b> (bigger) and <b>&lt;</b> means <b>less than</b> (smaller). The open side always faces the bigger number: 0.4 &gt; 0.38, and 0.38 &lt; 0.4. Use <b>=</b> when they are the same amount, like 0.5 = 0.50.") +
  sec("Largest and smallest",
    "Put them in order using the same steps: whole numbers first, then tenths, then hundredths.",
    fig(D.decimalChart([["0.99", ""], ["1.09", ""], ["1.2", ""], ["1.21", ""]]), "Smallest to largest: 0.99, 1.09, 1.2 (= 1.20), 1.21"));

moneyMeasures.learn = () =>
  sec("Pounds and pence",
    `<b>£1 = 100p</b>. The pounds go before the point and the pence after it. The pence always have 2 digits: £6.08 = 608p, and 75p = £0.75. The £ or p sign is already there, so just type the number. ${TYPE_DEC}`,
    fig(D.coins([200, 200, 200, 5, 2, 1]), "£6.08 = 608p")) +
  sec("Adding money",
    "<b>Line up the decimal points</b> and add like whole numbers. Or change to pence: £2.36 + £1.48 = 236p + 148p = 384p = £3.84.",
    fig(colDone("2.36", "+", "1.48", "3.84"), "Points lined up, and the point goes straight down into the answer")) +
  sec("Change",
    `<b>Change</b> is the money you get back. Change = what you pay − the price. You can <b>count up</b> from the price:<ol class="learn-steps">
      <li>A toy costs £3.70 and you pay £5.</li>
      <li>£3.70 → £4 is 30p. £4 → £5 is £1.</li>
      <li>30p + £1 = <b>£1.30</b> change. (In pence: 500 − 370 = 130p.)</li>
      <li>Paying with £10 or £20? Keep hopping: £6.45 → £7 is 55p, £7 → £20 is £13. Change: <b>£13.55</b>.</li></ol>`) +
  sec("Two steps",
    "Buying two things? <b>Step 1:</b> add the prices to find the total. <b>Step 2:</b> take the total away from what you paid.") +
  sec("Metres and kilograms",
    "Decimals in measures work just like money: line up the points. A 6.4 m ribbon has 1.7 m and 0.9 m cut off: 1.7 + 0.9 = 2.6, then 6.4 − 2.6 = <b>3.8 m</b>. For kg, write both with 2 digits after the point: 3.20 − 0.85 = <b>2.35 kg</b>.",
    fig(colDone("3.20", "−", "0.85", "2.35"), "3.20 − 0.85, points lined up"));

Y4.TOPICS.push({ id:"fractions", title:"Fractions & Decimals", emoji:"🍕",
  skills:[equivalent, addSub, ofAmount, tenths, divide, compare, moneyMeasures] });
})();
