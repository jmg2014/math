/* Multiplication & division: the parts of section 3 of the curriculum beyond the times tables. */
(function(){
"use strict";
const { rnd, pick, shuffle, frac } = Y4;

/* ---------- Division facts ---------- */
function divFact(t, m){
  return { text:`${t * m} ÷ ${t} =`, answer:m, key:`${t * m}/${t}`, div:[t * m, t],   // div: recorded on the ÷ grid
    explain:`${t * m} ÷ ${t} = <b>${m}</b><span class="why">because ${m} × ${t} = ${t * m}</span>`,
    solution:`${t * m} ÷ ${t} = ${m}` };
}
const divFacts = {
  id:"md-div", name:"Division facts", emoji:"➗",
  desc:"Use your times tables backwards: 56 ÷ 7 = 8, because 8 × 7 = 56.",
  levels:[
    { name:"Easy tables", desc:"Dividing by 2, 3, 4, 5 and 10" },
    { name:"All tables", desc:"Dividing by any number up to 12" },
    { name:"Missing numbers", desc:"□ ÷ 6 = 8   ·   42 ÷ □ = 7   ·   9 × □ = 72" }
  ],
  make(lv){
    if (lv === 1) return divFact(pick([2,3,4,5,10]), rnd(1,12));
    const t = rnd(2,12), m = rnd(2,12), p = t * m;
    if (lv === 2) return divFact(t, m);
    const form = rnd(1,3);
    if (form === 1) return { text:`□ ÷ ${t} = ${m}`, answer:p, key:`?/${t}=${m}`, div:[p, t],
      explain:`<b>${p}</b> ÷ ${t} = ${m}<span class="why">The missing number is ${m} × ${t} = ${p}</span>`, solution:`${p} ÷ ${t} = ${m}` };
    if (form === 2) return { text:`${p} ÷ □ = ${m}`, answer:t, key:`${p}/?=${m}`, div:[p, t],
      explain:`${p} ÷ <b>${t}</b> = ${m}<span class="why">because ${m} × ${t} = ${p}</span>`, solution:`${p} ÷ ${t} = ${m}` };
    return { text:`${t} × □ = ${p}`, answer:m, key:`${t}x?=${p}`, div:[p, t],
      explain:`${t} × <b>${m}</b> = ${p}<span class="why">Work out ${p} ÷ ${t} = ${m}</span>`, solution:`${t} × ${m} = ${p}` };
  }
};

/* ---------- × 0, × 1 and three numbers ---------- */
const special = {
  id:"md-special", name:"× 0, × 1 and 3 numbers", emoji:"🎲",
  desc:"Multiplying by 0 and 1, dividing by 1, and multiplying three numbers together.",
  levels:[
    { name:"0 and 1", desc:"23 × 0   ·   1 × 45   ·   37 ÷ 1   ·   12 ÷ 12" },
    { name:"Three numbers", desc:"2 × 3 × 4 (do two of them first)" },
    { name:"Clever order", desc:"7 × 5 × 2: pick the easiest pair first" }
  ],
  make(lv){
    if (lv === 1){
      const n = rnd(2, 99);
      const forms = [
        [`${n} × 0 =`, 0, "Anything × 0 = 0"],
        [`0 × ${n} =`, 0, "0 × anything = 0"],
        [`${n} × 1 =`, n, "Anything × 1 stays the same"],
        [`1 × ${n} =`, n, "1 × anything stays the same"],
        [`${n} ÷ 1 =`, n, "Anything ÷ 1 stays the same"],
        [`${n} ÷ ${n} =`, 1, "A number ÷ itself = 1"],
        [`0 ÷ ${n} =`, 0, "0 shared out is still 0"]
      ];
      const [text, answer, why] = pick(forms);
      return { text, answer, explain:`${text} <b>${answer}</b><span class="why">${why}</span>`, solution:`${text} ${answer}` };
    }
    let a, b, c;
    if (lv === 2){
      do { a = rnd(2,5); b = rnd(2,5); c = rnd(2,6); } while (a * b * c > 72);
    } else {
      const pair = pick([[2,5],[5,2],[4,5],[5,4],[5,6],[2,10],[5,8],[3,10]]);
      c = rnd(3,9);
      [a, b, c] = shuffle([pair[0], pair[1], c]);
    }
    const p = a * b * c, text = `${a} × ${b} × ${c} =`;
    let why = `${a} × ${b} = ${a * b}, then ${a * b} × ${c} = ${p}`;
    if (lv === 3){
      const nums = [a, b, c];
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++){
        if ((nums[i] * nums[j]) % 10 === 0){
          const k = 3 - i - j, x = nums[i] * nums[j];
          why = `Do ${nums[i]} × ${nums[j]} = ${x} first, then ${x} × ${nums[k]} = ${p}. Order doesn't matter!`;
        }
      }
    }
    return { text, answer:p, explain:`${text} <b>${p}</b><span class="why">${why}</span>`, solution:`${text} ${p}` };
  }
};

/* ---------- Factor pairs ---------- */
function factorPairs(n){ const out = []; for (let a = 1; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]); return out; }
const listPairs = n => factorPairs(n).map(([a,b]) => `${a} × ${b}`).join(", ");
const factors = {
  id:"md-factors", name:"Factor pairs", emoji:"🧩",
  desc:"Factor pairs are two numbers that multiply to make a number. The factor pairs of 12 are 1 × 12, 2 × 6 and 3 × 4.",
  levels:[
    { name:"Missing factor", desc:"6 × □ = 24" },
    { name:"Is it a factor?", desc:"Is 7 a factor of 42? Yes or no" },
    { name:"Count the pairs", desc:"How many factor pairs does 36 have?" }
  ],
  make(lv){
    if (lv === 1){
      let n, pairs;
      do { n = rnd(12, 72); pairs = factorPairs(n).filter(([a]) => a > 1); } while (!pairs.length);
      let [a, b] = pick(pairs);
      if (Math.random() < .5) [a, b] = [b, a];
      return { text:`${a} × □ = ${n}`, answer:b, key:`${a}x?=${n}`,
        explain:`${a} × <b>${b}</b> = ${n}<span class="why">All the factor pairs of ${n}: ${listPairs(n)}</span>`, solution:`${a} × ${b} = ${n}` };
    }
    if (lv === 2){
      const n = rnd(12, 72), cands = [];
      for (let f = 2; f <= 12; f++) if (f < n) cands.push(f);
      const yesList = cands.filter(f => n % f === 0), noList = cands.filter(f => n % f !== 0);
      const yes = yesList.length && (Math.random() < .5 || !noList.length);
      const f = yes ? pick(yesList) : pick(noList);
      const answer = yes ? "Yes" : "No";
      const why = yes ? `${f} × ${n / f} = ${n}` : `${n} ÷ ${f} = ${Math.floor(n / f)} remainder ${n % f}`;
      return { text:`Is ${f} a factor of ${n}?`, input:"choice", choices:["Yes", "No"], answer, key:`${f}|${n}`,
        explain:`It's <b>${answer}</b><span class="why">${why}</span>`, solution:`${f} is ${yes ? "" : "not "}a factor of ${n}` };
    }
    const n = pick([12,16,18,20,24,28,30,32,36,40,42,44,45,48,50,54,56,60,63,64,72,80,84,90,96,100]);
    const k = factorPairs(n).length;
    return { text:`How many factor pairs does ${n} have?`, answer:k, key:`#${n}`,
      explain:`<b>${k}</b> pairs<span class="why">${listPairs(n)}. Don't forget 1 × ${n}!</span>`, solution:`${n} has ${k} factor pairs` };
  }
};

