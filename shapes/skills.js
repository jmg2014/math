/* Geometry: shapes, angles, symmetry (section 6) and position and direction (section 7). */
(function(){
"use strict";
const { rnd, pick, shuffle } = Y4;
const rf = (lo, hi) => lo + Math.random() * (hi - lo);            // a random decimal
const rotate = (pts, deg) => {
  const a = deg * Math.PI / 180, cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/* ---------- shape makers: points (y down), equal-side ticks, right angles ---------- */
const SHAPES = {
  equilateral(){ const p = [0, 1, 2].map(i => [Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 3), Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 3)]); return { pts:p, ticks:{ 0:1, 1:1, 2:1 } }; },
  isosceles(){ const h = Math.random() < .5 ? rf(.7, 1.3) : rf(2.3, 3.2); return { pts:[[0, 0], [2, 0], [1, -h]], ticks:{ 1:1, 2:1 } }; },
  scalene(){
    for (;;){
      const a = rf(2, 3), b = rf(.2, a - .2), c = rf(1, 2.2), p = [[0, 0], [a, 0], [b, -c]];
      const L = [dist(p[0], p[1]), dist(p[1], p[2]), dist(p[2], p[0])].sort((x, y) => x - y);
      const angs = [0, 1, 2].map(i => { const A = p[i], B = p[(i + 1) % 3], C = p[(i + 2) % 3];
        const v1 = [B[0] - A[0], B[1] - A[1]], v2 = [C[0] - A[0], C[1] - A[1]];
        return Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / Math.hypot(...v1) / Math.hypot(...v2)) * 180 / Math.PI; });
      if (L[1] / L[0] > 1.18 && L[2] / L[1] > 1.18 && Math.min(...angs) > 25 && angs.every(x => Math.abs(x - 90) > 8)) return { pts:p, ticks:{} };
    }
  },
  square(){ return { pts:[[0, 0], [1, 0], [1, 1], [0, 1]], ticks:{ 0:1, 1:1, 2:1, 3:1 }, right:[0, 1, 2, 3] }; },
  rectangle(){ const w = rf(1.6, 2.4); return { pts:[[0, 0], [w, 0], [w, 1], [0, 1]], ticks:{ 0:1, 2:1, 1:2, 3:2 }, right:[0, 1, 2, 3] }; },
  rhombus(){ const t = rf(55, 70) * Math.PI / 180; return { pts:[[0, 0], [1, 0], [1 + Math.cos(t), Math.sin(t)], [Math.cos(t), Math.sin(t)]], ticks:{ 0:1, 1:1, 2:1, 3:1 } }; },
  parallelogram(){ const a = rf(1.6, 2.1), t = rf(55, 70) * Math.PI / 180; return { pts:[[0, 0], [a, 0], [a + Math.cos(t), Math.sin(t)], [Math.cos(t), Math.sin(t)]], ticks:{ 0:1, 2:1, 1:2, 3:2 } }; },
  trapezium(){                                     // lopsided on purpose: a symmetrical one would have a line of symmetry
    let t1, t2; do { t1 = rf(.2, 1); t2 = rf(1.9, 2.8); } while (Math.abs(t1 - (3 - t2)) < .4);
    return { pts:[[t1, 0], [t2, 0], [3, 1.3], [0, 1.3]], ticks:{} }; },
  kite(){ const a = rf(.6, .9), c = rf(1.6, 2.2), b = rf(.8, 1.1); return { pts:[[0, -a], [b, 0], [0, c], [-b, 0]], ticks:{ 0:1, 3:1, 1:2, 2:2 } }; }
};
const TRIS = ["equilateral", "isosceles", "scalene"], QUADS = ["square", "rectangle", "rhombus", "parallelogram", "trapezium", "kite"];
const cap = s => s[0].toUpperCase() + s.slice(1);
const an = w => /^[aeiou]/i.test(w) ? "an" : "a";   // "an isosceles", "a square"
const ABOUT = {
  equilateral:"An equilateral triangle has 3 equal sides (and 3 equal angles).",
  isosceles:"An isosceles triangle has exactly 2 equal sides.",
  scalene:"A scalene triangle has no equal sides.",
  square:"A square has 4 equal sides and 4 right angles.",
  rectangle:"A rectangle has 4 right angles, and its opposite sides are equal.",
  rhombus:"A rhombus has 4 equal sides. If its corners are right angles too, we call it a square.",
  parallelogram:"A parallelogram has 2 pairs of parallel sides; opposite sides are equal.",
  trapezium:"A trapezium has exactly 1 pair of parallel sides.",
  kite:"A kite has 2 pairs of equal sides next to each other."
};
const draw = (name, extra) => { const s = SHAPES[name](); return Y4.draw.polygon(rotate(s.pts, rnd(-25, 25)), Object.assign({ ticks:s.ticks, right:s.right }, extra)); };

