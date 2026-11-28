// Plays every combination of set-up choices through 2021-2025, then every road to its end,
// and fails if any number is not finite or any game never finishes.
// Run from anywhere:  node tests/model-sanity.cjs
const path = require('path');
const M = require(process.argv[2] || path.join(__dirname, '..', 'model.js'));
let bad = 0, runs = 0;
const finite = (o, where) => {
  if (typeof o === 'number') { if (!Number.isFinite(o)) { bad++; console.log('not a finite number at', where); } return; }
  if (!o || typeof o !== 'object') return;
  for (const k of Object.keys(o)) if (k !== 'rand') finite(o[k], where + '.' + k);
};
const setups = [];
for (const rate of [0, 0.069, 0.15, 0.3])
  for (const open of [true, false])
    for (const harden of [true, false])
      for (const reins of [0, 0.5, 0.8])
        for (const claims of ['fast', 'stall'])
          for (const recoup of [0, 0.5]) setups.push({ rate, open, harden, reins, claims, recoup });
let brokeBeforeRoad = 0;
for (const s of setups) {
  const base = M.playHistory(s, 5, 20260101);
  finite({ surplus: base.surplus, fair: base.fair, premium: base.premium, policies: base.policies, tot: base.tot }, 'history');
  if (base.insolvent) { brokeBeforeRoad++; continue; }
  for (const road of M.ROADS) {
    const plan = M.defaultPlan(road, s);
    const g = M.cloneGame(base);
    let guard = 0;
    while (!g.done && guard++ < 20) M.step(g, M.roadDecision(road, plan, g));
    if (!g.done) { bad++; console.log('never finished', road, JSON.stringify(s)); }
    finite({ surplus: g.surplus, fair: g.fair, bare: g.bare, premium: g.premium, policies: g.policies, tot: g.tot }, road);
    runs++;
  }
}
const typical = { rate: 0.069, open: true, harden: true, reins: 0.5, claims: 'fast', recoup: 0.5 };
const base = M.playHistory(typical, 5, 20260101);
const t0 = Date.now();
const sim = M.ROADS.map(r => M.simulateRoad(base, r, M.defaultPlan(r, typical), 1000));
const ms = Date.now() - t0;
sim.forEach(r => finite(r, 'sim.' + r.road));
console.log(JSON.stringify({ setups: setups.length, brokeBeforeRoad, roadRuns: runs, problems: bad, sixRoadsThousandFuturesMs: ms }));
process.exit(bad ? 1 : 0);