/* ---------- Written method ---------- */
function partials(a, m){
  const parts = String(a).split("").reverse().map((d, i) => +d * Math.pow(10, i)).filter(x => x > 0).reverse();
  if (parts.length === 1) return `${a} × ${m} = ${a * m}`;
  return parts.map(x => `${x} × ${m} = ${x * m}`).join(", ") + `<br>${parts.map(x => x * m).join(" + ")} = ${a * m}`;
}
const written = {
  id:"md-written", name:"Written multiplication", emoji:"📝",
  desc:"Multiply 2- and 3-digit numbers by a 1-digit number. Type the answer under the line, starting with the ones, just like on paper.",
  levels:[
    { name:"2-digit, no carrying", desc:"Like 32 × 3" },
    { name:"2-digit", desc:"Like 47 × 6" },
    { name:"3-digit", desc:"Like 347 × 6" }
  ],
  make(lv){
    let a, m;
    if (lv === 1){ m = rnd(2,4); const t = rnd(1, Math.floor(9 / m)), o = rnd(0, Math.floor(9 / m)); a = t * 10 + o; if (a < 11) a = 11; }
    else if (lv === 2){ m = rnd(3,9); a = rnd(13, 99); }
    else { m = rnd(3,9); a = rnd(102, 999); }
    const p = a * m;
    return { text:"", picture:Y4.draw.column(a, "×", m, 4), input:"column", answer:p, maxLen:4, key:`${a}x${m}`,
      explain:`${a} × ${m} = <b>${p}</b><span class="why">${partials(a, m)}</span>`, solution:`${a} × ${m} = ${p}` };
  }
};

