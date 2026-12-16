  var START = "2026-11-22", TARGET = 69;

  var PHASES = [
    { n: "Re-entry",   w: [1, 2],   kcal: 2350, p: 185, f: 78, c: 215,
      d: "The own plan, 22 Nov to 5 Dec. Steps 5k to 8k, RPE 8 cap in week one." }
  ];
  // From 6 Dec 2026 the plan is his coach's (Y2Fitness): fixed meals and an upper/lower + push/pull/legs split.
  // The nutrition plan runs to 19 Dec; until the next one arrives the same plan carries on.
  var PLAN_FROM = "2026-12-06", PLAN_TO = "2026-12-19";

  // per 100 g before cooking (raw meat, dry rice and pasta): [id, name, kcal, P, F, C]
  var FOODS = {
    protein: [
      ["chk",  "Chicken breast",         120, 22.5, 2.6, 0],
      ["thi",  "Chicken thigh, skinless",121, 19.7, 4.1, 0],
      ["tur",  "Turkey breast",          114, 23.7, 1.5, 0],
      ["sir",  "Sirloin steak, trimmed", 131, 22.1, 4.1, 0],
      ["rib",  "Ribeye",                 250, 23,  17,   0],
      ["lam",  "Lamb leg",               250, 24,  17,   0],
      ["mi5",  "Lean beef mince 5%",     137, 21.4, 5,   0],
      ["mi10", "Lean mince 10%",         176, 20,  10,   0],
      ["sal",  "Salmon",                 208, 20,  13,   0],
      ["cod",  "Cod or white fish",       82, 18,   0.7, 0],
      ["prw",  "Prawns",                  85, 20,   0.5, 0],
      ["tun",  "Tuna, drained",          110, 25,   1,   0],
      ["yog",  "Greek yogurt",            63, 10,   0.5, 4.5],
      ["cot",  "Cottage cheese",          98, 11,   4.3, 3.4],
      ["egg",  "Whole eggs",             143, 12.6, 9.5, 0.7],
      ["egx",  "Eggs — mixed",         143, 12.6, 9.5, 0.7],
      ["ewh",  "Egg whites",              52, 11,   0.2, 0.7],
      ["whe",  "Whey powder",            400, 80,   7,   8]
    ],
    carb: [
      ["ric", "Rice, dry",          365,  7.1, 0.7, 80],
      ["pas", "Pasta, dry",         371, 13,   1.5, 75],
      ["pot", "Potato, raw",         77,  2,   0.1, 17],
      ["swt", "Sweet potato, raw",   86,  1.6, 0.1, 20],
      ["sou", "Sourdough",          272, 10.8, 2.4, 51.9],
      ["tst", "Brown toast",        252, 12.4, 3.5, 42.7],
      ["oat", "Oats, dry",          378, 13.2, 6.7, 67.8],
      ["veg", "Mixed veg",           20,  1,   0.2, 4],
      ["msk", "Skimmed milk",        34,  3.4, 0.1, 5],
      ["mss", "Semi-skimmed milk",   46,  3.5, 1.7, 4.7],
      ["mus", "Muesli",             360, 10,   6,   65],
      ["tor", "Flour wrap",         297,  8,   7.6, 49.3],
      ["ban", "Banana",              89,  1.1, 0.3, 23],
      ["dat", "Dates",              277,  1.8, 0.2, 75]
    ],
    fat: [
      ["oil", "Olive oil",  884,  0,   100, 0],
      ["but", "Butter",     717,  0.9,  81, 0.1],
      ["alm", "Almonds",    579, 21,    50, 22],
      ["pea", "Peanuts",    567, 26,    49, 16],
      ["cas", "Cashews",    553, 18.2,  43.9, 30.2],
      ["wal", "Walnuts",    654, 15.2,  65.2, 13.7],
      ["pis", "Pistachios", 560, 20.2,  45.3, 27.2],
      ["haz", "Hazelnuts",  628, 14.9,  60.8, 16.7],
      ["avo", "Avocado",    160,  2,    15, 9]
    ]
  };
  function hasFood(cat, id) {
    var a = FOODS[cat];
    if (!a) return false;
    for (var i = 0; i < a.length; i++) if (a[i][0] === id) return true;
    return false;
  }
  function food(cat, id) {
    var a = FOODS[cat];
    for (var i = 0; i < a.length; i++) if (a[i][0] === id) return a[i];
    return a[0];
  }

  // Things you count rather than weigh. g = one piece, so the scale
  // is still right underneath, but the number you read is pieces.
  var PIECE = {
    egg: { g: 50,  one: "whole egg",       many: "whole eggs" },
    ewh: { g: 33,  one: "egg white",       many: "egg whites" },
    tst: { g: 25,  one: "slice brown toast", many: "slices brown toast" },
    tor: { g: 49,  one: "wrap",            many: "wraps" },
    ban: { g: 118, one: "banana",          many: "bananas" },
    dat: { g: 8,   one: "date",            many: "dates" }
  };
  function round5(x) { return Math.max(0, Math.round(x / 5) * 5); }
  function pieces(id, n) {
    var pc = PIECE[id];
    return { g: n * pc.g, n: n, noun: (n === 1 ? pc.one : pc.many), sub: (n * pc.g) + " g" };
  }
  // Rounds a portion the way it is actually served: to the piece if it
  // has pieces, to 5 g if it does not.
  function qty(id, g) {
    var pc = PIECE[id];
    if (!pc) { var r = round5(g); return { g: r }; }
    return pieces(id, Math.max(1, Math.round(g / pc.g)));
  }
  // Milk is weighed in ml. Per 100 ml.
  var ML = { mss: "semi-skimmed", msk: "skimmed" };
  // His swaps (his coach's rules, Dec 2026): any protein at the same raw weight; any unsalted nuts at the same weight;
  // breakfast bread can change. 60 g oats, 80 g sourdough and 4 slices of brown toast (about 100 g) carry the same
  // carbs (about 41 g) and calories (220–250).
  var PRO = ["chk", "tur", "mi5", "sir", "cod", "prw", "tun", "sal", "thi", "rib"];
  var NUTS = ["alm", "pea", "cas", "wal", "pis", "haz"];
  function opts(cat, ids, g) { return ids.map(function (id) { return [cat, id, g]; }); }
  // An item is [category, food id, grams], or a swap { k: key, n: label, o: [items] } whose first option is the coach's.
  // Plans are dated: a day eats the latest plan that has started. Ticks, skips and snapshots key on the meal id.
  var PLANS = [
    { from: "2026-12-06", n: "Five meals",
      meals: [["m1", "08:30", "Breakfast"], ["m2", "11:30", "Meal 2"], ["m3", "14:30", "Meal 3"], ["m4", "17:30", "Snack"], ["m5", "21:00", "Meal 5"]],
      items: {
        m1: [["protein", "egg", 200], { k: "bread", n: "Bread", o: [["carb", "sou", 80], ["carb", "tst", 100], ["carb", "oat", 60]] },
             { k: "nut", n: "Nuts", o: opts("fat", NUTS, 20) }, ["carb", "mss", 250]],
        m2: [{ k: "m2p", n: "Protein", o: opts("protein", PRO, 160) }, ["carb", "ric", 100], ["carb", "veg", 50]],
        m3: [{ k: "m3p", n: "Protein", o: opts("protein", PRO, 160) }, ["carb", "ric", 100], ["carb", "veg", 50]],
        m4: [["protein", "whe", 30]],
        m5: [{ k: "m5p", n: "Protein", o: opts("protein", PRO, 160) }, ["carb", "ric", 80], { k: "nut", n: "Nuts", o: opts("fat", NUTS, 10) }, ["carb", "veg", 50]]
      } },
    // The coach's second sheet (7 Dec): four meals. Meal 3 is the shake; carbs can be rice, pasta or potato.
    { from: "2026-12-08", n: "Four meals",
      meals: [["m1", "08:30", "Meal 1"], ["m2", "12:00", "Meal 2"], ["m3", "16:00", "Meal 3"], ["m4", "20:30", "Meal 4"]],
      items: {
        m1: [["protein", "egg", 200], { k: "bread", n: "Bread", o: [["carb", "tst", 100], ["carb", "sou", 80], ["carb", "oat", 60]] },
             { k: "nut", n: "Nuts", o: opts("fat", NUTS, 20) }, ["carb", "msk", 200]],
        m2: [{ k: "m2p", n: "Protein", o: opts("protein", PRO, 200) }, { k: "m2c", n: "Carbs", o: [["carb", "ric", 80], ["carb", "pas", 80], ["carb", "pot", 300]] }],
        m3: [["carb", "ban", 200], ["protein", "whe", 30], ["carb", "msk", 200], { k: "nut", n: "Nuts", o: opts("fat", NUTS, 20) }],
        m4: [{ k: "m4p", n: "Protein", o: opts("protein", PRO, 200) }, { k: "m4c", n: "Carbs", o: [["carb", "ric", 80], ["carb", "pas", 80], ["carb", "pot", 300]] },
             ["carb", "veg", 125]]
      } }
  ];
  function planVer(d) { for (var i = PLANS.length - 1; i > 0; i--) if (d >= PLANS[i].from) return PLANS[i]; return PLANS[0]; }
  function mealsOn(d) { return planVer(d).meals; }
  function itemsOn(d, id) { return planVer(d).items[id] || []; }
  var NOTE = { sou: "one big slice · weigh it", tst: "4 slices should weigh about 100 g", tun: "3 times a week at most", ban: "weigh it: 2 small or 1½ large" };
  // A swap made on a day holds from that day on, until it is changed again.
  function swapOn(d, k) {
    var best = null, v = null, x;
    for (x in S.swap) if (x <= d && S.swap[x][k] && (best === null || x > best)) { best = x; v = S.swap[x][k]; }
    return v;
  }
  function itemOn(d, it) {
    if (Array.isArray(it)) return it;
    var v = swapOn(d, it.k);
    for (var i = 0; i < it.o.length; i++) if (it.o[i][1] === v) return it.o[i];
    return it.o[0];
  }
  function part(it, sw) {
    var r = food(it[0], it[1]), g = it[2], u = g / 100, pc = PIECE[it[1]];
    var pt = { cat: it[0], g: g, name: r[1], id: it[1], t: { k: r[2] * u, p: r[3] * u, f: r[4] * u, c: r[5] * u } };
    if (pc) { var n = Math.round(g / pc.g); pt.n = n; pt.noun = n === 1 ? pc.one : pc.many; pt.sub = g + " g"; }
    if (ML[it[1]]) { pt.n = g; pt.noun = "ml milk"; pt.sub = ML[it[1]]; }
    if (NOTE[it[1]]) pt.note = NOTE[it[1]];
    if (sw) pt.sw = sw;
    return pt;
  }
  function mealOn(d, id) {
    var parts = itemsOn(d, id).map(function (it) { return part(itemOn(d, it), it.k); });
    var raw = { k: 0, p: 0, f: 0, c: 0 };
    parts.forEach(function (pt) { raw.k += pt.t.k; raw.p += pt.t.p; raw.f += pt.t.f; raw.c += pt.t.c; });
    return { parts: parts, raw: raw, m: mealById(id, d),
             tot: { k: Math.round(raw.k), p: Math.round(raw.p), f: Math.round(raw.f), c: Math.round(raw.c) } };
  }
  function mealById(id, d) {
    var ms = mealsOn(d || DAY);
    for (var i = 0; i < ms.length; i++) if (ms[i][0] === id) return ms[i];
    return ms[0];
  }
  // what a swap would change on that day's meal, for the picker: "+41 kcal"
  function swapDelta(it, opt) { var a = part(it.o[0]).t.k, b = part(opt).t.k, d = Math.round(b - a); return d ? (d > 0 ? "+" : "−") + Math.abs(d) + " kcal" : "same kcal"; }

  var FREE = {};
  function planOn(d) {
    if (FREE[d]) return FREE[d];
    var out = {};
    mealsOn(d).forEach(function (m) { out[m[0]] = mealOn(d, m[0]); });
    return (FREE[d] = { out: out });
  }
  function dayPlan() { return planOn(DAY).out; }
  function buildMeal(mealId) { return dayPlan()[mealId]; }
  // Each plan as written, with the coach's defaults: the day's target.
  PLANS.forEach(function (pl) {
    var t = { k: 0, p: 0, f: 0, c: 0 };
    pl.meals.forEach(function (m) {
      pl.items[m[0]].forEach(function (it) { var x = part(Array.isArray(it) ? it : it.o[0]).t; t.k += x.k; t.p += x.p; t.f += x.f; t.c += x.c; });
    });
    pl.ph = { n: "Coach plan", kcal: Math.round(t.k / 5) * 5, p: Math.round(t.p), f: Math.round(t.f), c: Math.round(t.c),
      d: (pl.meals.length === 4 ? "Four" : "Five") + " fixed meals, weighed raw. Grilled, baked or boiled, no oil. Beat one number in the gym every week." };
  });
  var PLANPH = PLANS[PLANS.length - 1].ph;

  var DAILY = [
    ["protein", "Protein hit", ""],
    ["water", "4 L water", ""],
    ["supp", "Supplements", "Omega 3 ×2 and multivitamin after breakfast, creatine 5 g after training"],
    ["steps", "Steps to target", ""],
    ["train", "Trained, or deliberate rest", ""]
  ];

  // His coach's split from 6 Dec 2026, on a seven-day rotation: Upper, Lower, Rest, Push, Pull, Legs, Rest.
  // Upper and Lower are heavy, Push, Pull and Legs are volume. The rotation follows what was done (rotState).
  var WEEKPLAN = [
    ["", "Upper", "Heavy · 18 sets"], ["", "Lower", "Heavy · 18 sets"], ["", "Rest", ""],
    ["", "Push", "Volume · 22 sets"], ["", "Pull", "Volume · 19 sets"], ["", "Legs", "Volume · 20 sets"], ["", "Rest", ""]
  ];
  // [exercise, working sets, reps, rest, RIR, warm-up sets, main lift]. RIR = reps left in the tank.
  var SESSIONS = [
    { d: "Upper", ex: [["Lat pulldown", 4, "4–8", "2–3 min", "1", 2, 1], ["Incline Smith press", 4, "4–8", "2–3 min", "1", 1, 1],
      ["Cable lateral raise", 3, "8–10", "2–3 min", "1", 1, 0], ["T-bar row", 2, "8–10", "2 min", "1", 0, 0],
      ["Machine chest press", 2, "8–10", "2 min", "1", 0, 0], ["Machine crunch", 3, "6–8", "90–120 s", "0–1", 0, 0]] },
    { d: "Lower", ex: [["Barbell back squat", 4, "4–6", "2–3 min", "1", 2, 1], ["Leg press", 3, "3–5", "2–3 min", "1", 1, 1],
      ["Leg extension", 3, "6–8 ea", "90–120 s", "0–1", 1, 0], ["Lying leg curl", 3, "8–10", "60–90 s", "0–1", 0, 0],
      ["Hip adduction", 2, "10–15", "60–90 s", "1", 0, 0], ["Standing calf raise", 3, "8–10", "60–90 s", "0–1", 0, 0]] },
    { d: "Push", ex: [["Incline DB press", 4, "8–10", "90–120 s", "0–1", 1, 1], ["Machine chest press", 3, "10–12", "90–120 s", "0–1", 1, 1],
      ["Pec deck", 3, "12–15", "60–90 s", "0–1", 0, 0], ["Cable lateral raise", 4, "12–15", "60–90 s", "0–1", 0, 0],
      ["Machine shoulder press", 2, "15–20", "60–90 s", "0–1", 0, 0], ["Overhead cable triceps ext.", 3, "10–12", "60–90 s", "0–1", 0, 0],
      ["Machine crunch", 3, "10–15", "60–90 s", "0", 0, 0]] },
    { d: "Pull", ex: [["Lat pulldown", 4, "10–12", "90–120 s", "0–1", 1, 1], ["Chest-supported row", 4, "8–12", "90–120 s", "0–1", 1, 1],
      ["T-bar row", 3, "12–15", "60–90 s", "0–1", 0, 0], ["Reverse pec deck", 3, "12–15", "60–90 s", "0–1", 0, 0],
      ["Incline DB curl", 3, "10–12", "60–90 s", "0–1", 0, 0], ["Hammer curl", 2, "10–12", "60–90 s", "0–1", 0, 0]] },
    { d: "Legs", ex: [["Smith machine squat", 3, "8–12", "90–120 s", "0–1", 1, 1], ["Leg press", 3, "8–10", "90–120 s", "0–1", 1, 1],
      ["Single-leg extension", 4, "12–15", "60–90 s", "0–1", 0, 0], ["Seated leg curl", 4, "10–12", "60–90 s", "0–1", 0, 0],
      ["Seated calf raise", 3, "12–15", "60–90 s", "0–1", 0, 0], ["Hanging leg raise", 3, "10–15", "60 s", "2", 0, 0]] }
  ];

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate()); }
  function parseISO(s) { var p = s.split("-"); return new Date(+p[0], +p[1]-1, +p[2]); }
  function dayDiff(a,b) { return Math.round((parseISO(b)-parseISO(a))/86400000); }
  function shift(d,n) { var x = parseISO(d); x.setDate(x.getDate()+n); return iso(x); }
  var TODAY = iso(new Date()), YDAY = shift(TODAY,-1);
  var DAY = TODAY;   // the day the Today screen is showing: today, or an earlier one being reviewed or filled in

  function weekNumber() { var d = dayDiff(START,TODAY); return d<0?1:Math.floor(d/7)+1; }
  // week of the coach's plan, 1 from 6 Dec
  function planWeek(d) { return Math.max(1, Math.floor(dayDiff(PLAN_FROM, d || TODAY) / 7) + 1); }
  function phaseOn(iso) {
    if (iso >= PLAN_FROM) return planVer(iso).ph;
    var d = dayDiff(START, iso), w = d < 0 ? 1 : Math.min(13, Math.floor(d / 7) + 1);
    for (var i=0;i<PHASES.length;i++) if (w>=PHASES[i].w[0]&&w<=PHASES[i].w[1]) return PHASES[i];
    return PHASES[PHASES.length-1];
  }
  function currentPhase() { return phaseOn(TODAY); }
  function eatenOn(d) {
    var t = S.ticks[d]||{}, o = {k:0,p:0,f:0,c:0};
    mealsOn(d).forEach(function(m){ if(t[m[0]]){ var b=snapTot(d,m[0]); o.k+=b.k;o.p+=b.p;o.f+=b.f;o.c+=b.c; } });
    (S.extras[d]||[]).forEach(function(e){ o.k+=e.k||0;o.p+=e.p||0;o.f+=e.f||0;o.c+=e.c||0; });
    // whole numbers: extras carry decimals, and a float sum must never reach the screen or an "over?" test
    o.k=Math.round(o.k); o.p=Math.round(o.p); o.f=Math.round(o.f); o.c=Math.round(o.c);
    return o;
  }
  function carryover(day) {
    var prev = shift(day || DAY, -1), ph = phaseOn(prev);
    if ((day || DAY) >= PLAN_FROM) return 0;   // the coach's plan is fixed: an overshoot is not taken off tomorrow
    if (!S.ticks[prev] && !(S.extras[prev]||[]).length) return 0;
    var over = eatenOn(prev).k - ph.kcal;
    return over <= 150 ? 0 : -Math.min(300, Math.round(over));
  }
  function targetOn(d) { var ph = phaseOn(d); return {k: ph.kcal + carryover(d), p: ph.p, f: ph.f, c: ph.c}; }
  function todayTarget() { return targetOn(DAY); }
  function entries() { return Object.keys(S.weights).sort().map(function(k){return {d:k,w:S.weights[k]};}); }
  function mean(a) { return a.reduce(function(s,x){return s+x;},0)/a.length; }
  var $ = function(id){ return document.getElementById(id); };
  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c];}); }



