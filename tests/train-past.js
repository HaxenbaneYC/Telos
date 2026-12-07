// A forgotten workout can be logged on an earlier day (Train day arrows, back to 6 Dec), and the rotation follows it.
//   node tests/train-past.js [coach.html]   (needs Playwright)
const { chromium } = require('playwright'), path = require('path');
const F = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '..', 'coach.html'));
const VP = "document.addEventListener('DOMContentLoaded',()=>{const m=document.createElement('meta');m.name='viewport';m.content='width=device-width, initial-scale=1, viewport-fit=cover';document.head.appendChild(m);});";
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
  await ctx.clock.setFixedTime(new Date('2026-12-09T12:00:00'));   // Wed, day four of the coach plan
  await ctx.addInitScript(VP);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const click = async s => { await p.evaluate(s => document.querySelector(s).click(), s); await p.waitForTimeout(250); };
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('telos_v3') || '{}'));
  const head = () => p.textContent('#trToday h3');
  await p.goto(F); await p.waitForTimeout(700);
  await click('nav [data-tab=train]');
  ok(await p.textContent('#trDate') === 'Today' && await p.$eval('#tNext', e => e.disabled), 'starts on today, no going forward');
  ok(await head() === 'Upper', 'nothing logged: Upper is still owed today');
  for (let i = 0; i < 4; i++) await click('#tPrev');
  ok(await p.$eval('#tPrev', e => e.disabled) && /6/.test(await p.textContent('#trDate')), 'goes back to the start of the coach plan, Sun 6 Dec, no further');
  await click('#trDone');
  ok((await st()).sess['2026-12-06'] === 0 && (await st()).ticks['2026-12-06-d'].train, 'Upper logged on 6 Dec');
  ok(/Upper logged for Sun.*6/.test(await p.textContent('#toast')), 'toast names the day: ' + await p.textContent('#toast'));
  await click('#tNext'); await click('#tNext');            // Tue 8
  ok(await head() === 'Lower', 'Tue 8 owes Lower after Upper on the 6th');
  await click('#trDone');
  await click('#bikeBtn');
  ok((await st()).sess['2026-12-08'] === 1 && (await st()).ticks['2026-12-08-d'].bike, 'Lower and the bike ride logged on Tue 8');
  await p.fill('#aKm', '3'); await click('#aAdd');
  ok(((await st()).acts['2026-12-08'] || []).length === 1 && !(await st()).acts['2026-12-09'], 'activity goes on the picked day');
  await click('#tNext');                                    // today
  ok(await p.textContent('#trDate') === 'Today' && await head() === 'Rest', 'today now owes the rest day');
  const plan = await p.$$eval('#weekPlan .an', l => l.map(e => e.textContent));
  ok(plan[0] === 'Rest' && plan[1] === 'Push', 'next 7 days from today: ' + plan.join(', '));
  await click('[data-ses="0"]');
  const t = await p.textContent('#trToday');
  ok(/Lat pulldown/.test(t) && /4 × 4–8/.test(t) && /RIR 1/.test(t) && /2 warm-up · rest 2–3 min/.test(t), 'Upper shows sets × reps, RIR, warm-ups and rest');
  ok(!/RPE|Incline walk|Bike ride/.test(t + await p.textContent('#weekPlan')), 'no RPE, incline walk or bike day left');
  await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: '/tmp/claude-0/train.png' });
  await b.close(); process.exit(bad ? 1 : 0);
})();