/* ---------- Short division ("bus stop"), exact answers ---------- */
/* each step: digits so far → how many times the divisor fits, and what is exchanged into the next digit */
function shortDivSteps(n, m){
  const D = String(n).split("").map(Number), ans = [], carries = [0], steps = [];
  let rem = 0;
  D.forEach((d, i) => {
    const cur = rem * 10 + d, q = Math.floor(cur / m);
    rem = cur - q * m;
    ans.push(q);
    if (i < D.length - 1) carries.push(rem);
    steps.push(`${cur} ÷ ${m} = ${q}${rem ? ` remainder ${rem}` : ""}`);
  });
  return { ans:ans.join(""), carries, steps };
}
const shortDiv = {
  id:"md-shortdiv", name:"Short division", emoji:"🚌",
  desc:"Divide with the bus stop method. Work from the left: divide each digit, write the answer on top, and move any remainder to the next digit.",
  levels:[
    { name:"No remainders", desc:"Like 84 ÷ 4 or 693 ÷ 3" },
    { name:"Carry to the next digit", desc:"Like 72 ÷ 3" },
    { name:"3-digit numbers", desc:"Like 432 ÷ 6 or 216 ÷ 8" }
  ],
  make(lv){
    let n, m;
    if (lv === 1){                                   // every digit divides exactly
      m = rnd(2, 4);
      const digits = Math.random() < .6 ? 2 : 3, q = [rnd(1, Math.floor(9 / m))];
      for (let i = 1; i < digits; i++) q.push(rnd(0, Math.floor(9 / m)));
      n = +q.map(x => x * m).join("");
      if (n % m) n = m * 11;
    } else if (lv === 2){                            // 2-digit, the tens don't divide exactly
      do { m = rnd(2, 9); n = m * rnd(12, Math.floor(99 / m)); } while (n > 99 || Math.floor(n / 10) % m === 0);
    } else {                                         // 3-digit, at least one exchange
      do { m = rnd(3, 9); n = m * rnd(12, Math.floor(999 / m)); } while (n < 100 || n > 999 || shortDivSteps(n, m).carries.every(c => !c));
    }
    const q = n / m, w = shortDivSteps(n, m);
    return { text:`${n} ÷ ${m} =`, picture:Y4.draw.shortDiv(n, m), answer:q, maxLen:3, key:`${n}/${m}`,
      explain:`${n} ÷ ${m} = <b>${q}</b><span class="why">${w.steps.join(" · ")}</span>${Y4.draw.shortDiv(n, m, w.ans, w.carries)}`,
      solution:`${n} ÷ ${m} = ${q}` };
  }
};

/* ---------- Sharing problems ("3 cakes shared between 10 children") ---------- */
const THINGS = [
  { one:"cake", many:"cakes", shape:"round" }, { one:"pizza", many:"pizzas", shape:"round" },
  { one:"pie", many:"pies", shape:"round" }, { one:"chocolate bar", many:"chocolate bars", shape:"bar" },
  { one:"ribbon", many:"ribbons", shape:"bar" }, { one:"sandwich", many:"sandwiches", shape:"bar" }
];
const PEOPLE = [["children","child"], ["friends","friend"], ["players","player"], ["cousins","cousin"], ["pupils","pupil"]];
function sameAs(a, n){
  let x = a, y = n; while (y){ [x, y] = [y, x % y]; }
  return x > 1 ? ` (the same as ${frac(a / x, n / x)})` : "";
}
const sharing = {
  id:"md-sharing", name:"Sharing problems", emoji:"🍰",
  desc:`When things are shared equally, each person gets a fraction. 3 cakes shared between 10 children: each child gets ${frac(3,10)} of a cake.`,
  levels:[
    { name:"Share one thing", desc:"1 pizza shared between 4 friends" },
    { name:"Share more things", desc:"3 cakes shared between 10 children" },
    { name:"Word problems", desc:"Work backwards: how many cakes? how many children?" }
  ],
  make(lv){
    const th = pick(THINGS), [pp, p1] = pick(PEOPLE);
    let a, n;
    if (lv === 1){ a = 1; n = rnd(2,10); }
    else { n = rnd(3,10); a = rnd(2, Math.min(6, n - 1)); }
    const things = a === 1 ? `1 ${th.one} is` : `${a} ${th.many} are`;
    const ans = { n:a, d:n };
    const working = a === 1
      ? `Cut the ${th.one} into ${n} equal parts. Each ${p1} gets 1 part.`
      : `Cut each ${th.one} into ${n} equal parts. Each ${p1} gets 1 part from each ${th.one}, so ${a} parts of ${n}.`;
    const solution = `${a} ${a === 1 ? th.one : th.many} ÷ ${n} = ${a}/${n} each`;
    if (lv < 3 || Math.random() < .34){
      return { text:`${things} shared equally between ${n} ${pp}. What fraction of a ${th.one} does each ${p1} get?`,
        picture: lv < 3 ? Y4.draw.shares(a, n, false, th.shape) : "",
        input:"fraction", answer:ans, key:`${th.one}${a}/${n}`,
        explain:`Each ${p1} gets <b>${frac(a, n)}</b>${sameAs(a, n)}<span class="why">${working}</span>${Y4.draw.shares(a, n, true, th.shape)}`,
        solution };
    }
    if (Math.random() < .5){
      return { text:`Some ${th.many} were shared equally between ${n} ${pp}. Each ${p1} got ${frac(a, n)} of a ${th.one}. How many ${th.many} were there?`,
        answer:a, key:`c${a}/${n}`,
        explain:`There were <b>${a}</b><span class="why">${frac(a, n)} each means ${a === 1 ? `1 ${th.one}` : `${a} ${th.many}, each`} cut into ${n} parts: ${a} ÷ ${n} = ${a}/${n}</span>`,
        solution };
    }
    return { text:`${things} shared equally. Each ${p1} gets ${frac(a, n)} of a ${th.one}. How many ${pp} are there?`,
      answer:n, key:`p${a}/${n}`,
      explain:`There are <b>${n}</b> ${pp}<span class="why">The bottom number shows how many parts each ${th.one} is cut into, one for each ${p1}: ${a} ÷ ${n} = ${a}/${n}</span>`,
      solution };
  }
};