/* ---------- Triangles and quadrilaterals ---------- */
const FACTS = [
  ["Which quadrilateral has 4 equal sides and 4 right angles?", "Square", QUADS],
  ["Which quadrilateral has 4 right angles, but its sides are not all equal?", "Rectangle", QUADS],
  ["Which quadrilateral has 4 equal sides, but no right angles?", "Rhombus", QUADS],
  ["Which quadrilateral has exactly 1 pair of parallel sides?", "Trapezium", QUADS],
  ["Which quadrilateral has 2 pairs of parallel sides, no right angles, and sides that are not all equal?", "Parallelogram", QUADS],
  ["Which quadrilateral has 2 pairs of equal sides next to each other?", "Kite", QUADS.filter(q => q !== "square" && q !== "rhombus")],   // a square and a rhombus fit too
  ["Which triangle has 3 equal sides?", "Equilateral", TRIS],
  ["Which triangle has exactly 2 equal sides?", "Isosceles", TRIS],
  ["Which triangle has no equal sides?", "Scalene", TRIS],
  ["Is every square also a rectangle?", "Yes", null, "Yes: a square has 4 right angles, and that's what makes a rectangle."],
  ["Is every rectangle also a square?", "No", null, "No: a rectangle's sides don't have to be all equal."],
  ["Is every square also a rhombus?", "Yes", null, "Yes: a square has 4 equal sides, and that's what makes a rhombus."],
  ["Can a triangle have 2 right angles?", "No", null, "No: two right angles would make two sides parallel, so they could never meet."]
];
const shapesSkill = {
  id:"ge-shapes", name:"Triangles and quadrilaterals", emoji:"🔷",
  desc:"Little marks on sides show which sides are equal. A small square in a corner shows a right angle.",
  levels:[
    { name:"Triangles", desc:"Equilateral, isosceles or scalene?" },
    { name:"Quadrilaterals", desc:"Square, rectangle, rhombus, parallelogram, trapezium or kite?" },
    { name:"Properties", desc:"Which shape has exactly one pair of parallel sides?" }
  ],
  make(lv){
    if (lv < 3){
      const name = lv === 1 ? pick(TRIS) : pick(QUADS);
      const choices = lv === 1 ? TRIS.map(cap) : shuffle([cap(name), ...shuffle(QUADS.filter(q => q !== name)).slice(0, 3).map(cap)]);
      return { text:`What is the name of this ${lv === 1 ? "triangle" : "quadrilateral"}?`, picture:draw(name), input:"choice", choices, answer:cap(name),
        key:name + Math.random(), explain:`It's ${an(name)} <b>${name}</b> ${lv === 1 ? "triangle" : ""}<span class="why">${ABOUT[name]}</span>`, solution:`${cap(name)}: ${ABOUT[name]}` };
    }
    const [text, answer, set, why] = pick(FACTS);
    const choices = set ? (set.length === 3 ? set.map(cap) : shuffle([answer, ...shuffle(set.map(cap).filter(c => c !== answer)).slice(0, 3)])) : ["Yes", "No"];
    return { text, input:"choice", choices, answer, key:text,
      explain:`<b>${answer}</b><span class="why">${why || ABOUT[answer.toLowerCase()]}</span>`, solution:`${text} ${answer}` };
  }
};

/* ---------- Angles ---------- */
const angleType = d => d < 90 ? "Acute" : d === 90 ? "Right angle" : d < 180 ? "Obtuse" : "Straight line";
const ANGLE_WHY = { "Acute":"An acute angle is smaller than a right angle.", "Right angle":"A right angle is a square corner, a quarter turn.",
  "Obtuse":"An obtuse angle is bigger than a right angle but smaller than a straight line.", "Straight line":"A straight line is two right angles, a half turn." };
