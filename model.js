/* Golden Poppy Insurance: a small model of a California home insurer.
   Works in the browser (window.InsurerModel) and in Node (module.exports).
   Dollar amounts are whole dollars. Company figures are illustrative.
   The rules, the 2021 FAIR Plan count and the 2021-2025 fire seasons follow real sources. */
(function (root) {
  'use strict';

  var ZONES = ['low', 'wui'];   // low = valley homes, wui = homes at the forest's edge

  var P = {
    startYear: 2021,
    years: 10,
    marketShare: 0.012,           // 100,000 homes is about 1.2% of the state's roughly 8.3 million insured homes
    policies: { low: 75000, wui: 25000 },
    premium: { low: 1400, wui: 2000 },
    nonCat: { low: 700, wui: 800 },   // everyday claims per policy (theft, pipes, kitchen fires)
    cat: { low: 60, wui: 900 },       // expected wildfire loss per policy in a typical year
    nonCatInflation: 0.04,            // rebuilding costs rise
    catTrend: 0.05,                   // wildfire risk + rebuilding costs rise
    expenseRatio: 0.28,
    profitTarget: 0.05,
    surplus: 150e6,
    investYield: 0.03,
    histCatStart: 0.73,               // the 20-year historical average lags the true risk
    hearingThreshold: 0.07,           // a request ABOVE 7% lets a consumer group force a public hearing
    reinsLoad: 1.4,
    fairStart: 240123,                // FAIR Plan policies, Sept. 2021: about 240,000 (the plan's own table shows 273,346 a year later, after 13% growth)
    fairFloor: 150000,                // homes the game assumes no regular insurer will take, whatever the rules
    fairDrain: 0.2,                   // at most this share of the homes above that floor can leave the plan in one year
    fairLoss: 0.37,                   // a FAIR Plan home's typical fire loss, as a share of your forest-edge average (set so 2025 comes to about $1 billion)
    fairCapacity: 3,                  // FAIR can absorb 3x a typical year before assessing
    fairRecoup: 0.5,                  // half of an assessment may be passed on to policyholders
    mitigationDiscount: 0.03,
    mitigationEffect: 0.035,          // yearly cut in forest-edge wildfire loss while the program runs
    mitigationMax: 0.25,
    lowGrowth: 0.02,                  // valley book grows 2% a year
    growthOpen: 0.05,                 // forest-edge book grows 5% a year while you keep selling there
    attritionClosed: 0.05,            // a closed book shrinks 5% a year as customers move or sell
    toFair: 0.8,                      // share of homes you turn away that land in the FAIR Plan
    fromFair: 0.4,                    // share of your new forest-edge customers who come out of the FAIR Plan
    shieldShare: 0.4,                 // forest-edge homes protected from nonrenewal for a year after a severe fire
    exitExposure: 0.5,                // a leaving company's policies end on their renewal dates, so half a year of cover is left on average
    priceOut: 0.15,                   // customers who give up insurance per 100% one-year price jump (beyond 5%)
    markupChurn: 0.5,                 // customers lost to rivals per 100% markup over cost (open market only)
    stallPenalty: 0.05,               // fines and interest, as a share of wildfire claims, if you stall
    stallChurn: 0.04,                 // customers who leave after a claims scandal
    emergencyRate: 0.17,              // an emergency increase the Commissioner may allow a company in distress
    emergencyCapital: 25e6,           // new money the owners must put in as a condition of that increase
    warnLevel: 40e6                   // below this cushion the rating agencies start circling
  };
  P.stateHomes = (P.policies.low + P.policies.wui) / P.marketShare;

  var FIRE = [
    { p: 0.70, m: 0.2, label: 'Quiet fire year' },
    { p: 0.20, m: 1.5, label: 'Active fire year' },
    { p: 0.08, m: 4, label: 'Severe fire year' },
    { p: 0.02, m: 12, label: 'Catastrophic fire year' }
  ];
  var EXCESS = 0; // expected share of wildfire loss above a typical year
  FIRE.forEach(function (f) { EXCESS += f.p * Math.max(f.m - 1, 0); });

  /* 2021-2025 follow California's real fire seasons. After that the dice decide. */
  var HISTORY = [
    { m: 1.5, label: 'Active fire year', note: 'Dixie and Caldor fires' },
    { m: 0.2, label: 'Quiet fire year', note: '' },
    { m: 0.2, label: 'Quiet fire year', note: '' },
    { m: 1.5, label: 'Active fire year', note: 'Park Fire' },
    { m: 7, label: 'Severe fire year', note: 'Los Angeles fires' }
  ];

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function drawFire(s) {
    var u = s.rand(), acc = 0;
    s.draws += 1;
    for (var i = 0; i < FIRE.length; i++) { acc += FIRE[i].p; if (u < acc) return FIRE[i]; }
    return FIRE[FIRE.length - 1];
  }

  function fireClass(m) { return m < 1 ? 'q' : m < 4 ? 'a' : m < 12 ? 's' : 'c'; }

  function createGame(seed) {
    return {
      seed: seed, rand: rng(seed), draws: 0, t: 0, year: P.startYear,
      policies: { low: P.policies.low, wui: P.policies.wui },
      premium: { low: P.premium.low, wui: P.premium.wui },
      nonCat: { low: P.nonCat.low, wui: P.nonCat.wui },
      cat: { low: P.cat.low, wui: P.cat.wui },
      histCat: { low: P.cat.low * P.histCatStart, wui: P.cat.wui * P.histCatStart },
      pending: { low: 0, wui: 0 },
      surplus: P.surplus, hardMarket: 1, mitigation: 0,
      fair: P.fairStart, bare: 0, shield: 0,
      specialty: false, exited: false, insolvent: false, done: false,
      tot: { extraWui: 0, extraLow: 0, surcharge: 0, assessed: 0, penalty: 0, markup: 0, dropped: 0, blocked: 0, deficit: 0, capital: 0 },
      history: []
    };
  }

  function cloneGame(s, seed) {
    var c = JSON.parse(JSON.stringify(s, function (k, v) { return k === 'rand' || k === 'history' ? undefined : v; }));
    c.history = s.history.slice();
    if (seed == null) { c.rand = rng(s.seed); for (var i = 0; i < s.draws; i++) c.rand(); }
    else { c.seed = seed; c.draws = 0; c.rand = rng(seed); }
    return c;
  }

  /* The reform deal only applies if you promise to keep insuring fire country. */
  function committed(d) { return d.regime === 'sis' && !!d.wuiOpen && !(d.nonrenew > 0) && !d.exit; }

  /* The rate the regulator's formula supports, and the rate that would cover real cost, by zone. */
  function indications(s, d) {
    var denom = 1 - P.expenseRatio - P.profitTarget;
    var free = d.regime === 'free';
    var useModel = committed(d);
    var out = { usesModel: useModel, commitmentMet: useModel, free: free };
    var cat = { low: s.cat.low, wui: s.cat.wui * (1 - s.mitigation) };
    var expCat = s.policies.low * cat.low + s.policies.wui * cat.wui;
    // only the NET cost of reinsurance (price minus the claims it is expected to pay) is added
    var net = (d.reins || 0) * EXCESS * expCat * (P.reinsLoad * s.hardMarket - 1);
    ZONES.forEach(function (z) {
      var reinsPer = expCat > 0 ? net * (cat[z] / expCat) : 0;
      var need = (s.nonCat[z] + cat[z] + reinsPer) / denom;
      // the old formula looks back 20 years; after a very bad year it can overshoot, and no insurer may charge more than its real cost
      var ind = (useModel || free) ? need : Math.min(need, (s.nonCat[z] + s.histCat[z]) / denom);
      var cur = s.premium[z] * (1 + s.pending[z]);   // price once last year's hearing decision lands
      out[z] = { indicated: ind, change: ind / cur - 1, needed: need, gap: need / cur - 1, current: cur };
    });
    return out;
  }

  /* d = { regime:'classic'|'sis'|'free', rate, wuiOpen, nonrenew, reins:0|0.5|0.8, mitigation,
           markup (free only), claims:'fast'|'stall', recoup:0|0.5, exit, specialty, emergency }
     fire = optional scripted fire season { m, label, note } */
  function step(s, d, fire) {
    if (s.done) return null;
    var rec = { year: s.year, decision: d, notes: [], flags: {} };
    var free = d.regime === 'free', exiting = !!d.exit;
    var scale = 1 / P.marketShare;

    // 1. Prices. Last year's hearing decision takes effect first, then this year's filing.
    var applied = { low: s.pending.low, wui: s.pending.wui };
    rec.landed = { low: s.pending.low, wui: s.pending.wui };   // last year's hearing decision
    var approved = { low: 0, wui: 0 }, hearing = false, request = 0;
    ZONES.forEach(function (z) { s.premium[z] *= 1 + s.pending[z]; });
    s.pending = { low: 0, wui: 0 };
    var ind = indications(s, d);
    rec.usesModel = ind.usesModel;
    rec.needed = { low: ind.low.needed, wui: ind.wui.needed };
    rec.formula = { low: ind.low.indicated, wui: ind.wui.indicated };
    if (d.regime === 'sis' && !ind.commitmentMet) rec.flags.noCommit = true;
    if (free) {
      // open market: no filing to approve, the price moves straight to cost plus your markup
      ZONES.forEach(function (z) {
        var target = ind[z].needed * (1 + (z === 'wui' ? (d.markup || 0) : 0));
        var ch = target / s.premium[z] - 1;
        s.premium[z] = target; approved[z] = ch;
        applied[z] = (1 + applied[z]) * (1 + ch) - 1;
      });
    } else if (!exiting) {
      request = d.rateMax ? Math.max(0, Math.min(0.4, Math.max(ind.low.change, ind.wui.change))) : (d.rate || 0);
      hearing = request > P.hearingThreshold + 1e-9;
      ZONES.forEach(function (z) {
        var a = Math.max(0, Math.min(request, ind[z].change));
        approved[z] = a;
        if (hearing) s.pending[z] = a;
        else { s.premium[z] *= 1 + a; applied[z] = (1 + applied[z]) * (1 + a) - 1; }
      });
    }
    if (d.emergency && !free && !exiting) {
      // An emergency increase for a company in distress takes effect at once. It is an advance on what the company
      // can justify, so it stops at the real cost, and a request waiting on a hearing shrinks by what was allowed.
      var em = { low: 0, wui: 0 };
      ZONES.forEach(function (z) {
        em[z] = Math.max(0, Math.min(d.emergency, ind[z].needed / s.premium[z] - 1));
        s.premium[z] *= 1 + em[z]; applied[z] = (1 + applied[z]) * (1 + em[z]) - 1;
        if (s.pending[z] > 0) s.pending[z] = Math.max(0, (1 + s.pending[z]) / (1 + em[z]) - 1);
      });
      rec.emergencyAsked = d.emergency; rec.emergencyBy = em; rec.emergency = Math.max(em.low, em.wui);
      // The increase comes with a condition, as State Farm General's did in 2025: the owners put more money in.
      if (rec.emergency > 0.0005) { rec.capital = P.emergencyCapital; s.surplus += rec.capital; s.tot.capital += rec.capital; }
    }
    rec.requested = request; rec.approved = approved; rec.hearing = hearing; rec.applied = applied;

    // 2. Customers.
    var start = { low: s.policies.low, wui: s.policies.wui };
    var dropped = 0, blocked = 0, added = 0, attrition = 0, pricedOut = 0, toRivals = 0, lowLeft = 0, lowChurn = 0;
    if (exiting) {
      // Every customer gets a nonrenewal notice and each policy ends on its renewal date.
      // For this last year the company keeps a share of the premiums and of the claims.
      lowLeft = s.policies.low; dropped = s.policies.wui;
      s.policies.low *= P.exitExposure; s.policies.wui *= P.exitExposure;
    } else {
      if (d.specialty) {
        if (!s.specialty) { lowLeft = s.policies.low; s.policies.low = 0; s.specialty = true; }
      } else {
        var churn = Math.max(0, 0.4 * (applied.low - 0.05));   // valley owners can shop around, so a price jump sends some to rivals
        lowChurn = s.policies.low * churn;
        s.policies.low *= 1 + P.lowGrowth - churn;
      }
      var want = s.policies.wui * (d.nonrenew || 0);
      blocked = want * s.shield; dropped = want - blocked;
      var after = s.policies.wui - dropped;
      pricedOut = after * Math.min(0.3, P.priceOut * Math.max(0, applied.wui - 0.05));
      toRivals = free ? after * Math.min(0.3, P.markupChurn * Math.max(0, d.markup || 0)) : 0;
      after -= pricedOut + toRivals;
      if (d.wuiOpen) added = after * P.growthOpen; else attrition = after * P.attritionClosed;
      s.policies.wui = after + added - attrition;
    }
    // The rest of the market faces the same math, so the model assumes it copies you.
    s.fair += (dropped + attrition) * scale * P.toFair;
    // new customers come partly out of the FAIR Plan, but the plan empties slowly: its last homes are the hardest to place
    if (added > 0 && s.fair > P.fairFloor) s.fair -= Math.min(added * scale * P.fromFair, (s.fair - P.fairFloor) * P.fairDrain);
    s.bare += pricedOut * scale;
    rec.dropped = dropped; rec.blocked = blocked; rec.attrition = attrition; rec.added = added;
    rec.pricedOut = pricedOut; rec.toRivals = toRivals; rec.lowLeft = lowLeft; rec.lowChurn = lowChurn;
    s.tot.dropped += dropped + attrition; s.tot.blocked += blocked;

    // 3. Fire season.
    fire = fire || drawFire(s);
    rec.fire = fire;
    var wuiCat = s.cat.wui * (1 - s.mitigation);
    var expCat = s.policies.low * s.cat.low + s.policies.wui * wuiCat;
    var catGross = expCat * fire.m;
    var reins = d.reins || 0;
    var recovery = reins * expCat * Math.max(fire.m - 1, 0);
    var rCost = reins * EXCESS * expCat * P.reinsLoad * s.hardMarket;
    var nonCat = s.policies.low * s.nonCat.low + s.policies.wui * s.nonCat.wui;
    var premium = s.policies.low * s.premium.low + s.policies.wui * s.premium.wui;
    var discount = d.mitigation ? s.policies.wui * s.premium.wui * P.mitigationDiscount : 0;
    var expenses = premium * P.expenseRatio;
    var penalty = d.claims === 'stall' ? catGross * P.stallPenalty : 0;

    // 4. FAIR Plan. A bad year can exhaust it; member insurers are assessed by market share.
    // homes a leaving company hands over reach the plan through the year, so it carries them for the rest of it
    var fairHomes = s.fair - (exiting ? dropped * scale * P.toFair * P.exitExposure : 0);
    var fairExpected = fairHomes * wuiCat * P.fairLoss;
    var fairDeficit = Math.max(0, fairExpected * (fire.m - P.fairCapacity));
    var recoup = d.recoup == null ? P.fairRecoup : d.recoup;
    var member = !s.specialty && (start.low + start.wui) > 0.5;
    var bill = member ? fairDeficit * P.marketShare : 0;
    var assessment = bill * (1 - recoup);
    var surchargePerHome = fairDeficit * recoup / P.stateHomes;
    if (fairDeficit > 0) rec.flags.fairShort = true;

    var invest = Math.max(0, s.surplus) * P.investYield;
    var underwriting = premium - discount - nonCat - (catGross - recovery) - expenses - rCost - assessment - penalty;
    var result = underwriting + invest;
    s.surplus += result;
    if (penalty > 0) { ZONES.forEach(function (z) { s.policies[z] *= 1 - P.stallChurn; }); }

    rec.premium = premium; rec.nonCat = nonCat; rec.catGross = catGross; rec.recovery = recovery;
    rec.reinsCost = rCost; rec.expenses = expenses; rec.assessment = assessment; rec.fairBill = bill;
    rec.fairDeficit = fairDeficit; rec.discount = discount; rec.penalty = penalty;
    rec.invest = invest; rec.underwriting = underwriting; rec.result = result;
    rec.surchargePerHome = surchargePerHome;

    s.tot.extraWui += s.policies.wui * (s.premium.wui - P.premium.wui);
    s.tot.extraLow += s.policies.low * (s.premium.low - P.premium.low);
    s.tot.surcharge += surchargePerHome; s.tot.assessed += assessment; s.tot.penalty += penalty;
    s.tot.deficit += fairDeficit;
    if (free) s.tot.markup += s.policies.wui * (s.premium.wui - ind.wui.needed);

    // 5. Next year's world.
    ZONES.forEach(function (z) {
      var realized = s.cat[z] * (z === 'wui' ? 1 - s.mitigation : 1) * fire.m;
      s.histCat[z] = s.histCat[z] * 19 / 20 + realized / 20;
      s.nonCat[z] *= 1 + P.nonCatInflation;
      s.cat[z] *= 1 + P.catTrend;
    });
    if (d.mitigation) s.mitigation = Math.min(P.mitigationMax, s.mitigation + P.mitigationEffect);
    s.hardMarket = fire.m >= 4 ? s.hardMarket * 1.3 : 1 + (s.hardMarket - 1) * 0.8;
    s.shield = fire.m >= 4 ? P.shieldShare : 0;   // one-year moratorium after a declared fire emergency
    if (exiting) { s.policies.low = 0; s.policies.wui = 0; }   // the last policy has run out

    rec.surplus = s.surplus; rec.fair = s.fair; rec.bare = s.bare;
    rec.policies = { low: s.policies.low, wui: s.policies.wui };
    rec.premiumPer = { low: s.premium.low, wui: s.premium.wui };
    s.history.push(rec);
    s.t += 1; s.year += 1;
    if (s.surplus < 0) { s.insolvent = true; s.done = true; }
    else if (exiting) { s.exited = true; s.done = true; }   // out of California: the game ends here
    if (s.t >= P.years) s.done = true;
    return rec;
  }

  /* Try a year without changing the game. Returns the year's record and the state afterward. */
  function preview(s, d, fire) { var c = cloneGame(s); var rec = step(c, d, fire); return { rec: rec, after: c }; }

  /* ---------- The journey: set-up choices, then a road ---------- */

  /* setup = { rate, open, harden, reins, claims, recoup }: the choices made in steps 3 to 8 */
  function historyDecision(setup, i) {
    return {
      regime: 'classic', rate: setup.rate, wuiOpen: !!setup.open, nonrenew: 0,
      reins: setup.reins || 0, mitigation: !!setup.harden,
      claims: i === HISTORY.length - 1 ? (setup.claims || 'fast') : 'fast',
      recoup: i === HISTORY.length - 1 && setup.recoup != null ? setup.recoup : P.fairRecoup
    };
  }

  function playHistory(setup, n, seed) {
    var g = createGame(seed == null ? 1 : seed);
    for (var i = 0; i < Math.min(n, HISTORY.length); i++) step(g, historyDecision(setup, i), HISTORY[i]);
    return g;
  }

  var ROADS = ['stay', 'retreat', 'leave', 'side', 'deal', 'open'];

  function defaultPlan(road, setup) {
    var base = { reins: setup.reins || 0, harden: !!setup.harden, recoup: setup.recoup == null ? P.fairRecoup : setup.recoup };
    if (road === 'stay') { base.ask = 'small'; base.open = !!setup.open; }
    if (road === 'retreat') { base.drop = 0.2; }
    if (road === 'deal') { base.ask = 'full'; base.commit = true; }
    if (road === 'open' || road === 'side') { base.markup = 0; }
    return base;
  }

  function roadDecision(road, plan, s) {
    var d = {
      regime: 'classic', rate: 0.069, wuiOpen: true, nonrenew: 0, reins: plan.reins || 0,
      mitigation: !!plan.harden, recoup: plan.recoup == null ? P.fairRecoup : plan.recoup
    };
    if (road === 'stay') { d.wuiOpen = !!plan.open; d.rateMax = plan.ask === 'full'; }
    else if (road === 'retreat') { d.wuiOpen = false; d.nonrenew = plan.drop == null ? 0.2 : plan.drop; }
    else if (road === 'leave') { d.exit = true; d.wuiOpen = false; d.rate = 0; d.mitigation = false; d.recoup = 0; }   // no customers left to pass a FAIR Plan bill to
    else if (road === 'deal') { d.regime = 'sis'; d.wuiOpen = plan.commit !== false; d.rateMax = plan.ask === 'full'; }
    else if (road === 'open') { d.regime = 'free'; d.markup = plan.markup || 0; }
    else if (road === 'side') { d.regime = 'free'; d.specialty = true; d.markup = plan.markup || 0; }
    return d;
  }

  function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; }

  /* Play one road through n random futures, starting from the same crossroads.
     The figures are medians over the futures where the company survives; a run that goes broke stops early and would drag them back. */
  function simulateRoad(base, road, plan, n) {
    var fails = 0, all = [], alive = [];
    for (var i = 0; i < n; i++) {
      var g = cloneGame(base, 1000 + i * 7919);
      while (!g.done) step(g, roadDecision(road, plan, g));
      all.push(g);
      if (g.insolvent) fails++; else alive.push(g);
    }
    var runs = alive.length ? alive : all;
    var mid = function (f) { return median(runs.map(f)); };
    return {
      road: road, n: n, risk: fails / n, reached: alive.length,
      fair: mid(function (g) { return g.fair; }), premium: mid(function (g) { return g.premium.wui; }),
      premiumLow: mid(function (g) { return g.premium.low; }), wui: mid(function (g) { return g.policies.wui; }),
      surplus: mid(function (g) { return g.surplus; }), bare: mid(function (g) { return g.bare; }),
      surcharge: mid(function (g) { return g.tot.surcharge; })
    };
  }

  var api = {
    P: P, FIRE: FIRE, EXCESS: EXCESS, HISTORY: HISTORY, ROADS: ROADS, fireClass: fireClass,
    createGame: createGame, cloneGame: cloneGame, indications: indications, committed: committed,
    step: step, preview: preview, historyDecision: historyDecision, playHistory: playHistory,
    defaultPlan: defaultPlan, roadDecision: roadDecision, simulateRoad: simulateRoad
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.InsurerModel = api;
})(typeof window !== 'undefined' ? window : this);