/* ---------- Mental maths: derived facts and swapping the order ---------- */
const mental = {
  id:"md-mental", name:"Mental maths", emoji:"💡",
  desc:"Use facts you know to work out bigger ones: 6 × 4 = 24, so 60 × 4 = 240 and 240 ÷ 6 = 40. And the order doesn't matter in multiplication: 7 × 8 = 8 × 7.",
  levels:[
    { name:"Swap and × 10, × 100", desc:"7 × 8 = 8 × □ · 6 × 10 · 45 × 100" },
    { name:"Tens", desc:"60 × 4 · 7 × 80 · 240 ÷ 6" },
    { name:"Hundreds, and using a fact", desc:"300 × 7 · 2400 ÷ 6 · 13 × 4 = 52, so 4 × 13 = □" }
  ],
  make(lv){
    const a = rnd(2, 12), b = rnd(2, 12), p = a * b;
    if (lv === 1){
      const form = rnd(1, 3);
      if (form === 1) return { text:`${a} × ${b} = ${b} × □`, answer:a, key:`sw${a}x${b}`,
        explain:`□ = <b>${a}</b><span class="why">Order doesn't matter when you multiply: ${a} × ${b} and ${b} × ${a} are both ${p}.</span>`, solution:`${a} × ${b} = ${b} × ${a}` };
      const n = form === 2 ? rnd(2, 99) : rnd(2, 99), by = form === 2 ? 10 : 100;
      return { text:`${n} × ${by} =`, answer:n * by, maxLen:5, key:`${n}x${by}`,
        explain:`<b>${n * by}</b><span class="why">× ${by}: every digit moves ${by === 10 ? "one place" : "two places"} to the left.</span>`, solution:`${n} × ${by} = ${n * by}` };
    }
    if (lv === 2){
      const form = rnd(1, 3), t = a * 10;
      if (form === 1) return { text:`${t} × ${b} =`, answer:t * b, maxLen:4, key:`${t}x${b}`,
        explain:`<b>${t * b}</b><span class="why">${a} × ${b} = ${p}, so ${t} × ${b} is ten times bigger: ${t * b}</span>`, solution:`${t} × ${b} = ${t * b}` };
      if (form === 2) return { text:`${b} × ${t} =`, answer:t * b, maxLen:4, key:`${b}x${t}`,
        explain:`<b>${t * b}</b><span class="why">${b} × ${a} = ${p}, so ${b} × ${t} = ${t * b}</span>`, solution:`${b} × ${t} = ${t * b}` };
      return { text:`${p * 10} ÷ ${b} =`, answer:a * 10, key:`${p * 10}/${b}`,
        explain:`<b>${a * 10}</b><span class="why">${p} ÷ ${b} = ${a}, so ${p * 10} ÷ ${b} is ten times bigger: ${a * 10}</span>`, solution:`${p * 10} ÷ ${b} = ${a * 10}` };
    }
    const form = rnd(1, 4);
    if (form === 1){ const h = rnd(2, 9) * 100, m = rnd(2, 9);
      return { text:`${h} × ${m} =`, answer:h * m, maxLen:4, key:`${h}x${m}`,
        explain:`<b>${h * m}</b><span class="why">${h / 100} × ${m} = ${h / 100 * m}, so ${h} × ${m} is a hundred times bigger: ${h * m}</span>`, solution:`${h} × ${m} = ${h * m}` }; }
    if (form === 2) return { text:`${p * 100} ÷ ${b} =`, answer:a * 100, maxLen:4, key:`${p * 100}/${b}`,
      explain:`<b>${a * 100}</b><span class="why">${p} ÷ ${b} = ${a}, so ${p * 100} ÷ ${b} = ${a * 100}</span>`, solution:`${p * 100} ÷ ${b} = ${a * 100}` };
    const x = rnd(13, 25), y = rnd(3, 9), q = x * y;
    if (form === 3) return { text:`${x} × ${y} = ${q}. So what is ${y} × ${x}?`, answer:q, key:`use${x}x${y}`,
      explain:`<b>${q}</b><span class="why">Swapping the order doesn't change the answer.</span>`, solution:`${y} × ${x} = ${x} × ${y} = ${q}` };
    return { text:`${x} × ${y} = ${q}. So what is ${q} ÷ ${y}?`, answer:x, key:`inv${x}x${y}`,
      explain:`<b>${x}</b><span class="why">Division undoes multiplication: ${x} × ${y} = ${q}, so ${q} ÷ ${y} = ${x}.</span>`, solution:`${q} ÷ ${y} = ${x}` };
  }
};

