// The coach's plans as the app serves them: the first sheet (6-7 Dec, five meals, with his 250 ml milk and sourdough)
// and the second (from 8 Dec, four meals). Each meal must match the sheet. Swaps keep the raw weight, hold from the day
// they are made, and the shopping list follows them.
//   node tests/coach-plan.js [coach.html]       (needs Playwright; exits 1 on a miss)
var chromium = require("playwright").chromium, fs = require("fs"), os = require("os"), path = require("path");
var file = path.resolve(process.argv[2] || path.join(__dirname, "..", "coach.html"));
var html = fs.readFileSync(file, "utf8"), end = html.lastIndexOf("})();");
html = html.slice(0, end) + "window.__T={planOn:planOn,PLANPH:PLANPH,phaseOn:phaseOn,S:S,FREE:function(){FREE={};}};\n" + html.slice(end);
var tmp = path.join(os.tmpdir(), "telos-coach-plan.html"); fs.writeFileSync(tmp, html);
var bad = 0;
function check(ok, what) { if (!ok) bad++; console.log((ok ? "ok   " : "FAIL ") + what); }
(async function () {
  var b = await chromium.launch(), ctx = await b.newContext();
  await ctx.addInitScript(function () { var D = Date, t = new D("2026-12-08T10:00:00").getTime(); Date = class extends D { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }; });
  var p = await ctx.newPage(), errs = []; p.on("pageerror", function (e) { errs.push(e.message); });
  await p.goto("file://" + tmp); await p.waitForTimeout(300);
  var r = await p.evaluate(function () {
    var T = window.__T, pl = T.planOn("2026-12-07").out, o = {};
    ["m1", "m2", "m3", "m4", "m5"].forEach(function (id) { o[id] = { k: pl[id].tot.k, p: pl[id].tot.p, items: pl[id].parts.map(function (x) { return x.name + ":" + x.g; }) }; });
    o.ph1 = T.phaseOn("2026-12-07"); o.phase = T.phaseOn("2026-12-07").n; o.before = T.phaseOn("2026-12-05").n;
    var q = T.planOn("2026-12-08").out; o.n = {};
    Object.keys(q).forEach(function (id) { o.n[id] = { k: q[id].tot.k, p: q[id].tot.p, items: q[id].parts.map(function (x) { return x.name + ":" + x.g; }) }; });
    o.ph = T.PLANPH; o.ph2 = T.phaseOn("2026-12-08");
    T.S.swap["2026-12-09"] = { m2p: "sal", m4c: "pot", nut: "wal", bread: "sou" }; T.FREE();
    var a = T.planOn("2026-12-09").out, z = T.planOn("2026-12-12").out, y = T.planOn("2026-12-08").out;
    o.sw = { m2: a.m2.parts[0].name + ":" + a.m2.parts[0].g, m2k: a.m2.tot.k, m4c: a.m4.parts[1].name + ":" + a.m4.parts[1].g, nut: a.m1.parts[2].name + ":" + a.m1.parts[2].g, nut3: a.m3.parts[3].name,
             bread: a.m1.parts[1].name + ":" + a.m1.parts[1].g, later: z.m2.parts[0].name, before: y.m2.parts[0].name };
    return o;
  });
  // first sheet (6-7 Dec): breakfast 629 (oats 227 -> sourdough 218, + milk 115), meals 2 and 3 567, snack 120, meal 5 552
  check(Math.abs(r.m1.k - 734) <= 3, "6-7 Dec breakfast " + r.m1.k + " kcal (sheet 629, minus oats 227, plus 80 g sourdough 218 and 250 ml milk 115)");
  check(Math.abs(r.m2.k - 567) <= 3 && Math.abs(r.m3.k - 567) <= 3, "6-7 Dec meals 2 and 3: " + r.m2.k + " and " + r.m3.k + " kcal (sheet 567)");
  check(Math.abs(r.m4.k - 120) <= 3 && Math.abs(r.m5.k - 552) <= 3, "6-7 Dec snack " + r.m4.k + ", meal 5 " + r.m5.k);
  check(Math.abs(r.ph1.kcal - 2540) <= 10 && Math.abs(r.ph1.p - 202) <= 2, "6-7 Dec target " + r.ph1.kcal + " kcal, " + r.ph1.p + " g protein");
  check(r.phase === "Coach plan" && r.before === "Re-entry", "6 Dec on is the coach plan, before it the own plan");
  // second sheet (from 8 Dec): four meals
  check(Object.keys(r.n).join() === "m1,m2,m3,m4", "from 8 Dec four meals: " + Object.keys(r.n).join());
  check(r.n.m1.items.join() === "Whole eggs:200,Brown toast:100,Almonds:20,Skimmed milk:200", "meal 1 is " + r.n.m1.items.join(", "));
  check(r.n.m2.items.join() === "Chicken breast:200,Rice, dry:80", "meal 2 is " + r.n.m2.items.join(", "));
  check(r.n.m3.items.join() === "Banana:200,Whey powder:30,Skimmed milk:200,Almonds:20", "meal 3 is " + r.n.m3.items.join(", "));
  check(r.n.m4.items.join() === "Chicken breast:200,Rice, dry:80,Mixed veg:125", "meal 4 is " + r.n.m4.items.join(", "));
  check(Math.abs(r.ph.kcal - 2295) <= 10 && Math.abs(r.ph.p - 188) <= 2 && r.ph2 === r.ph, "from 8 Dec target " + r.ph.kcal + " kcal, " + r.ph.p + " g protein (meals as listed)");
  check(r.sw.m2 === "Salmon:200" && r.sw.m2k > 532, "protein swap keeps 200 g raw and counts salmon: " + r.sw.m2k + " kcal");
  check(r.sw.m4c === "Potato, raw:300", "carb swap: " + r.sw.m4c);
  check(r.sw.nut === "Walnuts:20" && r.sw.nut3 === "Walnuts", "nut swap holds at meal 1 and the shake");
  check(r.sw.bread === "Sourdough:80", "bread swap: " + r.sw.bread);
  check(r.sw.later === "Salmon" && r.sw.before === "Chicken breast", "a swap holds from its day on, not before");
  check(!errs.length, "no page errors " + JSON.stringify(errs));
  await b.close(); process.exit(bad ? 1 : 0);
})();
