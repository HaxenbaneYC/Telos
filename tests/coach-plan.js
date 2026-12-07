// The coach's plan (Y2Fitness, 6 Dec 2026) as the app serves it. Each meal must match his sheet, with the two changes
// he asked for: 250 ml milk at breakfast and sourdough instead of oats. Swaps keep the raw weight, hold from the day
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
  await ctx.addInitScript(function () { var D = Date, t = new D("2026-12-07T10:00:00").getTime(); Date = class extends D { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }; });
  var p = await ctx.newPage(), errs = []; p.on("pageerror", function (e) { errs.push(e.message); });
  await p.goto("file://" + tmp); await p.waitForTimeout(300);
  var r = await p.evaluate(function () {
    var T = window.__T, pl = T.planOn("2026-12-07").out, o = {};
    ["m1", "m2", "m3", "m4", "m5"].forEach(function (id) { o[id] = { k: pl[id].tot.k, p: pl[id].tot.p, items: pl[id].parts.map(function (x) { return x.name + ":" + x.g; }) }; });
    o.ph = T.PLANPH; o.phase = T.phaseOn("2026-12-07").n; o.before = T.phaseOn("2026-12-05").n;
    T.S.swap["2026-12-08"] = { m2p: "sal", nut: "wal", bread: "tst" }; T.FREE();
    var a = T.planOn("2026-12-08").out, z = T.planOn("2026-12-10").out, y = T.planOn("2026-12-07").out;
    o.sw = { m2: a.m2.parts[0].name + ":" + a.m2.parts[0].g, m2k: a.m2.tot.k, nut: a.m1.parts[2].name + ":" + a.m1.parts[2].g, nut5: a.m5.parts[2].name,
             bread: a.m1.parts[1].n + " " + a.m1.parts[1].noun, later: z.m2.parts[0].name, before: y.m2.parts[0].name };
    return o;
  });
  // the sheet: breakfast 629 (oats 227 -> sourdough 218, + milk 115), meals 2 and 3 567, snack 120, meal 5 552
  check(Math.abs(r.m1.k - 734) <= 3, "breakfast " + r.m1.k + " kcal (sheet 629, minus oats 227, plus 80 g sourdough 218 and 250 ml milk 115)");
  check(Math.abs(r.m2.k - 567) <= 3 && Math.abs(r.m3.k - 567) <= 3, "meals 2 and 3: " + r.m2.k + " and " + r.m3.k + " kcal (sheet 567)");
  check(Math.abs(r.m4.k - 120) <= 3, "snack " + r.m4.k + " kcal (sheet 120)");
  check(Math.abs(r.m5.k - 552) <= 3, "meal 5 " + r.m5.k + " kcal (sheet 552)");
  check(r.m2.items.join() === "Chicken breast:160,Rice, dry:100,Mixed veg:50", "meal 2 is " + r.m2.items.join(", "));
  check(Math.abs(r.ph.kcal - 2540) <= 10 && Math.abs(r.ph.p - 202) <= 2, "day target " + r.ph.kcal + " kcal, " + r.ph.p + " g protein");
  check(r.phase === "Coach plan" && r.before === "Re-entry", "6 Dec on is the coach plan, before it the own plan");
  check(r.sw.m2 === "Salmon:160" && r.sw.m2k > 567, "protein swap keeps 160 g raw and counts salmon: " + r.sw.m2k + " kcal");
  check(r.sw.nut === "Walnuts:20" && r.sw.nut5 === "Walnuts", "nut swap holds at breakfast and meal 5");
  check(r.sw.bread === "4 slices brown toast", "bread swap is 4 slices brown toast");
  check(r.sw.later === "Salmon" && r.sw.before === "Chicken breast", "a swap holds from its day on, not before");
  check(!errs.length, "no page errors " + JSON.stringify(errs));
  await b.close(); process.exit(bad ? 1 : 0);
})();