/* ---------- Multiply and add: grouping, splitting (distributive law), scaling, how many combinations ---------- */
const PACKS = [["eggs", "boxes", 6], ["pencils", "packs", 10], ["cakes", "trays", 12], ["stickers", "sheets", 8], ["crayons", "tubs", 9], ["biscuits", "packets", 7]];
const problemsMD = {
  id:"md-problems", name:"Multiply and add problems", emoji:"🧩",
  desc:"Some problems need multiplying and adding. You can split a number to multiply it: 39 × 7 = 30 × 7 + 9 × 7. “4 times as many” means multiply by 4. To count combinations, multiply the choices.",
  levels:[
    { name:"Groups and extras", desc:"4 boxes of 6 eggs and 3 loose eggs" },
    { name:"Splitting and scaling", desc:"39 × 7 = 30 × 7 + 9 × 7 · 4 times as tall" },
    { name:"Combinations", desc:"3 tops and 4 skirts: how many outfits?" }
  ],
  make(lv){
    const NAMES = ["Amir", "Bella", "Chen", "Dev", "Ella", "Femi", "Grace", "Hugo", "Isla", "Jack", "Kemi", "Leo", "Maya", "Noah", "Priya", "Zara"];
    if (lv === 1){
      const [thing, group, size] = pick(PACKS), g = rnd(2, 9), extra = rnd(1, size - 1), who = pick(NAMES), tot = g * size + extra;
      return { text:`${thing[0].toUpperCase() + thing.slice(1)} come in ${group} of ${size}. ${who} has ${g} full ${group} and ${extra} more ${thing}. How many ${thing} altogether?`,
        answer:tot, key:`gr${thing}${g}${extra}`,
        explain:`<b>${tot}</b><span class="why">Step 1: ${g} × ${size} = ${g * size}<br>Step 2: ${g * size} + ${extra} = ${tot}</span>`, solution:`${g} × ${size} + ${extra} = ${tot}` };
    }
    if (lv === 2){
      if (Math.random() < .5){
        const t = rnd(2, 9), o = rnd(1, 9), m = rnd(3, 9), n = t * 10 + o, r = n * m;
        return { text:`Split ${n} into ${t * 10} and ${o} to work out ${n} × ${m}.`, answer:r, maxLen:4, key:`sp${n}x${m}`,
          explain:`<b>${r}</b><span class="why">${t * 10} × ${m} = ${t * 10 * m}, and ${o} × ${m} = ${o * m}.<br>${t * 10 * m} + ${o * m} = ${r}</span>`, solution:`${n} × ${m} = ${t * 10 * m} + ${o * m} = ${r}` };
      }
      const k = rnd(2, 6);
      const [unit, make] = pick([
        ["kg", (b, k) => `A rock weighs ${b} kg. A boulder is ${k} times as heavy. How heavy is the boulder?`],
        ["cm", (b, k) => `A toy car is ${b} cm long. A toy bus is ${k} times as long. How long is the toy bus?`],
        ["cm", (b, k) => `A seedling is ${b} cm tall. A month later it is ${k} times as tall. How tall is it now?`],
        ["ml", (b, k) => `A small jug holds ${b} ml. A big jug holds ${k} times as much. How much does the big jug hold?`]]);
      const base = unit === "ml" ? rnd(2, 9) * 50 : rnd(3, 25), r = base * k;
      return { text:make(base, k), answer:r, suffix:` ${unit}`, maxLen:4, key:`sc${unit}${base}x${k}`,
        explain:`<b>${r} ${unit}</b><span class="why">${k} times as much means × ${k}: ${base} × ${k} = ${r}</span>`, solution:`${base} × ${k} = ${r} ${unit}` };
    }
    const [x, y, xs, ys, what] = pick([
      [rnd(2, 6), rnd(2, 6), "tops", "skirts", "outfits"], [rnd(2, 6), rnd(2, 6), "starters", "main courses", "different meals"],
      [rnd(2, 8), rnd(2, 5), "ice cream flavours", "toppings", "different ice creams (one flavour and one topping)"],
      [rnd(2, 6), rnd(2, 6), "hats", "scarves", "different hat-and-scarf pairs"]]);
    if (Math.random() < .3){                         // work backwards
      return { text:`There are ${x * y} ${what}, made from ${x} ${xs} and some ${ys}. How many ${ys} are there?`, answer:y, key:`cb${x}${y}${xs}`,
        explain:`<b>${y}</b><span class="why">${x} × □ = ${x * y}, so □ = ${x * y} ÷ ${x} = ${y}</span>`, solution:`${x} × ${y} = ${x * y} ${what}` };
    }
    return { text:`You can choose one of ${x} ${xs} and one of ${y} ${ys}. How many ${what} are there?`, answer:x * y, key:`cm${x}${y}${xs}`,
      explain:`<b>${x * y}</b><span class="why">Each of the ${x} ${xs} goes with each of the ${y} ${ys}: ${x} × ${y} = ${x * y}</span>`, solution:`${x} × ${y} = ${x * y} ${what}` };
  }
};

/* ---------- 📖 Learn it: the words and the method for each skill (fixed pictures, the same every time) ---------- */
const { sec, fig, cards, BREAK } = Y4.learn;
/* an array: rows × cols squares, all coloured */
const arr = (r, c) => { const cells = []; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) cells.push([i, j]); return Y4.draw.gridShape(cells, r, c); };
/* a finished column sum (same layout as Y4.draw.column, with the answer row filled in).
   carry (optional): carried digits, one per column counted from the ones (0 = none), written small above the top number */