const RIGHT_SHAPES = [
  ["a rectangle", () => SHAPES.rectangle().pts, 4], ["a square", () => SHAPES.square().pts, 4],
  ["a trapezium", () => [[0, 0], [2, 0], [3, 1.5], [0, 1.5]], 2], ["a triangle", () => [[0, 0], [2.6, 1.8], [0, 1.8]], 1],
  ["a parallelogram", () => SHAPES.parallelogram().pts, 0], ["an L shape", () => [[0, 0], [1, 0], [1, 1.2], [2.4, 1.2], [2.4, 2.2], [0, 2.2]], 5]
];
const anglesSkill = {
  id:"ge-angles", name:"Angles", emoji:"📐",
  desc:"An angle is an amount of turn. A right angle is a quarter turn (a square corner). Acute angles are smaller than a right angle; obtuse angles are bigger than a right angle but smaller than a straight line.",
  levels:[
    { name:"Acute, right or obtuse?", desc:"Look at the size of the turn" },
    { name:"Compare angles", desc:"Which angle is the biggest? Put them in order" },
    { name:"Angles around us", desc:"Clock hands, right angles in shapes, turns" }
  ],
  make(lv){
    if (lv === 1){
      const kind = pick(["a", "r", "o"]), d = kind === "a" ? rnd(20, 72) : kind === "r" ? 90 : rnd(108, 165), t = angleType(d);
      return { text:"What kind of angle is this?", picture:Y4.draw.angle(d, rnd(0, 359)), input:"choice", choices:["Acute", "Right angle", "Obtuse"], answer:t, key:`${kind}${d}${Math.random()}`,
        explain:`<b>${t}</b><span class="why">${ANGLE_WHY[t]}</span>`, solution:`${d}° is ${t.toLowerCase()}` };
    }
    if (lv === 2){
      let ds; do { ds = [0, 1, 2].map(() => rnd(20, 170)); } while (Math.min(Math.abs(ds[0] - ds[1]), Math.abs(ds[1] - ds[2]), Math.abs(ds[0] - ds[2])) < 22);
      const L = ["A", "B", "C"], pic = `<div class="angles">${ds.map((d, i) => Y4.draw.angle(d, rnd(0, 359), L[i], rnd(80, 114))).join("")}</div>`;
      const order = [0, 1, 2].sort((a, b) => ds[a] - ds[b]).map(i => L[i]);
      if (Math.random() < .35){
        const right = order.join(", "), perms = ["A, B, C", "A, C, B", "B, A, C", "B, C, A", "C, A, B", "C, B, A"];
        return { text:"Put the angles in order, smallest first.", picture:pic, input:"choice", choices:shuffle([right, ...shuffle(perms.filter(p => p !== right)).slice(0, 3)]), answer:right,
          key:ds.join("/"), explain:`<b>${right}</b><span class="why">Compare how far each angle opens: the smallest turn first.</span>`, solution:`Smallest first: ${right}` };
      }
      const big = Math.random() < .5, ans = big ? order[2] : order[0];
      return { text:`Which angle is the ${big ? "biggest" : "smallest"}?`, picture:pic, input:"choice", choices:L, answer:ans, key:ds.join("/") + big,
        explain:`<b>${ans}</b><span class="why">The size of an angle is how far it opens, not how long its arms are. Smallest to biggest: ${order.join(", ")}.</span>`,
        solution:`${big ? "Biggest" : "Smallest"}: ${ans}` };
    }
    const form = rnd(1, 3);
    if (form === 1){
      const h = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), d = Math.min(h, 12 - h) * 30, t = angleType(d);
      return { text:`What kind of angle do the hands make at ${h} o'clock?`, picture:Y4.draw.clock(h, 0), input:"choice", choices:["Acute", "Right angle", "Obtuse", "Straight line"], answer:t, key:`clk${h}`,
        explain:`<b>${t}</b><span class="why">${ANGLE_WHY[t]} At 3 o'clock and 9 o'clock the hands make a right angle.</span>`, solution:`${h} o'clock: ${t.toLowerCase()}` };
    }
    if (form === 2){
      const [name, pts, n] = pick(RIGHT_SHAPES);
      return { text:`How many right angles are inside this shape?`, picture:Y4.draw.polygon(rotate(pts(), pick([0, 0, 90, 180]))), answer:n, key:`ra${name}${Math.random()}`,
        explain:`<b>${n}</b><span class="why">Check each corner inside the shape for a square corner.${name === "an L shape" ? " The corner that points inwards is bigger than a right angle, so it doesn't count." : ""}</span>`,
        solution:`${cap(name)} like this has ${n} right angle${n === 1 ? "" : "s"}` };
    }
    const [turn, n] = pick([["a quarter turn", 1], ["a half turn", 2], ["three-quarters of a turn", 3], ["a full turn", 4]]);
    return { text:`How many right angles make ${turn}?`, answer:n, key:turn,
      explain:`<b>${n}</b><span class="why">A right angle is a quarter turn, so ${turn} is ${n} right angle${n === 1 ? "" : "s"}.</span>`, solution:`${cap(turn)} = ${n} right angle${n === 1 ? "" : "s"}` };
  }
};

