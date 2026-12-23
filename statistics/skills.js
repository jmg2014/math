/* Statistics: section 8 of the curriculum. All the data is made up at random each time. */
(function(){
"use strict";
const { rnd, pick, shuffle } = Y4;
const D = () => Y4.draw;
// say(item): how a question talks about the children in that group, e.g. "have a dog"
const THEMES = [
  { title:"Favourite fruit", items:["Apple", "Banana", "Grapes", "Orange", "Pear", "Mango"], icon:"🍎", days:"Apples eaten each day", say:i => `chose ${i.toLowerCase()}` },
  { title:"Favourite sport", items:["Football", "Swimming", "Tennis", "Netball", "Cricket", "Gym"], icon:"⚽", days:"Footballs sold each day", say:i => `chose ${i.toLowerCase()}` },
  { title:"Pets at home", items:["Dog", "Cat", "Fish", "Rabbit", "Hamster", "Bird"], icon:"🐶", days:"Dogs in the park each day", say:i => `have a ${i.toLowerCase()}` },
  { title:"How we get to school", items:["Walk", "Car", "Bus", "Bike", "Scooter", "Train"], icon:"🚌", days:"Buses past the school each day", say:i => i === "Walk" ? "walk to school" : `come by ${i.toLowerCase()}` },
  { title:"Favourite colour", items:["Red", "Blue", "Green", "Yellow", "Purple", "Pink"], icon:"⭐", days:"Stars won each day", say:i => `chose ${i.toLowerCase()}` }
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
// distinct values, so "the most" and "the least" always have one answer
function distinct(n, gen){ for (;;){ const v = Array.from({ length:n }, gen); if (new Set(v).size === n) return v; } }
const sum = a => a.reduce((x, y) => x + y, 0);
const tapName = g => g;

/* ---------- Bar charts ---------- */
function barQuestion(lv){
  const th = pick(THEMES), n = rnd(4, 5), items = shuffle(th.items.slice()).slice(0, n);
  let step, vals;
  if (lv === 1){ step = pick([1, 2]); vals = distinct(n, () => step * rnd(1, 10)); }
  else { step = pick([2, 5, 10]); const unit = step === 5 ? 5 : step / 2; vals = distinct(n, () => unit * rnd(1, Math.floor(step * 10 / unit))); }
  const max = step * 10, people = "children";
  const pic = tap => D().barChart(items, vals, { step, max, title:th.title, yLabel:`Number of ${people}`, tap });
  const read = (i, why) => ({ text:`How many children ${th.say(items[i])}?`,
    picture:pic(false), answer:vals[i], key:items.join() + vals.join() + "r" + i,
    explain:`<b>${vals[i]}</b><span class="why">${why || `Go to the top of the ${items[i]} bar, then across to the scale.`} Each line on the scale is ${step}.</span>`,
    solution:`${items[i]}: ${vals[i]}` });
  const form = rnd(1, lv === 1 ? 2 : 3);              // level 1: read or tap · level 2: read, tap or how many more
  if (lv < 3 && form === 1) return read(rnd(0, n - 1), lv === 2 ? "If a bar stops between two lines, it's halfway between them." : "");
  if (lv < 3 && form === 2){
    const most = Math.random() < .5, v = most ? Math.max(...vals) : Math.min(...vals), name = items[vals.indexOf(v)];
    return { text:`Tap the ${most ? "most" : "least"} popular choice.`, picture:pic(true), input:"tap", answer:name, tapText:tapName,
      key:items.join() + vals.join() + (most ? "M" : "L"), explain:`<b>${name}</b><span class="why">It has the ${most ? "tallest" : "shortest"} bar: ${v}.</span>`,
      solution:`${most ? "Most" : "Least"} popular: ${name} (${v})` };
  }
  if (lv === 2){
    let a, b; do { a = rnd(0, n - 1); b = rnd(0, n - 1); } while (vals[a] <= vals[b]);
    return { text:`How many more children ${th.say(items[a])} than ${th.say(items[b])}?`, picture:pic(false), answer:vals[a] - vals[b], key:items.join() + vals.join() + a + b,
      explain:`<b>${vals[a] - vals[b]}</b><span class="why">${items[a]} is ${vals[a]} and ${items[b]} is ${vals[b]}: ${vals[a]} − ${vals[b]} = ${vals[a] - vals[b]}</span>`,
      solution:`${vals[a]} − ${vals[b]} = ${vals[a] - vals[b]}` };
  }
  // level 3: totals and two steps
  const kind = rnd(th.title === "Pets at home" ? 2 : 1, 3);   // pets: a child can have several pets or none, so no "how many asked"
  if (kind === 1) return { text:`How many ${people} were asked altogether?`, picture:pic(false), answer:sum(vals), key:items.join() + vals.join() + "T",
    explain:`<b>${sum(vals)}</b><span class="why">Add up all the bars: ${vals.join(" + ")} = ${sum(vals)}</span>`, solution:`${vals.join(" + ")} = ${sum(vals)}` };
  let a, b, c; do { [a, b, c] = shuffle([...Array(n).keys()]).slice(0, 3); } while (vals[a] + vals[b] <= vals[c]);
  if (kind === 2) return { text:`How many children ${th.say(items[a])} or ${th.say(items[b])}?`, picture:pic(false), answer:vals[a] + vals[b], key:items.join() + vals.join() + "O" + a + b,
    explain:`<b>${vals[a] + vals[b]}</b><span class="why">${vals[a]} + ${vals[b]} = ${vals[a] + vals[b]}</span>`, solution:`${vals[a]} + ${vals[b]} = ${vals[a] + vals[b]}` };
  const t = vals[a] + vals[b];
  return { text:`How many more children ${th.say(items[a])} or ${th.say(items[b])} than ${th.say(items[c])}?`, picture:pic(false), answer:t - vals[c], key:items.join() + vals.join() + "D" + a + b + c,
    explain:`<b>${t - vals[c]}</b><span class="why">Step 1: ${vals[a]} + ${vals[b]} = ${t}<br>Step 2: ${t} − ${vals[c]} = ${t - vals[c]}</span>`,
    solution:`(${vals[a]} + ${vals[b]}) − ${vals[c]} = ${t - vals[c]}` };
}
const bars = {
  id:"st-bar", name:"Bar charts", emoji:"📊",
  desc:"Read a bar by going from its top straight across to the scale. Check what each line on the scale is worth first!",
  levels:[
    { name:"Read the bars", desc:"Scales in 1s and 2s" },
    { name:"Bigger scales", desc:"Scales in 2s, 5s and 10s · how many more?" },
    { name:"Totals", desc:"How many altogether? · two-step questions" }
  ],
  make:barQuestion
};

/* ---------- Pictograms ---------- */
const pictograms = {
  id:"st-picto", name:"Pictograms", emoji:"🍎",
  desc:"In a pictogram, each picture stands for more than one. Look at the key! Half a picture stands for half as many.",
  levels:[
    { name:"Each picture = 2", desc:"Count the pictures, then double" },
    { name:"Each picture = 4 or 10", desc:"Halves too · how many more?" },
    { name:"Totals and drawing", desc:"How many altogether? · how many pictures would show 40?" }
  ],
  make(lv){
    const th = pick(THEMES), per = lv === 1 ? 2 : pick([4, 10]), half = per / 2;
    const days = Math.random() < .5, labels = days ? DAYS.slice() : shuffle(th.items.slice()).slice(0, 5);
    const vals = distinct(labels.length, () => lv === 1 ? per * rnd(1, 8) : half * rnd(1, 16));   // halves only from level 2
    const title = days ? th.days : th.title;
    const pic = D().pictogram(labels.map((l, i) => [l, vals[i]]), th.icon, per, title);
    const name = l => days ? `on ${({ Mon:"Monday", Tue:"Tuesday", Wed:"Wednesday", Thu:"Thursday", Fri:"Friday" })[l]}` : `for ${l}`;
    const count = v => `${Math.floor(v / per)} whole picture${Math.floor(v / per) === 1 ? "" : "s"}${v % per ? " and a half" : ""}`;
    const read = i => ({ text:`How many does the pictogram show ${name(labels[i])}?`, picture:pic, answer:vals[i], key:labels.join() + vals.join() + i,
      explain:`<b>${vals[i]}</b><span class="why">${count(vals[i])}. Each picture is ${per}${vals[i] % per ? ` and half a picture is ${half}` : ""}: ${Math.floor(vals[i] / per)} × ${per}${vals[i] % per ? ` + ${half}` : ""} = ${vals[i]}</span>`,
      solution:`${labels[i]}: ${vals[i]}` });
    if (lv === 1) return read(rnd(0, labels.length - 1));
    if (lv === 2){
      if (Math.random() < .5) return read(rnd(0, labels.length - 1));
      let a, b; do { a = rnd(0, 4); b = rnd(0, 4); } while (vals[a] <= vals[b]);
      return { text:`How many more ${name(labels[a])} than ${name(labels[b])}?`, picture:pic, answer:vals[a] - vals[b], key:labels.join() + vals.join() + a + b,
        explain:`<b>${vals[a] - vals[b]}</b><span class="why">${vals[a]} − ${vals[b]} = ${vals[a] - vals[b]}</span>`, solution:`${vals[a]} − ${vals[b]} = ${vals[a] - vals[b]}` };
    }
    const form = rnd(1, 2);
    if (form === 1) return { text:"What is the total for all of them?", picture:pic, answer:sum(vals), key:labels.join() + vals.join() + "T",
      explain:`<b>${sum(vals)}</b><span class="why">${vals.join(" + ")} = ${sum(vals)}</span>`, solution:`Total: ${sum(vals)}` };
    const k = rnd(2, 9), target = k * per;
    return { text:`Each ${th.icon} stands for ${per}. How many ${th.icon} would you draw to show ${target}?`, answer:k, key:`draw${per}x${k}`,
      explain:`<b>${k}</b><span class="why">${target} ÷ ${per} = ${k}</span>`, solution:`${target} ÷ ${per} = ${k} pictures` };
  }
};

/* ---------- Tally charts and tables ---------- */
const tables = {
  id:"st-tables", name:"Tally charts and tables", emoji:"📋",
  desc:"In a tally chart each bundle of 5 is four lines with one across. A table can have more than one column: read along the row and down the column.",
  levels:[
    { name:"Tally charts", desc:"Count the tally marks" },
    { name:"Tables", desc:"How many more? · altogether?" },
    { name:"Two-way tables", desc:"Boys and girls · rows and columns" }
  ],
  make(lv){
    const th = pick(THEMES), items = shuffle(th.items.slice()).slice(0, 4);
    if (lv === 1){
      const vals = distinct(4, () => rnd(3, 19)), i = rnd(0, 3);
      const pic = `<div><div class="ch-title">${th.title}</div>${D().table(["", "Tally"], items.map((it, j) => [it, D().tally(vals[j])]))}</div>`;
      if (Math.random() < .7) return { text:`How many tally marks are there for ${items[i]}?`, picture:pic, answer:vals[i], key:items.join() + vals.join() + i,
        explain:`<b>${vals[i]}</b><span class="why">Count the bundles in 5s, then add the single lines: ${Math.floor(vals[i] / 5)} × 5 + ${vals[i] % 5} = ${vals[i]}</span>`, solution:`${items[i]}: ${vals[i]}` };
      return { text:`Which one has ${vals[i]} tally marks?`, picture:pic, input:"choice", choices:items, answer:items[i], key:items.join() + vals.join() + "w" + i,
        explain:`<b>${items[i]}</b><span class="why">${Math.floor(vals[i] / 5)} bundle${Math.floor(vals[i] / 5) === 1 ? "" : "s"} of 5 and ${vals[i] % 5} more = ${vals[i]}</span>`, solution:`${items[i]}: ${vals[i]}` };
    }
    if (lv === 2){
      const vals = distinct(4, () => rnd(12, 95)), pic = `<div><div class="ch-title">${th.title}</div>${D().table(["", "Number"], items.map((it, j) => [it, vals[j]]))}</div>`;
      const form = rnd(1, 3);
      if (form === 1){ let a, b; do { a = rnd(0, 3); b = rnd(0, 3); } while (vals[a] <= vals[b]);
        return { text:`How many more for ${items[a]} than for ${items[b]}?`, picture:pic, answer:vals[a] - vals[b], key:items.join() + vals.join() + a + b,
          explain:`<b>${vals[a] - vals[b]}</b><span class="why">${vals[a]} − ${vals[b]} = ${vals[a] - vals[b]}</span>`, solution:`${vals[a]} − ${vals[b]} = ${vals[a] - vals[b]}` }; }
      if (form === 2){ const [a, b] = shuffle([0, 1, 2, 3]).slice(0, 2);
        return { text:`How many for ${items[a]} and ${items[b]} altogether?`, picture:pic, answer:vals[a] + vals[b], key:items.join() + vals.join() + "+" + a + b,
          explain:`<b>${vals[a] + vals[b]}</b><span class="why">${vals[a]} + ${vals[b]} = ${vals[a] + vals[b]}</span>`, solution:`${vals[a]} + ${vals[b]} = ${vals[a] + vals[b]}` }; }
      const most = Math.random() < .5, v = most ? Math.max(...vals) : Math.min(...vals), name = items[vals.indexOf(v)];
      return { text:`Which was the ${most ? "most" : "least"} popular?`, picture:pic, input:"choice", choices:items, answer:name, key:items.join() + vals.join() + most,
        explain:`<b>${name}</b><span class="why">It has the ${most ? "biggest" : "smallest"} number: ${v}.</span>`, solution:`${most ? "Most" : "Least"}: ${name} (${v})` };
    }
    const boys = Array.from({ length:4 }, () => rnd(2, 15)), girls = Array.from({ length:4 }, () => rnd(2, 15));
    const pic = `<div><div class="ch-title">${th.title}</div>${D().table(["", "Boys", "Girls"], items.map((it, j) => [it, boys[j], girls[j]]))}</div>`;
    const i = rnd(0, 3), form = rnd(1, 4);
    if (form === 1){ const g = Math.random() < .5, v = g ? girls[i] : boys[i];
      return { text:`How many ${g ? "girls" : "boys"} ${th.say(items[i])}?`, picture:pic, answer:v, key:items.join() + boys.join() + girls.join() + "r" + i + g,
        explain:`<b>${v}</b><span class="why">Find the ${items[i]} row, then go across to the ${g ? "Girls" : "Boys"} column.</span>`, solution:`${g ? "Girls" : "Boys"}, ${items[i]}: ${v}` }; }
    if (form === 2) return { text:`How many children ${th.say(items[i])} altogether?`, picture:pic, answer:boys[i] + girls[i], key:items.join() + boys.join() + girls.join() + "a" + i,
      explain:`<b>${boys[i] + girls[i]}</b><span class="why">Boys + girls in the ${items[i]} row: ${boys[i]} + ${girls[i]} = ${boys[i] + girls[i]}</span>`, solution:`${boys[i]} + ${girls[i]} = ${boys[i] + girls[i]}` };
    if (form === 3 && boys[i] !== girls[i]){ const more = boys[i] > girls[i] ? "boys" : "girls", less = more === "boys" ? "girls" : "boys", d = Math.abs(boys[i] - girls[i]);
      return { text:`How many more ${more} than ${less} ${th.say(items[i])}?`, picture:pic, answer:d, key:items.join() + boys.join() + girls.join() + "m" + i,
        explain:`<b>${d}</b><span class="why">${Math.max(boys[i], girls[i])} − ${Math.min(boys[i], girls[i])} = ${d}</span>`, solution:`${Math.max(boys[i], girls[i])} − ${Math.min(boys[i], girls[i])} = ${d}` }; }
    const g = Math.random() < .5, col = g ? girls : boys;
    return { text:`How many ${g ? "girls" : "boys"} were asked altogether?`, picture:pic, answer:sum(col), key:items.join() + boys.join() + girls.join() + "c" + g,
      explain:`<b>${sum(col)}</b><span class="why">Add up the ${g ? "Girls" : "Boys"} column: ${col.join(" + ")} = ${sum(col)}</span>`, solution:`${col.join(" + ")} = ${sum(col)}` };
  }
};

/* ---------- Time graphs ---------- */
const GRAPHS = [
  { title:"Temperature in the playground", yLabel:"°C", unit:"°C", xs:["8:00", "9:00", "10:00", "11:00", "12:00", "13:00", "14:00"], step:2, max:24, halves:true,
    ask:a => `What was the temperature ${a}?`, change:(a, b) => `How much did the temperature rise between ${a} and ${b}?`,
    high:"When was the temperature highest?", most:"Between which two times did the temperature rise the most?",
    when:v => `When was the temperature ${v}°C?`, cmp:(a, b) => `How much warmer was it ${a} than ${b}?` },
  { title:"Height of a sunflower", yLabel:"cm", unit:" cm", xs:["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"], step:10, max:100, grow:true, halves:true,
    ask:a => `How tall was the sunflower ${a}?`, change:(a, b) => `How much did the sunflower grow between ${a} and ${b}?`,
    most:"Between which two weeks did the sunflower grow the most?",
    when:v => `When was the sunflower ${v} cm tall?`, cmp:(a, b) => `How much taller was the sunflower ${a} than ${b}?` },
  { title:"Children in the park", yLabel:"Children", unit:" children", xs:["9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"], step:5, max:50,
    ask:a => `How many children were in the park ${a}?`, change:(a, b) => `How many more children were in the park at ${b} than at ${a}?`,
    high:"When were there the most children in the park?", most:"Between which two times did the number of children go up the most?",
    when:v => `When were there ${v} children in the park?`, cmp:(a, b) => `How many more children were in the park ${a} than ${b}?` }
];
function graphData(G, halves){
  const unit = halves && G.halves ? G.step / 2 : G.step, top = G.max / unit;   // the park counts whole children only
  for (;;){
    let ys;
    if (G.grow){ ys = []; let v = unit * rnd(1, 2); for (let i = 0; i < G.xs.length; i++){ ys.push(v); v += unit * rnd(1, 3); } }
    else {                                          // changes gradually, like real temperatures
      ys = []; let v = unit * rnd(2, Math.floor(top / 2));
      for (let i = 0; i < G.xs.length; i++){ ys.push(v); v += unit * rnd(i < G.xs.length / 2 ? -1 : -3, i < G.xs.length / 2 ? 3 : 1); }
    }
    const rises = ys.some((v, i) => i && v > ys[i - 1]);   // "how much did it rise?" needs at least one rise
    if (rises && ys.every(v => v >= unit && v <= G.max) && new Set(ys).size >= ys.length - 1) return ys;
  }
}
const timeGraphs = {
  id:"st-time", name:"Time graphs", emoji:"📈",
  desc:"A time graph shows how something changes over time. Find the time along the bottom, go up to the line, then across to the scale.",
  levels:[
    { name:"Read the graph", desc:"What was the temperature at 11:00?" },
    { name:"Changes", desc:"How much did it rise? · when was it highest?" },
    { name:"Compare times", desc:"When did it rise the most? · when was it 15°C?" }
  ],
  make(lv){
    const G = pick(GRAPHS), ys = graphData(G, lv > 1), xs = G.xs, pic = D().lineGraph(xs, ys, { step:G.step, max:G.max, title:G.title, yLabel:G.yLabel });
    const at = i => G.grow ? `in ${xs[i].replace("Wk", "week")}` : `at ${xs[i]}`;
    if (lv === 1){ const i = rnd(0, xs.length - 1);
      return { text:G.ask(at(i)), picture:pic, answer:ys[i], suffix:G.unit, key:G.title + ys.join() + i,
        explain:`<b>${ys[i]}${G.unit}</b><span class="why">Find ${xs[i]} at the bottom, go up to the point, then across to the scale. Each line is ${G.step}.</span>`, solution:`${xs[i]}: ${ys[i]}${G.unit}` }; }
    if (lv === 2){
      if (Math.random() < .5 && !G.grow){
        const v = Math.max(...ys);
        if (ys.filter(y => y === v).length === 1){ const i = ys.indexOf(v);
          return { text:G.high, picture:pic, input:"choice", choices:shuffle([xs[i], ...shuffle(xs.filter((_, j) => j !== i)).slice(0, 3)]), answer:xs[i], key:G.title + ys.join() + "H",
            explain:`<b>${xs[i]}</b><span class="why">That's the highest point on the line: ${v}${G.unit}.</span>`, solution:`Highest at ${xs[i]} (${v}${G.unit})` }; }
      }
      let a, b; do { a = rnd(0, xs.length - 2); b = rnd(a + 1, xs.length - 1); } while (ys[b] <= ys[a]);
      return { text:G.change(xs[a].replace("Wk", "week"), xs[b].replace("Wk", "week")), picture:pic, answer:ys[b] - ys[a], suffix:G.unit, key:G.title + ys.join() + a + b,
        explain:`<b>${ys[b] - ys[a]}${G.unit}</b><span class="why">${ys[b]} − ${ys[a]} = ${ys[b] - ys[a]}</span>`, solution:`${ys[b]} − ${ys[a]} = ${ys[b] - ys[a]}${G.unit}` };
    }
    const form = rnd(1, 2);
    if (form === 1){
      const ups = ys.slice(1).map((y, i) => y - ys[i]), best = Math.max(...ups);
      if (best > 0 && ups.filter(u => u === best).length === 1){
        const i = ups.indexOf(best), pairs = ys.slice(1).map((_, j) => `${xs[j]} and ${xs[j + 1]}`.replace(/Wk/g, "week")), right = pairs[i];
        return { text:G.most, picture:pic, input:"choice",
          choices:shuffle([right, ...shuffle(pairs.filter(p => p !== right)).slice(0, 3)]), answer:right, key:G.title + ys.join() + "R",
          explain:`<b>${right}</b><span class="why">That's where the line goes up most steeply: ${ys[i]} to ${ys[i + 1]}, up ${best}.</span>`, solution:`Biggest rise: ${right} (+${best})` };
      }
    }
    const v = ys.filter(y => ys.filter(z => z === y).length === 1);
    if (v.length){
      const val = pick(v), i = ys.indexOf(val);
      return { text:G.when(val), picture:pic, input:"choice",
        choices:shuffle([xs[i], ...shuffle(xs.filter((_, j) => j !== i)).slice(0, 3)]), answer:xs[i], key:G.title + ys.join() + "W" + i,
        explain:`<b>${xs[i]}</b><span class="why">Find ${val} on the scale, go across to the line, then down to the time.</span>`, solution:`${val}${G.unit} at ${xs[i]}` };
    }
    let a, b; do { a = rnd(0, xs.length - 1); b = rnd(0, xs.length - 1); } while (ys[a] <= ys[b]);
    return { text:G.cmp(at(a), at(b)), picture:pic, answer:ys[a] - ys[b], suffix:G.unit, key:G.title + ys.join() + "C" + a + b,
      explain:`<b>${ys[a] - ys[b]}${G.unit}</b><span class="why">${ys[a]} − ${ys[b]} = ${ys[a] - ys[b]}</span>`, solution:`${ys[a]} − ${ys[b]} = ${ys[a] - ys[b]}` };
  }
};

/* ---------- Make a chart: present data by drawing bars and plotting points ---------- */
const makeChart = {
  id:"st-make", name:"Make a chart", emoji:"✏️",
  desc:"Present the data yourself! Tap a column to make its bar reach the right number (tap the top again to make it one smaller). For a time graph, tap to put each point at the right height. Then press Check.",
  levels:[
    { name:"Draw the bars", desc:"Scale in 1s: draw the missing bars from the table" },
    { name:"Bigger scales", desc:"Scales in 2s, 5s and 10s" },
    { name:"Plot a time graph", desc:"Put the missing points on the graph" }
  ],
  make(lv){
    if (lv < 3){
      const th = pick(THEMES), items = shuffle(th.items.slice()).slice(0, 4);
      const step = lv === 1 ? 1 : pick([2, 5, 10]), vals = distinct(4, () => step * rnd(1, 10));
      const todo = shuffle([0, 1, 2, 3]).slice(0, lv === 1 ? 2 : 3);
      const answer = {}; todo.forEach(i => { answer[items[i]] = vals[i] / step; });
      const table = `<div><div class="ch-title">${th.title}</div>${D().table(["", "Number"], items.map((it, j) => [it, vals[j]]))}</div>`;
      const chart = D().makeChart(items, vals.map((v, i) => todo.includes(i) ? null : v), { step, max:step * 10, kind:"bar", yLabel:"Number of children" });
      return { text:`Use the table to draw the missing bars${step > 1 ? ` (each line on the scale is ${step})` : ""}. Then press Check.`, picture:table + chart, input:"bars", answer, unit:step,
        key:items.join() + vals.join() + todo.join(),
        explain:`Like this<span class="why">${todo.map(i => `${items[i]}: ${vals[i]}`).join(" · ")}. Find the number on the scale, then make the bar reach that line.</span>${D().barChart(items, vals, { step, max:step * 10, title:th.title })}`,
        solution:todo.map(i => `${items[i]} = ${vals[i]}`).join(", ") };
    }
    const G = pick(GRAPHS.filter(g => !g.grow)), ys = graphData(G, false), xs = G.xs.slice(0, 6), y6 = ys.slice(0, 6);
    const todo = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b);
    const answer = {}; todo.forEach(i => { answer[xs[i]] = y6[i] / G.step; });
    const table = D().table(["Time", G.yLabel === "°C" ? "°C" : "Children"], xs.map((x, i) => [x, y6[i]]));
    const chart = D().makeChart(xs, y6.map((v, i) => todo.includes(i) ? null : v), { step:G.step, max:G.max, kind:"line", title:G.title, yLabel:G.yLabel });
    return { text:"Use the table to plot the missing points on the time graph. Then press Check.", picture:table + chart, input:"bars", answer, unit:G.step,
      key:G.title + y6.join() + todo.join(),
      explain:`Like this<span class="why">${todo.map(i => `${xs[i]}: ${y6[i]}`).join(" · ")}. Find the time along the bottom, then go up to the right number.</span>${D().lineGraph(xs, y6, { step:G.step, max:G.max, title:G.title, yLabel:G.yLabel })}`,
      solution:todo.map(i => `${xs[i]} = ${y6[i]}`).join(", ") };
  }
};

/* ---------- 📖 Learn it: the words and the method for each skill (fixed pictures, the same every time) ---------- */
const { sec, fig, cards, BREAK } = Y4.learn;
const small = (pic, w) => `<div style="max-width:${w}px;margin:0 auto">${pic}</div>`;   // a chart that doesn't need the full width
const dash = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ch-axis" style="stroke:var(--share);stroke-width:3;stroke-dasharray:7 6"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="6" class="nl-arrow end"/>`;
const addToSvg = (pic, extra) => pic.replace(/<\/svg>(?![\s\S]*<\/svg>)/, extra + "</svg>");
/* a bar chart with dashed "go across to the scale" lines from the tops of some bars (same sizes as Y4.draw.barChart) */
function barRead(labels, vals, o, show){
  const y = v => 294 - v / o.max * 260;
  return addToSvg(D().barChart(labels, vals, o), show.map(i => dash(67 + i * 90, y(vals[i]), 54, y(vals[i])) + dot(54, y(vals[i]))).join(""));
}
/* a time graph with dashed "up from the time, across to the scale" lines (same sizes as Y4.draw.lineGraph) */
function lineRead(xs, ys, o, show){
  const X = i => 78 + i * 70, Y = v => 284 - v / o.max * 250;
  return addToSvg(D().lineGraph(xs, ys, o), show.map(i => dash(X(i), 284, X(i), Y(ys[i])) + dash(X(i), Y(ys[i]), 54, Y(ys[i])) + dot(54, Y(ys[i]))).join(""));
}
/* a drawing chart shown as an example: some columns already "tapped" up to a height; no data-col, so taps do nothing */
function madeChart(labels, values, o, drawn){
  let pic = D().makeChart(labels, values, o);
  Object.entries(drawn).forEach(([col, h]) => {
    pic = pic.replace(new RegExp(`class="seg (pt)?" data-col="${col}" data-h="(\\d+)"`, "g"),
      (m, pt, n) => `class="seg ${pt ? "pt " : ""}${+n <= h ? "on " : ""}${+n === h ? "top" : ""}" data-h="${n}"`);
  });
  return pic.replace(/data-col="/g, 'data-ex="');
}
const tiny = d => `<div class="chart" style="max-width:130px"><svg viewBox="0 0 120 70"><polyline points="${d}" class="ch-line"/></svg></div>`;

bars.learn = () => {
  const L = ["Milk", "Juice", "Water", "Squash"], o5 = { step:5, max:50, title:"Favourite drink", yLabel:"Number of children" };
  return sec("Check the scale first",
      "The numbers up the side are the <b>scale</b>. Look at two numbers next to each other to see what <b>each line</b> is worth. It might go up in 1s, 2s, 5s or 10s.",
      fig(`<div style="display:flex;gap:16px;justify-content:center">${small(D().barChart(["A", "B"], [6, 4], { step:2, max:10 }), 240)}${small(D().barChart(["A", "B"], [30, 50], { step:10, max:50 }), 240)}</div>`,
        "Left: 0, 2, 4… goes up in <b>2s</b>. Right: 0, 10, 20… goes up in <b>10s</b>", "wide")) +
    sec("Reading a bar",
      "Go to the <b>top</b> of the bar, then go <b>straight across</b> to the scale.",
      fig(small(barRead(L, [15, 30, 25, 10], o5, [1]), 420), "Each line is 5. Juice: across from the top to <b>30</b>", "wide")) +
    sec("Bars between two lines",
      "If a bar stops <b>halfway</b> between two lines, its number is halfway between them. Halfway between 30 and 40 is 35. Halfway between 6 and 8 is 7.",
      fig(small(barRead(["Milk", "Juice", "Water"], [35, 70, 55], { step:10, max:100, yLabel:"Number of children" }, [0, 2]), 360), "Each line is 10. Milk is <b>35</b>, Water is <b>55</b>", "wide")) +
    sec("Most and least popular",
      "The <b>most popular</b> has the <b>tallest</b> bar. The <b>least popular</b> has the <b>shortest</b> bar. Tap that bar.") +
    sec("How many more? Altogether?",
      `Read the bars you need first, then:<ol class="learn-steps">
        <li><b>How many more</b> means find the <b>difference</b>: take the smaller number away from the bigger one. Juice 30, Water 25: 30 − 25 = 5 more.</li>
        <li><b>Altogether</b> means <b>add</b> up all the bars. "Milk <b>or</b> Juice" means add those two bars.</li>
        <li><b>Two steps</b>: "How many more chose Milk or Juice than Water?" First add Milk and Juice: 15 + 30 = 45. Then take away Water: 45 − 25 = 20.</li></ol>`);
};

pictograms.learn = () =>
  sec("Look at the key first",
    "In a pictogram each picture stands for <b>more than one</b>. The <b>key</b> at the bottom tells you how many one picture is worth.",
    fig(D().pictogram([["Sam", 6], ["Ali", 10], ["Mia", 4]], "🍪", 2, "Cookies baked"), "Ali: 5 cookies drawn, 5 × 2 = <b>10</b>")) +
  sec("Count, then multiply",
    "Count the whole pictures in the row, then <b>multiply</b> by the key, or count up in 2s, 4s or 10s. If each picture is 4, then 3 pictures is 3 × 4 = <b>12</b>.") +
  sec("Half a picture",
    "Half a picture stands for <b>half the key</b>. If one picture is 10, half a picture is 5. If one is 4, half is 2. If one is 2, half is 1.",
    fig(D().pictogram([["Zoe", 25], ["Ben", 15]], "🌼", 10, "Flowers picked"), "Zoe: 10 + 10 + 5 = <b>25</b>")) +
  sec("How many more? Total?",
    "Work out each row first. <b>How many more</b>: take the smaller number away from the bigger. <b>Total</b>: add all the rows together. Zoe and Ben: 25 − 15 = 10 more, and 25 + 15 = 40 in total.") +
  sec("Drawing a pictogram",
    "To show a number with pictures, <b>divide</b> by the key. Each picture is 5, and you want to show 30: 30 ÷ 5 = <b>6</b> pictures.");

tables.learn = () =>
  sec("Tally marks",
    "Each line is <b>one</b>. The <b>5th</b> line goes <b>across</b> the other 4, making a bundle of 5.",
    cards([[D().tally(3), "3", "3 lines"], [D().tally(5), "5", "4 lines and 1 across"], [D().tally(8), "8", "a bundle of 5 and 3 more"]], "three")) +
  sec("Counting tally marks",
    "Count the bundles in <b>5s</b>, then add the single lines. For this one: 5, 10, 15, then 16, 17.",
    fig(D().tally(17), "3 bundles and 2 lines: 15 + 2 = <b>17</b>", "wide")) +
  sec("Reading a table",
    "Find the <b>row</b> you need, then read the number. The <b>most popular</b> has the biggest number, the <b>least popular</b> the smallest.",
    fig(`<div><div class="ch-title">Books we read</div>${D().table(["", "Number"], [["Comics", 46], ["Stories", 38], ["Poems", 71]])}</div>`, "Stories: <b>38</b>")) +
  sec("How many more? Altogether?",
    "<b>How many more</b> means find the <b>difference</b>: take the smaller number away from the bigger. <b>Altogether</b> means <b>add</b>. Comics and Stories: 46 − 38 = 8 more, and 46 + 38 = 84 altogether.") +
  sec("Two-way tables",
    "A two-way table has more than one column, like <b>Boys</b> and <b>Girls</b>. Find the <b>row</b>, then go <b>across</b> to the column.",
    fig(`<div><div class="ch-title">Books we read</div>${D().table(["", "Boys", "Girls"], [["Comics", 9, 6], ["Stories", 4, 11], ["Poems", 7, 3]])}</div>`, "Girls who read Stories: Stories row, across to Girls: <b>11</b>")) +
  sec("Adding in a two-way table",
    `<ol class="learn-steps">
      <li><b>Along a row</b>: boys + girls gives all the children in that row. Comics: 9 + 6 = 15.</li>
      <li><b>Down a column</b>: add the whole Boys column to get all the boys. 9 + 4 + 7 = 20 boys.</li>
      <li><b>How many more boys than girls</b>: in the row, take the smaller away from the bigger. Poems: 7 − 3 = 4.</li></ol>`);

timeGraphs.learn = () => {
  const xs = ["9:00", "10:00", "11:00", "12:00", "13:00", "14:00"], ys = [14, 15, 19, 21, 20, 18];
  const o = { step:2, max:24, title:"Temperature in the classroom", yLabel:"°C" };
  return sec("What a time graph shows",
      "A time graph shows how something <b>changes over time</b>. The <b>times</b> go along the bottom. The <b>scale</b> goes up the side: check what each line is worth.") +
    sec("Reading a point",
      "Find the time along the <b>bottom</b>. Go <b>up</b> to the point. Then go <b>across</b> to the scale. A point halfway between two lines is halfway between their numbers.",
      fig(small(lineRead(xs, ys, o, [0, 2]), 470), "Each line is 2. 9:00 is <b>14°C</b>. 11:00 is halfway between 18 and 20: <b>19°C</b>", "wide")) +
    sec("Up, down or flat?", "The <b>highest</b> point shows when it was hottest, tallest or most.",
      cards([[tiny("10,62 110,8"), "Going up", "it got warmer, taller or more"],
             [tiny("10,8 110,62"), "Going down", "it got colder or fewer"],
             [tiny("10,35 110,35"), "Flat", "it stayed the same"]], "three")) +
    sec("How much did it change?",
      "Read both points, then take the smaller number away from the bigger. From 9:00 to 12:00 it rose from 14°C to 21°C: 21 − 14 = <b>7°C</b>.") +
    sec("When did it rise the most?",
      "Look at each pair of times <b>next to each other</b> and work out how much it went up. The biggest rise is where the line goes up <b>most steeply</b>. Here it is between 10:00 and 11:00: up 4, from 15 to 19.") +
    sec("Working backwards",
      "\"When was it 18°C?\" Find 18 on the <b>scale</b>, go <b>across</b> to the line, then <b>down</b> to the time: <b>14:00</b>. If the number isn't on a line, look halfway between two lines.");
};

makeChart.learn = () => {
  const L = ["Milk", "Juice", "Water", "Squash"];
  return sec("Use the table",
      "The <b>table</b> gives you the numbers. The columns with a ✏️ are the ones you have to draw.") +
    sec("Drawing a bar",
      `<ol class="learn-steps">
        <li>Find the number from the table on the <b>scale</b>.</li>
        <li><b>Tap</b> that column at that line: the bar grows up to it.</li>
        <li>Too tall? Tap a lower line. Tap the <b>top</b> of the bar to make it one line smaller.</li></ol>`,
      fig(small(madeChart(L, [6, null, 3, null], { step:1, max:10, kind:"bar", yLabel:"Number of children" }, { Juice:8 }), 420),
        "Juice is 8 in the table: tap Juice at the 8 line. Squash still needs drawing.", "wide")) +
    sec("Scales in 2s, 5s and 10s",
      "Each line can be worth more than 1. Find the number on the scale and tap that line. If the scale goes up in 5s, 35 is the line labelled 35, seven lines up.") +
    sec("Plotting a time graph",
      "Find the time along the <b>bottom</b>. Go <b>up</b> to the number from the table. Tap there to put the point.",
      fig(small(madeChart(["9:00", "10:00", "11:00", "12:00"], [8, null, 14, null], { step:2, max:20, kind:"line", yLabel:"°C" }, { "10:00":5 }), 420),
        "10:00 is 10°C: tap the 10 line above 10:00", "wide")) +
    sec("Then press Check",
      "Check every bar or point you drew against the table. Then press <b>Check ✓</b>.");
};

Y4.TOPICS.push({ id:"statistics", title:"Statistics", emoji:"📊",
  skills:[bars, makeChart, pictograms, tables, timeGraphs] });
})();