function colDone(top, op, bottom, ans, carry){
  const A = String(top), B = String(bottom), R = String(ans), w = Math.max(A.length, B.length, R.length) + 1;
  const row = (s, lead, cls) => {
    const cells = [];
    for (let i = 0; i < w - s.length; i++) cells.push(i === 0 && lead ? lead : "");
    return `<div class="${cls || ""}">${cells.concat(s.split("")).map((c, i) => `<span class="${i === 0 && lead ? "op" : ""}">${c}</span>`).join("")}</div>`;
  };
  const small = carry ? `<div class="cs-carry">${Array.from({ length:w }, (_, i) => { const v = carry[w - 1 - i]; return `<span>${v ? `<small class="cs-s">${v}</small>` : "\u200b"}</span>`; }).join("")}</div>` : "";
  return `<div class="colsum">${small}${row(A)}${row(B, op, "u")}${row(R, "", "colans")}</div>`;
}
/* bars to compare: each row is [label, blocks]; one block is the same size in every row */
function blocks(rows){
  const u = 120, x0 = 96, h = 40, gap = 14, W = x0 + u * Math.max(...rows.map(r => r[1])) + 4, H = rows.length * (h + gap);
  let s = "";
  rows.forEach(([lab, k], r) => {
    const y = r * (h + gap) + 6;
    s += `<text x="${x0 - 10}" y="${y + h / 2 + 6}" class="fb-lab">${lab}</text>`;
    for (let i = 0; i < k; i++) s += `<rect class="pie on" x="${x0 + i * u}" y="${y}" width="${u - 3}" height="${h}" rx="3"/>`;
  });
  return `<div class="fbar"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg></div>`;
}

divFacts.learn = () =>
  sec("Times tables backwards",
    "Division is the <b>inverse</b> of multiplication: it undoes it. One times-table fact gives you two division facts.",
    fig(arr(3, 4), "3 rows of 4: 3 × 4 = 12, so 12 ÷ 3 = 4 and 12 ÷ 4 = 3")) +
  sec("How to work out 56 ÷ 7",
    "Ask: <b>how many 7s make 56?</b> Count up in 7s until you reach 56, or think of the times-table fact you know.",
    fig(Y4.draw.numberLine(0, 56, 7, [{ v:0, cls:"start" }, 7, 14, 21, 28, 35, 42, 49].map(v => typeof v === "number" ? { v } : v).concat([{ v:56, cls:"end" }]), 1), "7, 14, 21, 28, 35, 42, 49, 56: that's 8 sevens, so 56 ÷ 7 = 8", "wide")) +
  sec("Missing numbers",
    `Turn it round and use the fact you know:<ol class="learn-steps">
      <li>□ ÷ 4 = 9: the missing number is <b>9 × 4</b> = 36.</li>
      <li>35 ÷ □ = 5: what times 5 makes 35? 7 × 5 = 35, so □ = <b>7</b>.</li>
      <li>6 × □ = 54: work out <b>54 ÷ 6</b> = 9.</li></ol>`);

special.learn = () =>
  sec("Multiplying by 0",
    "8 × 0 means 8 groups of nothing, which is nothing. <b>Anything × 0 = 0</b>, and 0 × anything = 0. If you share out 0, everyone gets 0, so <b>0 ÷ anything = 0</b>.") +
  sec("Multiplying and dividing by 1",
    "8 × 1 means one group of 8, so it's still 8. <b>Anything × 1</b> or <b>1 × anything</b> stays the same. Dividing by 1 is sharing with just one person, who gets it all: <b>anything ÷ 1</b> stays the same.") +
  sec("A number ÷ itself",
    "Share 6 sweets between 6 children and each gets 1. <b>A number ÷ itself = 1</b>.",
    fig(arr(1, 6), "6 ÷ 6 = 1")) +
  sec("Three numbers",
    "Multiply <b>two of them first</b>, then multiply that answer by the third number.",
    cards([["", "3 × 2 × 4", "3 × 2 = 6, then 6 × 4 = 24"]])) +
  sec("Clever order",
    "The order doesn't matter when you multiply, so <b>pick the easiest pair first</b>. Look for two numbers that <b>multiply</b> to make 10, 20, 30 or 40, like 2 × 5, 4 × 5, 5 × 6, 5 × 8, 2 × 10 or 3 × 10. Multiplying by a tens number is easy: 2 × 9 = 18, so 20 × 9 = 180.",
    cards([["", "5 × 7 × 2", "Do 5 × 2 = 10 first, then 10 × 7 = 70"],
           ["", "4 × 9 × 5", "Do 4 × 5 = 20 first, then 20 × 9 = 180"]]));

mental.learn = () =>
  sec("Swap the order",
    "The order doesn't matter when you multiply: 3 × 5 and 5 × 3 are both 15. Turn the array round and it's still the same number of squares.",
    fig(arr(3, 5), "3 rows of 5 = 15") + fig(arr(5, 3), "5 rows of 3 = 15")) +
  sec("× 10 and × 100",
    "<b>× 10</b>: every digit moves <b>one place</b> to the left, and a 0 fills the ones. <b>× 100</b>: every digit moves <b>two places</b> to the left.",
    fig(Y4.draw.table(["", "Th", "H", "T", "O"], [["36", "", "", "3", "6"], ["36 × 10", "", "3", "6", "0"], ["36 × 100", "3", "6", "0", "0"]]), "", "wide")) +
  sec("Tens: use a fact you know",
    "If you know 3 × 4 = 12, then 30 × 4 is <b>ten times bigger</b>: 120. It works for dividing too: 12 ÷ 4 = 3, so 120 ÷ 4 = 30.",
    cards([["", "30 × 4", "3 × 4 = 12, so 30 × 4 = 120"],
           ["", "4 × 30", "4 × 3 = 12, so 4 × 30 = 120"],
           ["", "280 ÷ 7", "28 ÷ 7 = 4, so 280 ÷ 7 = 40"]], "three")) +
  sec("Hundreds",
    "Cover up the 0s to find a fact you know: 3200 ÷ 8 → 32 ÷ 8 = 4. Then put the two 0s back: <b>400</b>.",
    cards([["", "500 × 3", "5 × 3 = 15, so 500 × 3 = 1500"],
           ["", "3200 ÷ 8", "32 ÷ 8 = 4, so 3200 ÷ 8 = 400"]])) +
  sec("Use the fact you're given",
    "If a question tells you 16 × 5 = 80, you don't need to work anything out. Swap the order: <b>5 × 16 = 80</b> too. Division undoes multiplication: <b>80 ÷ 5 = 16</b>.");