/* ---------- Symmetry ---------- */
const keyOf = ([r, c]) => r + "," + c;
function halfShape(rows, cols, n){                    // n random cells in a rows × cols block, touching the last column
  const cells = new Map();
  const first = [rnd(0, rows - 1), cols - 1]; cells.set(keyOf(first), first);
  while (cells.size < n){
    const [r, c] = pick([...cells.values()]), [dr, dc] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) cells.set(keyOf([nr, nc]), [nr, nc]);
  }
  return [...cells.values()];
}
const isSymmetric = (cells, mirror) => { const set = new Set(cells.map(keyOf)); return cells.every(c => set.has(keyOf(mirror(c)))); };
const LINES = [["square", 4], ["rectangle", 2], ["equilateral", 3], ["isosceles", 1], ["scalene", 0], ["rhombus", 2], ["parallelogram", 0], ["kite", 1], ["trapezium", 0], ["pentagon", 5], ["hexagon", 6], ["isotrap", 1]];
const regular = n => Array.from({ length:n }, (_, i) => [Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n), Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n)]);
const NICE = { equilateral:"equilateral triangle", isosceles:"isosceles triangle", scalene:"scalene triangle", pentagon:"regular pentagon", hexagon:"regular hexagon", isotrap:"trapezium with two equal slanting sides" };
const symmetry = {
  id:"ge-symmetry", name:"Symmetry", emoji:"🦋",
  desc:"A line of symmetry is a mirror line: if you folded the shape along it, the two halves would match exactly.",
  levels:[
    { name:"Is it a mirror line?", desc:"Yes or no, including slanting lines" },
    { name:"Count the lines", desc:"How many lines of symmetry? Shapes can be turned any way" },
    { name:"Complete the shape", desc:"Tap squares to make the shape symmetrical" }
  ],
  make(lv){
    if (lv === 1){
      if (Math.random() < .35){                      // a diagonal mirror line, corner to corner of a square grid
        const half = [...new Map(halfShape(6, 6, rnd(4, 9)).map(([r, c]) => r >= c ? [r, c] : [c, r]).map(x => [keyOf(x), x])).values()];   // fold below the line
        const full = [...half, ...half.map(([r, c]) => [c, r])];
        const spoil = Math.random() < .5;
        let shape = full;
        if (spoil){ const extra = pick([[rnd(1, 5), 0], [0, rnd(1, 5)], [rnd(2, 5), rnd(0, 1)]]); const set = new Set(full.map(keyOf));
          shape = set.has(keyOf(extra)) ? full.filter(c => keyOf(c) !== keyOf(extra)) : [...full, extra]; }
        const yes = isSymmetric(shape, ([r, c]) => [c, r]), ans = yes ? "Yes" : "No";
        return { text:"Is the dashed line a line of symmetry?", picture:Y4.draw.symGrid(shape, 6, 6, { d:true }), input:"choice", choices:["Yes", "No"], answer:ans,
          key:JSON.stringify(shape) + "d", explain:`<b>${ans}</b><span class="why">${yes ? "Fold along the slanting line: each square lands exactly on its partner." : "Fold along the slanting line: some squares don't land on a matching square."} Mirror lines can be slanting, not just up-and-down or across.</span>`,
          solution:`Slanting line of symmetry? ${ans}` };
      }
      const half = halfShape(5, 3, rnd(4, 8)), cells = [...half, ...half.map(([r, c]) => [r, 5 - c])];
      const form = rnd(1, 3);
      let shape = cells, line, mirror;
      if (form === 2){                               // spoil the symmetry by one square
        const set = new Set(cells.map(keyOf)), extra = [rnd(0, 4), rnd(3, 5)];
        shape = set.has(keyOf(extra)) ? cells.filter(c => keyOf(c) !== keyOf(extra)) : [...cells, extra];
      }
      if (form === 3){ line = { h:1 + 2.5 }; mirror = ([r, c]) => [4 - r, c]; }
      else { line = { v:1 + 3 }; mirror = ([r, c]) => [r, 5 - c]; }
      const yes = isSymmetric(shape, mirror), ans = yes ? "Yes" : "No";
      return { text:"Is the dashed line a line of symmetry?", picture:Y4.draw.symGrid(shape.map(([r, c]) => [r + 1, c + 1]), 7, 8, line), input:"choice", choices:["Yes", "No"], answer:ans,
        key:JSON.stringify(shape) + form, explain:`<b>${ans}</b><span class="why">${yes ? "Each square has a matching square the same distance away on the other side of the line." : "Some squares don't have a matching square on the other side of the line."}</span>`,
        solution:`Line of symmetry? ${ans}` };
    }
    if (lv === 2){
      const [name, n] = pick(LINES);
      let pic;
      const turn = rnd(0, 359);                      // shapes come in different orientations
      if (name === "pentagon" || name === "hexagon") pic = Y4.draw.polygon(rotate(regular(name === "pentagon" ? 5 : 6), turn), { ticks:Object.fromEntries(Array.from({ length:name === "pentagon" ? 5 : 6 }, (_, i) => [i, 1])) });
      else if (name === "isotrap") pic = Y4.draw.polygon(rotate([[.6, 0], [2.4, 0], [3, 1.3], [0, 1.3]], turn), { ticks:{ 1:1, 3:1 } });
      else { const s = SHAPES[name](); pic = Y4.draw.polygon(rotate(s.pts, turn), { ticks:s.ticks, right:s.right }); }
      const nice = NICE[name] || name;
      return { text:`How many lines of symmetry does this ${nice} have?`, picture:pic, answer:n, key:name,
        explain:`<b>${n}</b><span class="why">${cap(an(nice))} ${nice} has ${n} line${n === 1 ? "" : "s"} of symmetry.${n === 0 ? " There is no way to fold it so the halves match." : ""}</span>`,
        solution:`${cap(an(nice))} ${nice}: ${n} line${n === 1 ? "" : "s"} of symmetry` };
    }
    // complete the shape: tap the squares on the other side of the mirror line
    if (Math.random() < .6){
      const half = halfShape(6, 4, rnd(4, 7)), answer = half.map(([r, c]) => keyOf([r, 7 - c])).sort();
      const tappable = []; for (let r = 0; r < 6; r++) for (let c = 4; c < 8; c++) tappable.push([r, c]);
      return { text:"Tap the squares to complete the symmetrical shape. Then press Check.", picture:Y4.draw.symGrid(half, 6, 8, { v:4 }, tappable), input:"cells", answer, key:JSON.stringify(half) + "v",
        explain:`Like this<span class="why">Each square is reflected the same distance on the other side of the line.</span>${Y4.draw.symGrid([...half, ...half.map(([r, c]) => [r, 7 - c])], 6, 8, { v:4 })}`,
        solution:"Reflect each square in the mirror line" };
    }
    const uniq = halfShape(6, 4, rnd(4, 7)).map(([r, c]) => [c, r]);   // swap rows and columns: a top half touching row 3
    const answer = uniq.map(([r, c]) => keyOf([7 - r, c])).sort();
    const tappable = []; for (let r = 4; r < 8; r++) for (let c = 0; c < 6; c++) tappable.push([r, c]);
    return { text:"Tap the squares to complete the symmetrical shape. Then press Check.", picture:Y4.draw.symGrid(uniq, 8, 6, { h:4 }, tappable), input:"cells", answer, key:JSON.stringify(uniq) + "h",
      explain:`Like this<span class="why">Each square is reflected the same distance on the other side of the line.</span>${Y4.draw.symGrid([...uniq, ...uniq.map(([r, c]) => [7 - r, c])], 8, 6, { h:4 })}`,
      solution:"Reflect each square in the mirror line" };
  }
};

/* ---------- Coordinates ---------- */
const P = (x, y) => `(${x}, ${y})`;
const inGrid = (x, y) => x >= 0 && x <= 8 && y >= 0 && y <= 8;
function nearPoints(x, y, right){                     // wrong answers close to the right one
  const out = new Set();
  if (x !== y) out.add(P(y, x));                     // the classic mix-up: up before across
  for (const [dx, dy] of shuffle([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]])) if (inGrid(x + dx, y + dy)) out.add(P(x + dx, y + dy));
  out.delete(right);
  return [...out].slice(0, 3);
}
const ACROSS = "Go across first, then up (along the corridor, then up the stairs).";
const coordinates = {
  id:"ge-coords", name:"Coordinates", emoji:"📍",
  desc:"Coordinates like (3, 5) give a position: go 3 across first, then 5 up. Across comes first!",
  levels:[
    { name:"Read coordinates", desc:"What are the coordinates of A?" },
    { name:"Plot a point", desc:"Tap where (4, 2) is" },
    { name:"Moves and shapes", desc:"Move 3 right and 2 up · describe a move · the fourth corner of a rectangle" }
  ],
  make(lv){
    if (lv === 1){
      const x = rnd(0, 8), y = rnd(0, 8), right = P(x, y);
      return { text:"What are the coordinates of point A?", picture:Y4.draw.coordGrid(8, [{ x, y, label:"A" }]), input:"choice", choices:shuffle([right, ...nearPoints(x, y, right)]), answer:right, key:right,
        explain:`<b>${right}</b><span class="why">${ACROSS} A is ${x} across and ${y} up.</span>`, solution:`A is at ${right}` };
    }
    if (lv === 2){
      const x = rnd(0, 8), y = rnd(0, 8);
      return { text:`Tap the point ${P(x, y)}.`, picture:Y4.draw.coordGrid(8, [], [], true), input:"tap", answer:`${x},${y}`, key:P(x, y),
        tapText:g => P(...g.split(",")), explain:`${P(x, y)} is shown in green<span class="why">${ACROSS} ${x} across, then ${y} up.</span>`, solution:`${P(x, y)}: ${x} across, ${y} up` };
    }
    const form = rnd(1, 3);
    if (form === 1 || form === 2){
      let x, y, dx, dy;
      do { x = rnd(0, 8); y = rnd(0, 8); dx = rnd(-4, 4); dy = rnd(-4, 4); } while (!inGrid(x + dx, y + dy) || (!dx && !dy) || !dx || !dy);
      const words = `${Math.abs(dx)} ${dx > 0 ? "right" : "left"} and ${Math.abs(dy)} ${dy > 0 ? "up" : "down"}`;
      if (form === 1){
        const right = P(x + dx, y + dy);
        return { text:`Point A is at ${P(x, y)}. It moves ${words}. Where is it now?`, picture:Y4.draw.coordGrid(8, [{ x, y, label:"A" }]), input:"choice",
          choices:shuffle([right, ...nearPoints(x + dx, y + dy, right)]), answer:right, key:`m${x}${y}${dx}${dy}`,
          explain:`<b>${right}</b><span class="why">Moving right adds to the first number, up adds to the second: ${x} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${x + dx}, ${y} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${y + dy}</span>${Y4.draw.coordGrid(8, [{ x, y, label:"A" }, { x:x + dx, y:y + dy, cls:"end" }])}`,
          solution:`${P(x, y)} moved ${words} = ${right}` };
      }
      const say = (a, b) => `${Math.abs(a)} ${a > 0 ? "right" : "left"}, ${Math.abs(b)} ${b > 0 ? "up" : "down"}`;
      const right = say(dx, dy), wrongs = [say(dy, dx), say(-dx, dy), say(dx, -dy), say(-dx, -dy)].filter((w, i, A) => w !== right && A.indexOf(w) === i);
      return { text:"How does the point move from A to B?", picture:Y4.draw.coordGrid(8, [{ x, y, label:"A" }, { x:x + dx, y:y + dy, label:"B", cls:"end" }]), input:"choice",
        choices:shuffle([right, ...wrongs.slice(0, 3)]), answer:right, key:`d${x}${y}${dx}${dy}`,
        explain:`<b>${right}</b><span class="why">Count the squares across first, then up or down: A ${P(x, y)} to B ${P(x + dx, y + dy)}.</span>`, solution:`A to B: ${right}` };
    }
    let x1, y1, x2, y2;
    do { x1 = rnd(0, 7); y1 = rnd(0, 7); x2 = rnd(1, 8); y2 = rnd(1, 8); } while (x2 - x1 < 2 || y2 - y1 < 2);
    const pts = [[x1, y1, "A"], [x2, y1, "B"], [x2, y2, "C"]], right = P(x1, y2);
    return { text:"A, B and C are three corners of a rectangle. What are the coordinates of the fourth corner?",
      picture:Y4.draw.coordGrid(8, pts.map(([x, y, label]) => ({ x, y, label })), [[x1, y1, x2, y1], [x2, y1, x2, y2]]), input:"choice",
      choices:shuffle([right, ...nearPoints(x1, y2, right)]), answer:right, key:`r${x1}${y1}${x2}${y2}`,
      explain:`<b>${right}</b><span class="why">It is straight above A (${x1} across, like A) and level with C (${y2} up, like C).</span>${Y4.draw.coordGrid(8, [...pts.map(([x, y, label]) => ({ x, y, label })), { x:x1, y:y2, label:"D", cls:"end" }], [[x1, y1, x2, y1], [x2, y1, x2, y2], [x2, y2, x1, y2], [x1, y2, x1, y1]])}`,
      solution:`The fourth corner is ${right}` };
  }
};