factors.learn = () =>
  sec("Factors and factor pairs",
    "A <b>factor pair</b> is two numbers that multiply to make a number. Each array below has 12 squares, so 1 × 12, 2 × 6 and 3 × 4 are the factor pairs of 12. The numbers in them (1, 2, 3, 4, 6, 12) are its <b>factors</b>.",
    fig(arr(1, 12), "1 × 12", "wide") + fig(arr(2, 6), "2 × 6") + fig(arr(3, 4), "3 × 4")) +
  sec("A missing factor",
    "For 7 × □ = 28, ask: <b>how many 7s make 28?</b> Count in 7s (7, 14, 21, 28) or work out 28 ÷ 7. The missing factor is 4.") +
  sec("Is it a factor?",
    "Try dividing. If it goes in <b>exactly</b>, with nothing left over, it's a factor. If there's a remainder, it isn't.",
    cards([["", "Is 5 a factor of 35?", "<b>Yes</b>: 5 × 7 = 35"],
           ["", "Is 4 a factor of 30?", "<b>No</b>: 4 × 7 = 28 and 4 × 8 = 32. 30 ÷ 4 = 7 remainder 2"]])) +
  sec("Finding all the pairs",
    "Start with 1 and try 1, 2, 3, 4… in order. <b>Stop when the pair turns round</b> and you'd get one you already have. Don't forget 1 × the number! For a big number, use short division to test: 96 ÷ 6 = 16, no remainder, so 6 × 16 is a pair.",
    fig(Y4.draw.table(["Try", "Does it go into 14?"], [["1", "1 × 14 ✓"], ["2", "2 × 7 ✓"], ["3, 4, 5, 6", "no"], ["7", "7 × 2: that's 2 × 7 again, stop!"]]), "14 has 2 factor pairs", "wide")) +
  sec("Square numbers",
    "Some numbers have a pair made of the same number twice, like 4 × 4 = 16. These are <b>square numbers</b>. Count 4 × 4 as <b>one</b> pair. After it the pairs turn round, so stop.");

written.learn = () =>
  sec("Set it out in columns",
    "Write the big number on top and the one-digit number under its <b>ones</b>. Then multiply each digit, starting with the <b>ones</b>, then the tens, then the hundreds.",
    fig(colDone(41, "×", 2, 82), "1 × 2 = 2, then 4 × 2 = 8")) +
  sec("Carrying",
    `If a column makes 10 or more, write the <b>ones digit</b> in that column and <b>carry</b> the tens into the next column. Add the carried number on after you multiply that column.<ol class="learn-steps">
      <li>Ones: 8 × 3 = 24. Write 4, carry 2.</li>
      <li>Tens: 5 × 3 = 15, and 15 + 2 = 17. This is the last column, so write all of 17.</li></ol>`,
    fig(colDone(58, "×", 3, 174, [0, 2]), "58 × 3 = 174. The carried 2 is written small.")) +
  sec("Three digits",
    `Exactly the same, with one more column.<ol class="learn-steps">
      <li>Ones: 6 × 7 = 42. Write 2, carry 4.</li>
      <li>Tens: 2 × 7 = 14, and 14 + 4 = 18. Write 8, carry 1.</li>
      <li>Hundreds: 1 × 7 = 7, and 7 + 1 = 8. Write 8.</li></ol>`,
    fig(colDone(126, "×", 7, 882, [0, 4, 1]), "126 × 7 = 882")) +
  sec("Typing your answer",
    "Type the answer <b>ones first</b>, just like on paper. The digits fill the answer line from the right. For 174, type 4, then 7, then 1.") +
  sec("Check by partitioning",
    "Split the number into tens and ones, multiply each part, and add: 58 × 3 = 50 × 3 + 8 × 3 = 150 + 24 = 174.");

shortDiv.learn = () =>
  sec("The bus stop",
    "The number you're dividing goes <b>inside</b> the bus stop. The number you divide by waits <b>outside</b>. Work from the left: divide <b>one digit at a time</b> and write each answer <b>on top</b> of that digit.",
    fig(Y4.draw.shortDiv(66, 6), "66 ÷ 6 set out") + fig(Y4.draw.shortDiv(66, 6, "11"), "6 ÷ 6 = 1, then 6 ÷ 6 = 1")) +
  sec("A remainder? Exchange it",
    `Sometimes a digit doesn't divide exactly. Write on top how many times it goes. The amount left over is called the <b>remainder</b>. Write it as a small digit in front of the next digit. A remainder of 1 ten is 10 ones.<ol class="learn-steps">
      <li>7 ÷ 3 = 2 remainder 1. Write 2 on top.</li>
      <li>The 1 goes in front of the 5 to make 15.</li>
      <li>15 ÷ 3 = 5. Write 5 on top.</li></ol>`,
    fig(Y4.draw.shortDiv(75, 3, "25", [0, 1]), "75 ÷ 3 = 25")) +
  sec("Too small? Write 0",
    `If a digit is smaller than the number you divide by, it goes 0 times. Write 0 on top and exchange the whole digit into the next one. Some schools leave this space blank instead of writing 0. Both are fine.<ol class="learn-steps">
      <li>1 ÷ 2 = 0 remainder 1: the 1 goes in front of the 3.</li>
      <li>13 ÷ 2 = 6 remainder 1: the 1 goes in front of the 6.</li>
      <li>16 ÷ 2 = 8.</li></ol>`,
    fig(Y4.draw.shortDiv(136, 2, "068", [0, 1, 1]), "136 ÷ 2 = 68")) +
  sec("Bigger remainders",
    `259 ÷ 7.<ol class="learn-steps">
      <li>2 is too small, so write 0. The 2 goes in front of the 5 to make 25.</li>
      <li>How many 7s fit in 25? Find the biggest fact that fits: 7 × 3 = 21. Write 3 on top.</li>
      <li>25 − 21 = <b>4</b>, so the remainder is 4. The 4 goes in front of the 9 to make 49.</li>
      <li>49 ÷ 7 = 7. Answer: <b>37</b>.</li></ol>`,
    fig(Y4.draw.shortDiv(259, 7, "037", [0, 2, 4]), "259 ÷ 7 = 37")) +
  sec("Zeros in the answer",
    "A 0 at the <b>front</b> of the answer doesn't count: 068 is just 68. But a 0 in the <b>middle</b> does! In 614 ÷ 2, the 1 is too small, so it goes 0 times and is exchanged into the 4.",
    fig(Y4.draw.shortDiv(614, 2, "307", [0, 0, 1]), "6 ÷ 2 = 3 · 1 ÷ 2 = 0 remainder 1 · 14 ÷ 2 = 7")) +
  sec("Check it",
    "Multiplication is the inverse of division. Multiply your answer by the number outside: 68 × 2 = 136 ✓");

problemsMD.learn = () =>
  sec("Groups and extras",
    "Do it in <b>two steps</b>: multiply to count the full groups, then add the extras.",
    cards([["", "Crates of 4 cartons: 3 crates and 2 more cartons", "Step 1: 3 × 4 = 12<br>Step 2: 12 + 2 = 14"]])) +
  sec("Splitting a number",
    "To multiply a 2-digit number, <b>split</b> it into tens and ones. Multiply each part, then add the two answers.",
    cards([["", "26 × 4", "20 × 4 = 80, and 6 × 4 = 24.<br>80 + 24 = 104"]])) +
  sec("Times as many",
    "<b>“3 times as long”</b> means <b>× 3</b>, not + 3. The same for “times as heavy”, “times as tall” and “times as much”.",
    fig(blocks([["pencil", 1], ["ruler", 3]]), "A pencil is 9 cm. A ruler is 3 times as long: 9 × 3 = 27 cm", "wide")) +
  sec("How many combinations?",
    "If you choose one of each, every choice of one thing goes with every choice of the other. <b>Multiply</b> the number of choices.",
    fig(Y4.draw.table(["", "biscuit", "apple", "banana"], [["milk", "✓", "✓", "✓"], ["juice", "✓", "✓", "✓"]]), "2 drinks and 3 snacks: each ✓ is one choice, 2 × 3 = 6", "wide")) +
  sec("Working backwards",
    "If you know how many combinations there are, divide. There are 10 different snack boxes, each with one of 2 drinks and one snack. How many snacks are there? 2 × □ = 10, so □ = 10 ÷ 2 = 5 snacks.");

sharing.learn = () =>
  sec("Share one thing",
    `Cut it into <b>equal parts</b>, one part for each person. 1 pizza shared between 5 friends: each friend gets 1 part out of 5, which is ${frac(1, 5)}.`,
    fig(Y4.draw.shares(1, 5, true, "round"), `1 pizza between 5: ${frac(1, 5)} each`)) +
  sec("Share more things",
    `Cut <b>each</b> thing into equal parts, one for each person. Each person gets one part from every thing.`,
    fig(Y4.draw.shares(2, 5, true, "round"), `2 cakes between 5: each gets 1 part from each cake, 2 parts of 5, ${frac(2, 5)}`, "wide")) +
  sec("The quick way",
    `Sharing is dividing: things ÷ people. The number of things goes on <b>top</b> and the number of people on the <b>bottom</b>.`,
    cards([["", `2 ÷ 5 = ${frac(2, 5)}`, "2 cakes between 5 children"], ["", `3 ÷ 4 = ${frac(3, 4)}`, "3 bars between 4 friends"]])) +
  sec("Working backwards",
    `Each person got ${frac(3, 8)} of a pie. The <b>top</b> number tells you how many pies (3). The <b>bottom</b> number tells you how many people, because each pie was cut into one part for each person (8).`);

Y4.TOPICS.push({ id:"multiply-divide", title:"Multiplication & Division", emoji:"➗",
  skills:[divFacts, special, mental, factors, written, shortDiv, problemsMD, sharing] });
})();