/* ---------- 📖 Learn it: the words and the method for each skill (fixed pictures, the same every time) ---------- */
const { sec, fig, cards, BREAK } = Y4.learn;
const deg = d => d * Math.PI / 180;
/* an angle opening upwards, cropped to the top half of Y4.draw.angle's square (the arms stay between 0° and 180°) */
const angPic = (d, rot, len) => Y4.draw.angle(d, rot, "", len).replace('viewBox="0 0 240 240"', d === 180 ? 'viewBox="0 76 240 56"' : 'viewBox="0 -4 240 136"');
const FIXED = {                                       // one tidy example of each shape, with its marks
  equilateral:{ pts:regular(3), ticks:{ 0:1, 1:1, 2:1 } },
  isosceles:{ pts:[[0, 0], [2, 0], [1, -2.4]], ticks:{ 1:1, 2:1 } },
  scalene:{ pts:[[0, 0], [2.6, 0], [.7, -1.6]], ticks:{} },
  square:{ pts:[[0, 0], [1, 0], [1, 1], [0, 1]], ticks:{ 0:1, 1:1, 2:1, 3:1 }, right:[0, 1, 2, 3] },
  rectangle:{ pts:[[0, 0], [2, 0], [2, 1], [0, 1]], ticks:{ 0:1, 2:1, 1:2, 3:2 }, right:[0, 1, 2, 3] },
  rhombus:{ pts:[[0, 0], [1, 0], [1 + Math.cos(deg(62)), Math.sin(deg(62))], [Math.cos(deg(62)), Math.sin(deg(62))]], ticks:{ 0:1, 1:1, 2:1, 3:1 } },
  parallelogram:{ pts:[[0, 0], [1.9, 0], [1.9 + Math.cos(deg(62)), Math.sin(deg(62))], [Math.cos(deg(62)), Math.sin(deg(62))]], ticks:{ 0:1, 2:1, 1:2, 3:2 } },
  trapezium:{ pts:[[.5, 0], [2.3, 0], [3, 1.3], [0, 1.3]], ticks:{} },
  kite:{ pts:[[0, -.75], [.95, 0], [0, 1.9], [-.95, 0]], ticks:{ 0:1, 3:1, 1:2, 2:2 } }
};
const fixed = (name, extra) => { const f = FIXED[name]; return Y4.draw.polygon(f.pts, Object.assign({ ticks:f.ticks, right:f.right }, extra)); };
/* a shape with some sides drawn thick in colour (to show parallel sides) */
function sidesPic(pts, hi){
  const k = 64, pad = 12, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  const P = pts.map(([x, y]) => [pad + (x - x0) * k, pad + (y - y0) * k]), W = (Math.max(...xs) - x0) * k + 2 * pad, H = (Math.max(...ys) - y0) * k + 2 * pad;
  let s = `<polygon points="${P.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" class="ls-shape"/>`;
  hi.forEach(i => { const a = P[i], b = P[(i + 1) % P.length]; s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="learn-hi"/>`; });
  return `<div class="poly"><svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" aria-hidden="true">${s}</svg></div>`;
}
const TRACKS = `<div class="poly"><svg viewBox="0 0 220 90" aria-hidden="true"><line x1="10" y1="25" x2="210" y2="25" class="learn-hi"/><line x1="10" y1="65" x2="210" y2="65" class="learn-hi"/>${
  [30, 70, 110, 150, 190].map(x => `<line x1="${x}" y1="25" x2="${x}" y2="65" class="pg-tick"/>`).join("")}</svg></div>`;

shapesSkill.learn = () =>
  sec("The little marks",
    "Sides with the <b>same marks</b> are the same length. One mark and two marks are different pairs. A small <b>square in a corner</b> means a <b>right angle</b>: a square corner, like the corner of a book.",
    fig(fixed("rectangle"), "2 sides with one mark, 2 sides with two marks, 4 right angles")) +
  sec("Triangles and quadrilaterals",
    "<b>Tri</b> means 3: a <b>triangle</b> has 3 sides. <b>Quad</b> means 4: a <b>quadrilateral</b> has 4 sides.") +
  sec("Triangles: count the matching marks", "",
    cards([[fixed("equilateral"), "Equilateral", "3 equal sides (and 3 equal angles)"],
           [fixed("isosceles"), "Isosceles", "exactly 2 equal sides"],
           [fixed("scalene"), "Scalene", "no equal sides, so no marks"]], "three")) +
  sec("Quadrilaterals", "",
    cards([[fixed("square"), "Square", "4 equal sides and 4 right angles"],
           [fixed("rectangle"), "Rectangle", "4 right angles; opposite sides are equal"],
           [fixed("rhombus"), "Rhombus", "4 equal sides, like a square pushed over"],
           [fixed("parallelogram"), "Parallelogram", "opposite sides equal and parallel, like a rectangle pushed over"],
           [fixed("trapezium"), "Trapezium", "exactly 1 pair of parallel sides"],
           [fixed("kite"), "Kite", "2 pairs of equal sides, each pair next to each other"]])) +
  sec("How to tell them apart",
    `Check the marks in this order:<ol class="learn-steps">
      <li>Little squares in the corners? All 4 sides the same mark: <b>square</b>. If not: <b>rectangle</b>.</li>
      <li>All 4 sides the same mark? <b>Rhombus</b>.</li>
      <li>Opposite sides with the same marks? <b>Parallelogram</b>.</li>
      <li>Sides next to each other with the same marks? <b>Kite</b>.</li>
      <li>No marks? <b>Trapezium</b>.</li></ol>`) +
  sec("Parallel sides",
    "<b>Parallel</b> lines stay the same distance apart and never meet, like train tracks. In the questions, look for two sides that point exactly the same way.",
    fig(TRACKS, "Parallel, like train tracks") +
    fig(sidesPic(FIXED.parallelogram.pts, [0, 2]), "A parallelogram has 2 pairs: the coloured pair, and the other two sides") +
    fig(sidesPic(FIXED.trapezium.pts, [0, 2]), "A trapezium has just 1 pair")) +
  sec("Shape families",
    "Every <b>square</b> is a <b>rectangle</b> too: it has 4 right angles. Every square is a <b>rhombus</b> too: it has 4 equal sides. But not every rectangle is a square. A triangle can never have 2 right angles. Try it: draw a line with a right angle at each end. The two sides go up side by side and never meet.");

anglesSkill.learn = () =>
  sec("What is an angle?",
    "An angle is an <b>amount of turn</b> between two lines that meet. How big it is depends on how far it <b>opens</b>, not how long the lines are.",
    fig(angPic(40, 10, 112), "Long lines, small angle") + fig(angPic(120, 30, 60), "Short lines, bigger angle")) +
  sec("Acute, right angle or obtuse?",
    "Not sure? Hold the corner of a piece of paper in the angle. If the angle is smaller than the paper's corner it's acute; if it's bigger it's obtuse.",
    fig(angPic(45, 20), "<b>Acute</b>: " + ANGLE_WHY["Acute"].replace("An acute angle is ", "").replace(/\.$/, "")) +
    fig(angPic(90, 0), "<b>Right angle</b>: a square corner, a quarter turn") +
    fig(angPic(130, 10), "<b>Obtuse</b>: bigger than a right angle, smaller than a straight line") +
    fig(angPic(180, 0), "<b>Straight line</b>: two right angles, a half turn")) +
  sec("Turns",
    "A <b>right angle</b> is a quarter turn. A half turn is 2 right angles. Three-quarters of a turn is 3 right angles. A full turn is 4 right angles: you are back where you started.") +
  sec("Clock hands",
    "Count the hour gaps between the two hands <b>the short way round</b>. 3 gaps is a right angle. 1 or 2 gaps is acute. 4 or 5 gaps is obtuse. 6 gaps is a straight line.",
    fig(Y4.draw.clock(3, 0), "3 o'clock: 3 gaps, right angle") + fig(Y4.draw.clock(1, 0), "1 o'clock: 1 gap, acute") +
    fig(Y4.draw.clock(8, 0), "8 o'clock: count from 8 up to 12, 4 gaps, obtuse")) +
  sec("Right angles inside a shape",
    "Check every corner <b>inside</b> the shape with the corner of a piece of paper. The questions don't show little squares, so you have to check. Triangles and other shapes can have right angles too. A corner that points <b>inwards</b> is too big, so it doesn't count.",
    fig(Y4.draw.polygon([[0, 0], [3, 0], [3, 1], [2, 1], [2, 2.5], [1, 2.5], [1, 1], [0, 1]], { right:[0, 1, 2, 4, 5, 7] }), "6 right angles. The 2 corners pointing inwards don't count."));

const mirrorV = (half, cols) => [...half, ...half.map(([r, c]) => [r, cols - 1 - c])];
const mirrorH = (half, rows) => [...half, ...half.map(([r, c]) => [rows - 1 - r, c])];
const BUTTERFLY = [[0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 2], [4, 1]];
symmetry.learn = () => {
  const full = mirrorV(BUTTERFLY, 6), diag = [[0, 0], [1, 1], [2, 2], [3, 3], [1, 0], [0, 1], [2, 1], [1, 2], [3, 1], [1, 3]];
  const halfV = [[0, 2], [1, 1], [1, 2], [2, 2], [3, 0], [3, 1], [3, 2]], halfH = [[2, 0], [2, 1], [1, 1], [2, 2], [0, 3], [1, 3], [2, 3], [2, 4]];
  return sec("A line of symmetry",
      "A <b>line of symmetry</b> is a mirror line. If you folded the shape along it, the two halves would match exactly.",
      fig(Y4.draw.symGrid(full, 5, 6, { v:3 }), "")) +
    sec("Is it a line of symmetry?",
      "Every coloured square needs a partner on the other side of the line, the <b>same number of squares away</b>.",
      fig(Y4.draw.symGrid(full, 5, 6, { v:3 }), "✓ Yes: every square has a partner") +
      fig(Y4.draw.symGrid([...full, [0, 5]], 5, 6, { v:3 }), "✗ No: the square in the top right corner has no partner")) +
    sec("Slanting lines",
      "Mirror lines don't have to go up-and-down or across. They can slant, corner to corner. Imagine folding along the slanting line.",
      fig(Y4.draw.symGrid(diag, 5, 5, { d:true }), "✓ A slanting line of symmetry")) +
    sec("Lines of symmetry in shapes",
      "Imagine folding the shape. Do the two halves match? Turning a shape round doesn't change how many lines it has. <b>Regular</b> means all the sides and all the angles are equal. A regular shape has as many lines as it has sides: a regular <b>pentagon</b> (5 sides) has 5, and a regular <b>hexagon</b> (6 sides) has 6.",
      fig(fixed("square", { ticks:{}, right:[], line:[{ x1:.5, y1:0, x2:.5, y2:1 }, { x1:0, y1:.5, x2:1, y2:.5 }, { x1:0, y1:0, x2:1, y2:1 }, { x1:1, y1:0, x2:0, y2:1 }] }), "A square has 4 lines") +
      fig(fixed("rectangle", { ticks:{}, right:[], line:[{ x1:1, y1:0, x2:1, y2:1 }, { x1:0, y1:.5, x2:2, y2:.5 }] }), "A rectangle has only 2: folded corner to corner, its halves don't match")) +
    sec("Shapes to know", "An equilateral triangle is regular, so it has 3 lines. A trapezium has 0, or 1 if its two slanting sides are equal.",
      cards([[fixed("isosceles", { ticks:{}, line:{ x1:1, y1:-2.4, x2:1, y2:0 } }), "Isosceles triangle: 1", "down the middle"],
             [fixed("rhombus", { ticks:{}, line:[{ x1:0, y1:0, x2:FIXED.rhombus.pts[2][0], y2:FIXED.rhombus.pts[2][1] }, { x1:1, y1:0, x2:FIXED.rhombus.pts[3][0], y2:FIXED.rhombus.pts[3][1] }] }), "Rhombus: 2", "corner to corner"],
             [fixed("kite", { ticks:{}, line:{ x1:0, y1:-.75, x2:0, y2:1.9 } }), "Kite: 1", "corner to corner, the long way"],
             [fixed("parallelogram", { ticks:{} }), "Parallelogram: 0", "no fold works, not even corner to corner!"],
             [fixed("scalene", { ticks:{} }), "Scalene triangle: 0", "no two sides are equal"]], "three")) +
    sec("Completing a shape",
      "Take one square at a time. Count how many squares it is from the line, then count the same number on the other side and tap that square. The line can go up-and-down or across.",
      fig(Y4.draw.symGrid(halfV, 4, 6, { v:3 }), "Half a shape…") + fig(Y4.draw.symGrid(mirrorV(halfV, 6), 4, 6, { v:3 }), "…completed") + BREAK +
      fig(Y4.draw.symGrid(halfH, 6, 5, { h:3 }), "Half a shape…") + fig(Y4.draw.symGrid(mirrorH(halfH, 6), 6, 5, { h:3 }), "…completed"));
};

coordinates.learn = () => {
  const g = (pts, lines) => `<div style="max-width:340px;margin:0 auto">${Y4.draw.coordGrid(6, pts, lines)}</div>`;
  return sec("Across, then up",
      "Coordinates like (4, 3) tell you where a point is. Start at 0, in the bottom left corner. The <b>first</b> number tells you how far to go <b>across</b>, the second how far to go <b>up</b>. Across comes first: along the corridor, then up the stairs.",
      fig(g([{ x:4, y:3, label:"(4, 3)", cls:"end" }], [[0, 0, 4, 0], [4, 0, 4, 3]]), "4 across, then 3 up", "wide")) +
    sec("Order matters",
      "(4, 3) and (3, 4) are different places. Read the number <b>along the bottom</b> first, then the number <b>up the side</b>.",
      fig(g([{ x:4, y:3, label:"(4, 3)", cls:"end" }, { x:3, y:4, label:"(3, 4)" }]), "Two different points", "wide")) +
    sec("Points on the lines",
      "A 0 means don't move that way. (0, 2) is 0 across, so it is on the line going up. (4, 0) is 0 up, so it is on the bottom line.",
      fig(g([{ x:0, y:2, label:"(0, 2)" }, { x:4, y:0, label:"(4, 0)", cls:"end" }]), "", "wide")) +
    sec("Moving a point",
      "Moving <b>right</b> adds to the first number and <b>left</b> takes away from it. Moving <b>up</b> adds to the second number and <b>down</b> takes away from it.",
      fig(g([{ x:1, y:4, label:"A (1, 4)" }, { x:4, y:2, cls:"end", label:"(4, 2)" }], [[1, 4, 4, 4], [4, 4, 4, 2]]), "A moves 3 right and 2 down: 1 + 3 = 4, 4 − 2 = 2", "wide")) +
    sec("Describing a move",
      "To say how a point moves from A to B, count the squares <b>across</b> first (right or left), then <b>up or down</b>. From (1, 4) to (4, 2) is “3 right, 2 down”.") +
    sec("The fourth corner of a rectangle",
      "Find the corner straight above or below the gap. Copy its <b>across</b> number. Find the corner level with the gap. Copy its <b>up</b> number.",
      fig(g([{ x:1, y:1, label:"A" }, { x:5, y:1, label:"B" }, { x:5, y:4, label:"C" }, { x:1, y:4, label:"D (1, 4)", cls:"end" }], [[1, 1, 5, 1], [5, 1, 5, 4], [5, 4, 1, 4], [1, 4, 1, 1]]), "D is above A (1 across) and level with C (4 up)", "wide"));
};

Y4.TOPICS.push({ id:"shapes", title:"Shapes & Position", emoji:"🔷",
  skills:[shapesSkill, anglesSkill, symmetry, coordinates] });
})();
