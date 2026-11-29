/* Who Pays for Fire? The step-by-step game.
   Needs model.js (the numbers) and content.js (the real rules and the works cited). */
(function () {
  'use strict';
  const M = window.InsurerModel, P = M.P;
  const CONTENT = window.WPF_CONTENT || { SOURCES: [], RULES: {}, METHOD: [] };
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const DEFAULT_NAME = 'Golden Poppy Insurance';
  const SL_MIN = 45e6;            // capital and surplus a surplus lines insurer must hold (Ins. Code 1765.1)
  const LAST = 11;                // index of the final step
  const VERSION = 3;              // shape of the saved state
  const FOLK = { valley: 'The Nguyen family', edge: 'Rosa Alvarez', hard: 'The Carter family' };

  /* ---------- numbers as words ---------- */
  const neg = x => (x < 0 ? '−' : '');
  function money(x) {             // compact, for meters and tables
    const a = Math.abs(x);
    if (a >= 995e6) return neg(x) + '$' + (a / 1e9).toFixed(1) + 'B';
    if (a >= 99.5e6) return neg(x) + '$' + Math.round(a / 1e6) + 'M';
    if (a >= 0.95e6) return neg(x) + '$' + (a / 1e6).toFixed(1) + 'M';
    if (a >= 1e3) return neg(x) + '$' + Math.round(a / 1e3) + 'K';
    return neg(x) + '$' + Math.round(a);
  }
  function words(x) {             // spelled out, for sentences
    const a = Math.abs(x), one = v => v.toFixed(1).replace(/\.0$/, '');
    if (a >= 995e6) return neg(x) + '$' + one(a / 1e9) + ' billion';
    if (a >= 99.5e6) return neg(x) + '$' + Math.round(a / 1e6) + ' million';
    if (a >= 0.95e6) return neg(x) + '$' + one(a / 1e6) + ' million';
    if (a >= 10e3) return neg(x) + '$' + (Math.round(a / 1e3) * 1e3).toLocaleString('en-US');   // a sentence does not need the last dollar
    return neg(x) + '$' + Math.round(a).toLocaleString('en-US');
  }
  const exact = x => neg(x) + '$' + (Math.abs(x) / 1e6).toFixed(1) + ' million';   // for figures a reader will add up
  /* for the books, where the lines have to add up: one decimal all the way */
  const book = x => { const a = Math.abs(x); return a >= 0.95e6 ? neg(x) + '$' + (a / 1e6).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'M' : money(x); };
  const lc = t => t.charAt(0).toLowerCase() + t.slice(1);
  const dollars = x => neg(x) + '$' + Math.round(Math.abs(x)).toLocaleString('en-US');
  const count = x => Math.round(x).toLocaleString('en-US');
  function homes(x) {
    if (x >= 995e3) return (x / 1e6).toFixed(2) + ' million';
    if (x >= 10e3) return (Math.round(x / 1e3) * 1e3).toLocaleString('en-US');
    return (Math.round(x / 100) * 100).toLocaleString('en-US');
  }
  const homesShort = x => (x >= 995e3 ? (x / 1e6).toFixed(2) + 'M' : homes(x));
  /* a count that follows the word about: two figures are enough */
  const approx = x => { if (x < 100) return count(x); const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return (Math.round(x / p) * p).toLocaleString('en-US'); };
  const pct = (x, d) => (x * 100).toFixed(d == null ? 1 : d) + '%';

  /* ---------- works cited ---------- */
  const plainText = h => h.replace(/<[^>]+>/g, '');
  const sortKey = s => (s.sort || plainText(s.mla).replace(/^[“”"'‘’]+/, '').replace(/^(A|An|The)\s+/i, '')).toLowerCase();
  const SOURCES = CONTENT.SOURCES.slice().sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'en', { numeric: true }));
  const CITE = {};
  SOURCES.forEach((s, i) => { CITE[s.key] = i + 1; });
  const c = key => (CITE[key] ? `<sup class="ref"><a href="#c${CITE[key]}" data-cite="${CITE[key]}" aria-label="Source ${CITE[key]}">${CITE[key]}</a></sup>` : '');
  const cites = html => html.replace(/\[\[([a-z0-9-]+)\]\]/g, (m, k) => c(k));
  /* a comma goes between two source numbers only when they sit side by side */
  const joinRefs = html => html.replace(/<\/sup><sup class="ref">/g, '</sup><sup class="ref more">');

  /* ---------- the twelve steps, six roads, seven endings ---------- */
  const STEPS = [
    ['license', 'License'], ['policy', 'Policy'], ['price', 'Price'], ['customers', 'Customers'],
    ['backup', 'Backup'], ['years', '2021–24'], ['fire', 'The fire'], ['bill', 'The bill'],
    ['cross', 'Crossroads'], ['road', 'Your road'], ['future', '2026–30'], ['end', 'Reckoning']
  ];
  const ROAD = {
    stay: { name: 'Stay the course', tease: 'Same rules, same company. Keep filing the old way every year.', end: 'standing' },
    retreat: { name: 'Retreat from fire country', tease: 'Stop selling at the forest’s edge and start dropping customers there.', end: 'valley' },
    leave: { name: 'Leave California', tease: 'Hand back your license and take what is left of your money elsewhere.', end: 'left' },
    side: { name: 'The side door', tease: 'Come back from another state as a surplus lines insurer. Nobody approves your prices, and no guarantee fund backs your customers.', end: 'side' },
    deal: { name: 'The reform deal', tag: ['real', 'New in 2025'], tease: 'The state lets your price count today’s fire risk and the cost of backup. In return, you promise to keep selling at the forest’s edge.', end: 'deal' },
    open: { name: 'Deregulation', tag: ['whatif', 'What if'], tease: 'Voters end price approval. You post a price and start charging it.', end: 'open' }
  };
  const END = {
    broke: { name: 'Went broke', hint: 'Skip the backup, keep selling, and wait for a bad year.' },
    left: { name: 'Left California', hint: 'Take the road out of the state.' },
    valley: { name: 'Made it to the valley', hint: 'Retreat from fire country and survive.' },
    standing: { name: 'Still standing', hint: 'Stay the course and make it to 2030.' },
    deal: { name: 'The reform deal', hint: 'Take the deal California offers.' },
    open: { name: 'The open market', hint: 'See what happens when nobody approves prices.' },
    side: { name: 'The side door', hint: 'Come back without a California license.' }
  };
  const FIRE_SHORT = { q: 'Quiet', a: 'Active', s: 'Severe', c: 'Catastrophic' };

  /* ---------- state ---------- */
  const fresh = () => ({
    v: VERSION, step: 0, name: DEFAULT_NAME, seed: 20260101,
    license: null, licenseTry: null,
    tried: {}, lastTry: null,
    rate: 6.9, filed: false,
    open: null, harden: null,
    reins: null,
    ran: 0, playing: false,
    claims: null, recoup: null,
    road: null, plan: null, planDone: false,
    fut: 0, rolling: false, auto: false, warned: false, pendingWarn: false, forcedAt: null, emerg: null,
    wheelAt: 4, wheelTo: null,
    end: null, endTab: 'verdict',
    played: null                    // the seed of the fire seasons this visitor has already watched
  });
  let S = fresh();
  let V = {};                     // derived values for the current render
  let ANIM = null;                // id of the reply that should animate in
  let T = null;                   // running timer
  let found = {};
  try { found = JSON.parse(localStorage.getItem('wpf-endings') || '{}'); } catch (e) { found = {}; }
  if (!found || typeof found !== 'object' || Array.isArray(found)) found = {};
  const saveFound = () => { try { localStorage.setItem('wpf-endings', JSON.stringify(found)); } catch (e) { /* storage is optional */ } };
  const ruleOpen = {};

  /* ---------- the game, derived from the choices ---------- */
  const setup = () => ({
    rate: S.rate / 100, open: S.open !== false, harden: !!S.harden, reins: S.reins || 0,
    claims: S.claims || 'fast', recoup: S.recoup == null ? P.fairRecoup : S.recoup
  });
  const histGame = n => M.playHistory(setup(), n, S.seed);
  const FIRE25 = M.HISTORY[4];
  const d2025 = over => Object.assign(M.historyDecision(setup(), 4), over || {});
  const afterClaims = () => M.preview(histGame(4), d2025({ recoup: 1 }), FIRE25);   // 2025 before the FAIR Plan bill
  /* the fire step: the cushion before the FAIR Plan bill, unless the claims alone sink the company, when the whole year counts */
  const fireGame = () => { const a = afterClaims().after; return a.surplus < 0 ? histGame(5) : a; };
  const roadNow = g => (S.forcedAt != null && g.t >= S.forcedAt ? 'leave' : S.road);
  function futDecision(g) {
    const d = M.roadDecision(roadNow(g), S.plan, g);
    if (S.emerg === g.t) d.emergency = P.emergencyRate;
    return d;
  }
  /* what an emergency rise would add to each price in the coming year */
  function emergencyRoom(g) {
    const rec = M.preview(g, Object.assign(M.roadDecision(roadNow(g), S.plan, g), { emergency: P.emergencyRate })).rec;
    return rec.emergencyBy || { low: 0, wui: 0 };
  }
  const onRoad = () => !!(S.road && S.plan && S.planDone);
  function finalGame() {
    const g = histGame(5);
    if (onRoad()) while (!g.done) M.step(g, futDecision(g));
    return g;
  }
  function current() {
    const i = S.step;
    if (i <= 4) return histGame(0);
    if (i === 5) return histGame(S.ran);
    if (i === 6) return S.claims ? fireGame() : histGame(4);
    if (i === 7) return S.recoup != null ? histGame(5) : afterClaims().after;
    if (i === LAST) return finalGame();
    const g = histGame(5);
    if (i === 10 && onRoad()) for (let k = 0; k < S.fut && !g.done; k++) M.step(g, futDecision(g));
    return g;
  }
  const over = g => g.done || g.exited;
  const endingKey = g => (g.insolvent ? 'broke' : (S.forcedAt != null || S.road === 'leave') ? 'left' : S.road === 'deal' && S.plan && S.plan.commit === false ? 'standing' : ROAD[S.road].end);
  const curReins = () => (S.step >= 9 && S.plan ? S.plan.reins || 0 : S.reins || 0);
  /* A hearing's answer lands with the new year. These are the steps that stand at the start of one. */
  const early = () => (S.step === 6 ? !S.claims : S.step === 8 || S.step === 9 || (S.step === 10 && !S.fut));
  const priceNow = g => g.premium.wui * (early() ? 1 + g.pending.wui : 1);
  /* what FAIR Plan bills added to one of your policies over the years: the part you passed on, spread over your customers */
  const fairCharge = g => g.history.reduce((a, r) => { const n = r.policies.low + r.policies.wui, passed = r.fairBill - r.assessment; return a + (passed > 0.5 && n > 0.5 ? passed / n : 0); }, 0);
  /* how far the last year's forest-edge price sat below that year's real cost, when it is more than a rounding gap */
  const shortAtEnd = g => { const r = g.history[g.history.length - 1], s = r ? r.needed.wui - r.premiumPer.wui : 0; return r && s > r.needed.wui * 0.02 ? s : 0; };
  const realCost = g => M.indications(g, { regime: 'classic', reins: curReins() }).wui;
  const locked = (road, g) => road === 'side' && g.surplus < SL_MIN;
  const hardOn = () => !!(S.plan ? S.plan.harden : S.harden);
  /* the first filing, in 2021: what you ask, what the formula allows, what the customer ends up paying */
  function firstFiling() {
    const g0 = histGame(0), all = M.indications(g0, { regime: 'classic', reins: curReins() }), ind = all.wui;
    const req = S.rate / 100, hearing = req > P.hearingThreshold + 1e-9, appr = Math.max(0, Math.min(req, ind.change));
    return { g0, all, ind, req, hearing, appr, price: g0.premium.wui * (1 + (hearing ? 0 : appr)) };
  }
  let simKey = null, simVal = null;
  function simAll() {
    const k = JSON.stringify([setup(), S.road, S.plan]);
    if (k !== simKey) {
      const base = histGame(5);
      simVal = M.ROADS.map(r => M.simulateRoad(base, r, r === S.road ? S.plan : M.defaultPlan(r, setup()), 1000));
      simKey = k;
    }
    return simVal;
  }

  /* ---------- small builders ---------- */
  const tagOf = t => (t ? `<span class="tag ${t[0]}">${t[1]}</span>` : '');
  const head = (title, intro, tag) => `<p class="st-no">Step ${S.step + 1} of ${STEPS.length}${tagOf(tag)}</p><h2 tabindex="-1">${title}</h2>${intro ? `<p class="intro">${intro}</p>` : ''}`;
  function nav(ready, label, hint) {
    return `<div class="nav">${S.step > 0 ? '<button type="button" class="btn ghost" data-act="back">Back</button>' : ''}` +
      `<button type="button" class="btn" data-act="next"${ready ? '' : ' disabled'}>${label}</button>` +
      `${!ready && hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
  }
  function choice(act, v, sel, title, desc, o) {
    o = o || {};
    return `<button type="button" class="choice${sel ? ' on' : ''}" data-act="${act}" data-v="${v}"${o.k ? ` data-k="${o.k}"` : ''} aria-pressed="${sel ? 'true' : 'false'}"${o.disabled ? ' disabled' : ''}>` +
      `${o.tags ? `<span class="tags">${o.tags}</span>` : ''}<b>${title}</b><span>${desc}</span></button>`;
  }
  const pick = (act, v, on, label) => `<button type="button" data-act="${act}" data-v="${v}" class="${on ? 'on' : ''}" aria-pressed="${on ? 'true' : 'false'}">${label}</button>`;
  /* A reply names itself by its heading. Its words are read aloud by the page's one standing live region (see say). */
  const paper = (id, title, stamp, tone, body) => `<div class="paper${ANIM === id ? ' pop' : ''}" id="p-${id}" role="group" aria-labelledby="p-${id}-h"><div class="paper-h" id="p-${id}-h">${title}</div><div class="stamp ${tone}">${stamp}</div>${body}</div>`;
  const note = (id, tone, body) => `<div class="note ${tone}${ANIM === id ? ' pop' : ''}" id="p-${id}">${body}</div>`;
  function rule(key) {
    const items = (CONTENT.RULES || {})[key];
    if (!items || !items.length) return '';
    return `<details class="rule" data-rule="${key}"${ruleOpen[key] ? ' open' : ''}><summary>The real rule</summary><ul>${items.map(t => `<li>${cites(t)}</li>`).join('')}</ul></details>`;
  }
  function idea(key) {
    const t = (CONTENT.IDEAS || {})[key];
    return t ? `<p class="idea${ANIM ? ' pop' : ''}"><span class="tag">Economics</span><b>${t[0]}.</b> ${cites(t[1])}</p>` : '';
  }
  const hbar = (label, val, frac, cls) => `<div class="hbar"><div class="hbar-top"><span>${label}</span><b>${val}</b></div><div class="track"><div class="fill ${cls || ''}" style="width:${Math.max(0, Math.min(100, (frac || 0) * 100)).toFixed(1)}%"></div></div></div>`;
  function ledger(r) {
    const rows = [
      ['Premiums collected (what customers paid you)', r.premium],
      ['Everyday claims (pipes, theft, kitchen fires)', -r.nonCat],
      [`Wildfire claims (${r.fire.m}× a normal year)`, -r.catGross],
      r.recovery > 0 && ['Paid by your reinsurer', r.recovery],
      r.reinsCost > 0 && ['Backup fee (reinsurance)', -r.reinsCost],
      ['Running the company', -r.expenses],
      r.discount > 0 && ['Home-hardening program', -r.discount],
      r.assessment > 0 && [r.fairBill > r.assessment + 0.5 ? 'FAIR Plan bill, your half' : 'FAIR Plan bill', -r.assessment],
      r.penalty > 0 && ['Fines and lawsuits', -r.penalty],
      ['Investment income', r.invest]
    ].filter(Boolean);
    return `<table class="ledger"><tbody>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${book(v)}</td></tr>`).join('')}` +
      `<tr class="total"><td>${r.result < 0 ? 'Loss' : 'Profit'} for ${r.year}</td><td>${book(r.result)}</td></tr></tbody></table>` +
      '<p class="hint">Each line is rounded, so the lines can miss the total by a little.</p>' +
      (r.capital > 0 ? `<p class="hint">Your investors also added ${words(r.capital)} to the cushion this year. That money is not part of the year’s profit or loss.</p>` : '');
  }
  function planSeg(k, label, opts) {
    const cur = S.plan[k];
    return `<div class="field"><span class="lab">${label}</span><div class="seg" role="group" aria-label="${esc(plainText(label))}">` +
      opts.map(([v, l, s]) => `<button type="button" data-act="plan" data-k="${k}" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}" aria-pressed="${String(cur) === String(v)}">${l}${s ? `<small>${s}</small>` : ''}</button>`).join('') + '</div></div>';
  }
  function backupPick(g, d, label) {
    const fee = r => M.preview(g, Object.assign({}, d, { reins: r })).rec.reinsCost;   // the fee in that year's books
    return planSeg('reins', label || 'Backup for the years ahead', [[0, 'None', 'no fee'], [0.5, 'Cover half', money(fee(0.5)) + ' in ' + g.year], [0.8, 'Cover 80%', money(fee(0.8)) + ' in ' + g.year]]);
  }
  const planSwitch = (k, title, sub) => `<button type="button" class="switch${S.plan[k] ? ' on' : ''}" role="switch" aria-checked="${S.plan[k] ? 'true' : 'false'}" data-act="plan" data-k="${k}" data-v="toggle"><span class="knob"></span><span><b>${title}</b>${sub ? `<br><span class="soft small">${sub}</span>` : ''}</span></button>`;
  const hardenSwitch = () => planSwitch('harden', 'Run the home-hardening program', `${pct(P.mitigationDiscount, 0)} off and free inspections for owners who clear brush and install ember-proof vents. Fire losses shrink a little more every year it runs.`);

  /* ---------- step 2: what the promise may leave out ---------- */
  const TRY = {
    wildfire: { btn: 'Leave out wildfire', stamp: ['Not allowed', 'bad'], text: 'If your policy covers fire, it must cover every fire. California’s standard fire policy sets the floor, and it has no wildfire exception.[[ins2070]][[ins2071]] Sell a home policy here and the wildfire risk is yours.' },
    fire: { btn: 'Leave out all fire', stamp: ['Allowed, with a warning', 'warn'], text: 'You may sell a policy with no fire coverage at all, but it must say so in bold capitals and the customer must sign.[[ins10103-6]] They would then need a second policy for fire, usually from the FAIR Plan. You decide to sell the full promise.' },
    quake: { btn: 'Leave out earthquakes', stamp: ['Allowed', 'good'], text: 'Home policies leave out earthquakes. You must offer earthquake coverage separately,[[ins10081]] and only about 15 in 100 home policies have it.[[eqdata]]' },
    flood: { btn: 'Leave out floods', stamp: ['Allowed', 'good'], text: 'Home policies usually leave out floods, so owners who want flood coverage buy it separately.[[cdiguide]]' }
  };

  /* ---------- the views ---------- */
  const VIEW = {
    license() {
      const t = S.licenseTry;
      let out = head('Get your license', `It is early 2021. Your investors put up ${words(P.surplus)} to start a home insurance company in California. That money is your cash cushion. It pays the claims in a bad year, and when it runs out the company is broke. Your job is to keep every promise you sell and still be in business in 2030. First you need permission to sell.`);
      out += `<div class="field"><label for="coName">Name your company</label><input type="text" id="coName" maxlength="28" value="${esc(S.name)}" data-in="name" autocomplete="off" spellcheck="false"></div>`;
      out += '<div class="choices cols">' +
        choice('license', 'admitted', t === 'admitted', 'Get licensed', 'Ask the Insurance Commissioner, who runs the state’s insurance department, for a license. Its legal name is a certificate of authority.') +
        choice('license', 'surplus', t === 'surplus', 'Skip the license', 'Set up in another state and sell here through special brokers, as a surplus lines insurer. Nobody approves your prices.') + '</div>';
      if (t === 'admitted') {
        out += paper('lic', 'Certificate of authority', 'Licensed', 'good',
          `<p><span id="coShown">${esc(S.name)}</span> is now a licensed California insurer.${c('ins700')} The license comes with three strings.</p>` +
          `<ul class="ticks"><li>The state must approve every price before you use it.${c('ins1861-01')}</li>` +
          `<li>You must join the FAIR Plan and share its losses.${c('ins10094')} It is the insurer of last resort, which sells basic fire insurance to owners who cannot find a regular policy.${c('fairstats')}</li>` +
          `<li>You must join the guarantee fund that pays your customers if you fail.${c('ins1063')}</li></ul>`);
      }
      if (t === 'surplus') {
        out += paper('lic', 'Surplus lines', 'Not yet', 'warn',
          `<p>A surplus lines insurer is licensed in another state, and California does not approve its prices. But a broker may bring it a home only after licensed insurers turn that home down, usually three of them.${c('ins1763')} In 2021 that is only about 25,000 home policies in the whole state.${c('sla2023')} This door opens again later.</p>`);
      }
      out += rule('license');
      out += nav(S.license === 'admitted', 'Next: write your policy', 'Get licensed to continue.');
      return out;
    },

    policy() {
      let out = head('Write your policy', 'A policy is a promise in writing. Yours covers the house, the belongings inside, a place to stay while rebuilding, and injuries on the property. To cut your risk, try leaving something out.');
      out += '<div class="seg" role="group" aria-label="Try leaving something out">' + Object.keys(TRY).map(k =>
        `<button type="button" data-act="tryout" data-v="${k}" class="${S.lastTry === k ? 'on' : ''}" aria-pressed="${S.lastTry === k}">${TRY[k].btn}${S.tried[k] ? '<small>tried</small>' : ''}</button>`).join('') + '</div>';
      if (S.lastTry) {
        const t = TRY[S.lastTry];
        out += paper('try-' + S.lastTry, 'Legal check', t.stamp[0], t.stamp[1], `<p>${cites(t.text)}</p>`);
      }
      out += rule('policy');
      out += nav(!!S.tried.wildfire, 'Next: set your price', 'Try leaving out wildfire first.');
      return out;
    },

    price() {
      const f = firstFiling(), ind = f.ind, g0 = f.g0;
      const needV = Math.round((ind.needed / g0.premium.wui - 1) * 1000) / 10;
      let out = head('Ask the state for your price', `Your first price list copies your rivals and charges ${dollars(g0.premium.wui)} a year for a home at the forest’s edge, where houses sit next to wild land. Your own math puts that home’s real cost at ${dollars(ind.needed)} a year. That covers its likely claims, its share of running the company${curReins() > 0 ? ', your backup' : ''} and a small profit. In California you must ask the state before you raise a price.${c('ins1861-01')} Voters made that rule in 1988 so that insurers have to justify what they charge.${c('ins1861-05')}`);
      out += `<div class="field"><label for="rate">Ask to raise the forest-edge price by <output id="rateOut">${S.rate.toFixed(1)}%</output></label>` +
        `<input type="range" id="rate" min="0" max="30" step="0.1" value="${S.rate}" aria-valuetext="${S.rate.toFixed(1)}%" data-in="rate">` +
        '<div class="scale" aria-hidden="true"><span>7% line</span></div>' +
        '<div class="seg" role="group" aria-label="Quick picks for your request">' + [[0, 'No increase'], [6.9, '6.9%'], [needV, 'What I need: ' + needV.toFixed(1) + '%']].map(([v, l]) =>
          `<button type="button" data-act="preset" data-v="${v}" class="${Math.abs(S.rate - v) < 0.05 ? 'on' : ''}" aria-pressed="${Math.abs(S.rate - v) < 0.05}">${l}</button>`).join('') + '</div>' +
        `<p class="hint" id="rateHint">${rateHint()}</p></div>`;
      out += `<button type="button" class="btn go" data-act="file"${S.filed ? ' disabled' : ''}>${S.filed ? 'Filed' : 'File the request'}</button>`;
      if (S.filed) {
        const req = f.req, appr = f.appr, cut = appr < req - 0.0005;
        const stamp = req === 0 ? ['No change', ''] : f.hearing ? ['Hearing set', 'warn'] : cut ? ['Cut to ' + pct(appr), 'warn'] : ['Approved ' + pct(appr), 'good'];
        const max = Math.max(ind.needed, ind.indicated, f.price) * 1.04, short = dollars(ind.needed - f.price);
        out += paper('price', 'Price request, 2021', stamp[0], stamp[1],
          `<p>${req > 0 ? `You asked for ${pct(req)}. ` : ''}The state’s formula looks backward. It averages at least 20 years of past wildfire claims, and most of those years were calmer than today.${c('ccr2644-5')} The most it allows is ${dollars(ind.indicated)}, an increase of ${pct(Math.max(0, ind.change))}.</p>` +
          '<div class="hbars">' + hbar('The home’s real cost', dollars(ind.needed), ind.needed / max, 'f-fire') +
          hbar('The most the formula allows', dollars(ind.indicated), ind.indicated / max, 'f-soft') +
          hbar(f.hearing ? 'What the customer pays while you wait' : 'What the customer will pay', dollars(f.price), f.price / max, 'f-water') + '</div>' +
          (f.hearing ? `<p>A hearing is set, so every answer will arrive a year late.${c('ins1861-05')} Real insurers often ask for exactly 6.9% to stay under the line.${c('sixnine')}</p>`
            : req > 0 ? `<p>${cut ? `The formula trims your request to ${pct(appr)}. ` : ''}The new price is still ${short} short of the home’s real cost.</p>`
              : `<p>You asked for nothing, so the price stays ${short} short of the home’s real cost.</p>`) +
          `<p class="soft">${req > 0 ? `You will file again every year, and your team will ask for ${pct(req)} each time.` : 'With no request, your price stays where it is every year.'}</p>`);
        out += idea('price');
      }
      out += rule('price');
      out += nav(S.filed, 'Next: choose your customers', 'File your request to continue.');
      return out;
    },

    customers() {
      const f = firstFiling(), need = f.ind.needed, gap = need - f.price;
      const added = P.policies.wui * P.growthOpen, toFair = P.policies.wui * P.attritionClosed / P.marketShare * P.toFair;
      const bars = (cost, pays) => { const max = Math.max(cost, pays) * 1.04; return '<div class="hbars">' + hbar('Real cost each year', dollars(cost), cost / max, 'f-fire') + hbar('Pays you each year', dollars(pays), pays / max, 'f-water') + '</div>'; };
      const verdict = v => (v == null ? '' : `<span class="verdict ${v ? 'good' : 'bad'}">${v ? 'Accepted' : 'Declined'}</span>`);
      let out = head('Choose your customers', `${count(P.policies.low)} homes in the valley, where wildfire is rare, and ${count(P.policies.wui)} at the forest’s edge sign up on day one, and more applications keep coming. California does not make you insure every home, so weigh each one’s real cost against what it pays.`);
      out += `<div class="app yes"><div class="app-h"><b>${FOLK.valley}</b><span>Valley home</span>${verdict(true)}</div>${bars(f.all.low.needed, f.g0.premium.low)}<p class="soft">An easy yes. Valley homes pay more than their real cost, and that margin carries the company.</p></div>`;
      out += `<div class="app${S.open === true ? ' yes' : S.open === false ? ' no' : ''}"><div class="app-h"><b>${FOLK.edge}</b><span>Cabin at the forest’s edge</span>${verdict(S.open)}</div>${bars(need, f.price)}` +
        `<div class="seg" role="group" aria-label="Your answer to ${FOLK.edge}">${pick('open', '1', S.open === true, 'Accept')}${pick('open', '0', S.open === false, 'Decline')}</div></div>`;
      if (S.open === true) out += note('open1', 'cool', `<p><b>That is now your rule.</b> You take every forest-edge home that applies. About ${count(added)} more join each year, and each one pays ${dollars(gap)} a year less than its real cost.</p>`);
      if (S.open === false) out += note('open0', 'alarm', `<p><b>That is now your rule.</b> No new customers at the forest’s edge. If every insurer does the same, about ${homes(toFair)} more homes a year land in the FAIR Plan.${c('fairstats')} Rosa is one of them.</p>`);
      if (S.open != null) {
        out += idea(S.open ? 'open1' : 'open0');
        out += `<div class="app${S.harden === true ? ' yes' : ''}"><div class="app-h"><b>${FOLK.hard}</b><span>Already your customers at the forest’s edge</span></div>` +
          '<p>They cleared the brush around the house and installed ember-proof vents. Work like this is called home hardening. They ask what that is worth.</p>' +
          `<div class="seg" role="group" aria-label="Your answer to ${FOLK.hard}">${pick('harden', '1', S.harden === true, 'Reward it')}${pick('harden', '0', S.harden === false, 'Not yet')}</div></div>`;
        if (S.harden === true) out += note('hard1', 'ok', `<p><b>That is now your rule.</b> Your home-hardening program gives ${pct(P.mitigationDiscount, 0)} off to every owner who does this work and sends inspectors to help. It costs you about ${words(P.policies.wui * f.price * P.mitigationDiscount)} a year, and fire losses shrink a little more every year it runs.</p>`);
        if (S.harden === false) out += note('hard0', '', '<p><b>That is now your rule.</b> Same price for every home. Nothing nudges owners to make their homes safer.</p>');
      }
      out += rule('customers');
      out += nav(S.open != null && S.harden != null, 'Next: buy backup', `Answer ${S.open == null ? FOLK.edge : lc(FOLK.hard)} to continue.`);
      return out;
    },

    backup() {
      const g0 = histGame(0);
      const fee = r => M.preview(g0, Object.assign(M.historyDecision(setup(), 0), { reins: r })).rec.reinsCost;   // the fee in the 2021 books
      const perHome = r => M.indications(g0, { regime: 'classic', reins: r }).wui.needed - M.indications(g0, { regime: 'classic', reins: 0 }).wui.needed;
      let out = head('Buy backup', 'Insurers buy insurance too. It is called reinsurance. You pay a fee every year, and in a bad fire year the reinsurer pays part of your claims.');
      out += '<div class="choices three">' +
        choice('reins', '0', S.reins === 0, 'No backup', 'Keep the money. Carry every fire yourself.') +
        choice('reins', '0.5', S.reins === 0.5, 'Cover half', `Your reinsurer pays half of the wildfire claims above a normal year’s total. The fee starts at ${words(fee(0.5))} a year.`) +
        choice('reins', '0.8', S.reins === 0.8, 'Cover 80%', `Your reinsurer pays 80% of the wildfire claims above a normal year’s total. The fee starts at ${words(fee(0.8))} a year.`) + '</div>';
      if (S.reins != null) {
        const t = M.preview(g0, Object.assign(M.historyDecision(setup(), 0), { reins: S.reins }), { m: 12, label: 'Catastrophic fire year' });
        const claims = t.rec.catGross, mine = claims - t.rec.recovery, max = Math.max(claims, P.surplus), dead = t.after.surplus < 0;
        out += paper('reins', 'Stress test: the worst kind of fire year', dead ? 'Wiped out' : 'Survives', dead ? 'bad' : 'good',
          '<p>In this game a catastrophic year comes about once in 50 years. Here is what one would do to you in 2021.</p>' +
          '<div class="hbars">' + hbar('Wildfire claims', words(claims), claims / max, 'f-fire') +
          hbar('Your reinsurer pays', words(t.rec.recovery), t.rec.recovery / max, 'f-water') +
          hbar('You pay', words(mine), mine / max, 'f-bad') +
          hbar('Your cushion today', words(P.surplus), P.surplus / max, 'f-soft') + '</div>' +
          `<p>Add the rest of the year’s income and costs, and you would end the year ${dead ? `${words(-t.after.surplus)} in the hole. The company would be gone.` : `with ${words(t.after.surplus)} left.`}</p>` +
          (S.reins > 0 ? `<p class="soft">There is a catch. The fee adds about ${dollars(perHome(S.reins))} a year to the real cost of each forest-edge home, and in 2021 California will not let you count it in your prices.${c('cdireins')}</p>` : ''));
        out += idea('backup');
      }
      out += rule('backup');
      out += nav(S.reins != null, 'Next: open for business', 'Pick one to continue.');
      return out;
    },

    years() {
      const g = V.g, n = S.ran;
      const NEWS = { 1: 'New state rule requires discounts for hardened homes' + c('safer2022'), 2: 'State Farm stops taking new home customers' + c('sfstop') };
      const ACRES = ['2.6 million', '331,000', '333,000', '1.1 million'];   // acres burned in California, from CAL FIRE's page for each year
      let out = head('Open for business', `${esc(S.name)} is selling policies. The fire seasons from 2021 to 2024 follow what really happened in California.`, ['real', 'Real fire seasons']);
      out += '<div class="yrs">' + [0, 1, 2, 3].map(i => {
        const r = g.history[i], prev = g.history[i - 1];
        if (!r) return `<div class="yr wait"><b>${P.startYear + i}</b><span>Not played yet</span></div>`;
        /* the state allowed less than the request: this year's own, or last year's when the answer waited on a hearing */
        const trimmed = r.hearing ? !!(prev && prev.requested > prev.approved.wui + 0.0005) : r.requested > r.approved.wui + 0.0005;
        const priceTxt = r.applied.wui > 0.0005 ? `Price +${pct(r.applied.wui)}${trimmed ? ', all the formula allows' : ''}` : r.hearing ? 'Price waits on a hearing' : 'Price frozen';
        return `<div class="yr ${M.fireClass(r.fire.m)}${ANIM === 'yr' && i === n - 1 ? ' pop' : ''}"><b>${r.year}</b><span>${r.fire.label}</span>` +
          `${r.fire.note ? `<span class="soft">${r.fire.note}</span>` : ''}<span class="soft">${ACRES[i]} acres burned${c('cf' + r.year)}</span>${NEWS[i] ? `<span class="soft">${NEWS[i]}</span>` : ''}` +
          `<span class="soft">${priceTxt}</span>` +
          `<span class="res ${r.result < 0 ? 'neg' : 'pos'}">${r.result < 0 ? 'Lost ' : 'Made '}${money(Math.abs(r.result))}</span></div>`;
      }).join('') + '</div>';
      if (n < 4) out += `<button type="button" class="btn go" data-act="play"${S.playing ? ' aria-disabled="true"' : ''}>${S.playing ? 'Playing…' : 'Play 2021 to 2024'}</button>`;
      else {
        const total = g.surplus - P.surplus, need = realCost(g), gap = need.needed - priceNow(g);
        const first = g.history[0], gap0 = first.needed.wui - first.premiumPer.wui;   // the same sum for 2021: that year's real cost less that year's price
        out += note('sum', total < 0 ? 'alarm' : 'ok', `<p><b>Four years in, you are ${total < 0 ? 'down' : 'up'} ${words(Math.abs(total))}.</b> Quiet years make money, and that is the trap. ${g.premium.wui > P.premium.wui + 1 ? 'The state has let your price rise, but each' : 'Your price has not moved, and each'} forest-edge policy now sits ${dollars(gap)} below its real cost. In 2021 the gap was ${dollars(gap0)}${S.reins > 0 ? ', counting your backup fee' : ''}.</p>`);
      }
      out += rule('years');
      out += nav(n >= 4, 'Next: January 2025', 'Play the four years to continue.');
      return out;
    },

    fire() {
      const base = M.preview(histGame(4), d2025({ recoup: 1, claims: 'fast' }), FIRE25).rec;
      let out = head('January 2025: pay your claims', `On January 7, 2025, the Palisades and Eaton fires break out in Los Angeles County. They kill at least 31 people and destroy more than 16,000 buildings.${c('palisades')}${c('eaton')} Claims of ${exact(base.catGross)} pour in to ${esc(S.name)}, ${FIRE25.m} times a normal year’s total.${base.recovery > 0 ? ` Your reinsurer covers ${exact(base.recovery)} of it.` : ' You have no backup.'}`, ['real', 'Real event']);
      out += '<div class="choices cols">' +
        choice('claims', 'fast', S.claims === 'fast', 'Pay fast', 'Take customers at their word. Answer within 15 days and pay within 30 days of saying yes.') +
        choice('claims', 'stall', S.claims === 'stall', 'Check every claim first', 'Send your staff to question each claim before any money goes out, and hold on to the cash.') + '</div>';
      let dead = false;
      if (S.claims) {
        const pv = afterClaims(), r = pv.rec;
        dead = pv.after.surplus < 0;
        const gone = dead ? V.g : null, billed = gone ? gone.history[4].assessment : 0;   // the whole of 2025, with the FAIR Plan bill that follows
        if (S.claims === 'fast') {
          out += paper('claims', 'Claims, January 2025', 'Paid', 'good', `<p>You pay ${exact(r.catGross - r.recovery)} from your own pocket${r.recovery > 0 ? `, and your reinsurer pays ${exact(r.recovery)}` : ''}. Families can start to rebuild.</p>`);
        } else {
          out += paper('claims', 'State review of your claims', 'Violations', 'bad', `<p>Your slow checks break the state’s deadlines for answering and paying claims.${c('ccr2695-5')}${c('ccr2695-7')} The state can fine you for every violation.${c('ins790-035')} You pay the claims anyway, plus about ${words(r.penalty)} in fines and lawsuits, and ${pct(P.stallChurn, 0)} of your customers walk away.</p>`);
        }
        out += dead
          ? note('dead', 'alarm', `<p><b>The cushion is gone.</b> ${billed > 0.5 ? `With ${words(billed)} of the FAIR Plan’s bill on top, ` : ''}${esc(S.name)} is ${words(-gone.surplus)} short, and the state takes the company over.</p>`)
          : note('alive', pv.after.surplus < P.warnLevel ? 'alarm' : 'ok', `<p>Cushion after the fire: <b>${words(pv.after.surplus)}</b>.${pv.after.surplus < P.warnLevel ? ' One more bad year could finish you.' : ''}</p>`);
      }
      out += rule('fire');
      out += nav(!!S.claims, dead ? 'Next: the reckoning' : 'Next: the bill', 'Pick one to continue.');
      return out;
    },

    bill() {
      const pv = afterClaims(), deficit = pv.rec.fairDeficit, share = pv.rec.fairBill;
      const perPolicy = share * 0.5 / Math.max(1, pv.after.policies.low + pv.after.policies.wui);
      let out = head('The bill for everyone else’s fire', `After the fires the FAIR Plan, the insurer of last resort, needs more money to pay its claims, so it bills its member insurers, each according to its share of the market. In real life the bill was $1 billion.${c('assess')} In this game every insurer copies your choices, so the bill is ${words(deficit)}. Your share is ${words(share)}.`, ['real', 'Real event']);
      out += '<div class="choices cols">' +
        choice('recoup', '0', S.recoup === 0, 'Absorb all of it', 'Pay the whole bill out of your cushion.') +
        choice('recoup', '0.5', S.recoup === 0.5, 'Pass half to your customers', `Ask the state to let you add a temporary charge of about ${dollars(perPolicy)} to every policy.`) + '</div>';
      let dead = false;
      if (S.recoup != null) {
        const g = histGame(5), r = g.history[4];
        dead = g.insolvent;
        out += paper('bill', '2025 in the books', dead ? 'Broke' : r.result < 0 ? 'Loss' : 'Profit', dead || r.result < 0 ? 'bad' : 'good',
          ledger(r) + `<p>${dead ? `<b>The cushion is gone.</b> ${esc(S.name)} is ${words(-g.surplus)} short, and the state takes the company over.` : `Your cushion ends 2025 at <b>${words(g.surplus)}</b>.`}` +
          `${S.recoup > 0 && !dead ? ` Each of your customers pays about ${dollars(perPolicy)} toward the FAIR Plan’s losses.` : ''}</p>` +
          (dead ? '' : '<p class="soft">You will handle any later FAIR Plan bill the same way.</p>'));
        if (!dead) out += idea('bill');
      }
      out += rule('bill');
      out += nav(S.recoup != null, dead ? 'Next: the reckoning' : 'Next: the crossroads', 'Pick one to continue.');
      return out;
    },

    cross() {
      const g = V.g, need = realCost(g), gap = need.needed - need.current;
      const card = k => {
        const r = ROAD[k], lock = locked(k, g);
        const tags = tagOf(r.tag) + (found[r.end] ? '<span class="tag">Ending found</span>' : '') + (lock ? '<span class="tag">Locked</span>' : '');
        const tease = lock ? `A surplus lines insurer needs a cushion of at least ${words(SL_MIN)}. Yours is ${words(g.surplus)}.` : r.tease;
        return choice('road', k, S.road === k, r.name, tease, { tags, disabled: lock });
      };
      let out = head('The crossroads', `It is early 2026. ${g.pending.wui > 0.0005 ? `Last year’s hearing has ended, and your forest-edge price is now ${dollars(need.current)}. ` : ''}Your cushion is ${words(g.surplus)}, and every forest-edge policy still pays about ${dollars(gap)} a year less than its real cost. Pick a road.`);
      out += `<p class="grp">Roads open to you today</p><div class="choices cols">${['stay', 'retreat', 'leave', 'side', 'deal'].map(card).join('')}</div>`;
      out += `<p class="grp">What if the voters changed the law?</p><div class="choices cols">${card('open')}</div>`;
      out += idea('cross');
      out += rule('cross');
      out += nav(!!S.road, S.road ? 'Next: ' + lc(ROAD[S.road].name) : 'Next', 'Pick a road to continue.');
      return out;
    },

    road() {
      const g = V.g, k = S.road, d = M.roadDecision(k, S.plan, g), pv = M.preview(g, d), r = pv.rec;
      const ind = M.indications(g, d), cur = ind.wui.current, max = Math.max(ind.wui.needed, ind.wui.indicated, cur) * 1.04;
      const classic = M.indications(g, Object.assign({}, d, { regime: 'classic' })).wui;
      const priceBars = (formulaLabel) => '<div class="hbars">' + hbar('The home’s real cost', dollars(ind.wui.needed), ind.wui.needed / max, 'f-fire') +
        hbar(formulaLabel, dollars(ind.wui.indicated), ind.wui.indicated / max, 'f-soft') +
        hbar('What the customer pays today', dollars(cur), cur / max, 'f-water') + '</div>';
      const room = Math.max(0, ind.low.change, ind.wui.change), fullAsk = Math.min(0.4, room);
      const capped = room > 0.4005;   // one filing asks for 40% at most, even when the formula allows more
      const askPick = () => planSeg('ask', 'How much do you ask for each year?', [['small', '6.9% a year', 'no hearing, answer the same year'],
        ['full', capped ? 'The most one filing can ask: 40%' : 'Everything the formula allows', capped ? 'the formula allows more, and the answer comes a year late' : fullAsk > P.hearingThreshold ? 'more than 7%, so the answer comes a year late' : 'under 7% this year, so no hearing']]);
      const filing = title => {
        const a = r.approved.wui;
        if (r.hearing) return paper('plan', title, 'Hearing set', 'warn', `<p>You asked for ${pct(r.requested)}. That is more than 7%, so a consumer group can demand a public hearing, and the answer comes next year.${c('ins1861-05')} Until then the forest-edge price stays at ${dollars(cur)}.</p><p class="soft">You will file the same way every year.</p>`);
        if (a > 0.0005) return paper('plan', title, 'Approved ' + pct(a), 'good', `<p>Your forest-edge price goes from ${dollars(cur)} to ${dollars(cur * (1 + a))} this year.</p><p class="soft">You will file the same way every year.</p>`);
        return paper('plan', title, 'Denied', 'bad', '<p>The formula says your current price is already enough.</p><p class="soft">You will file the same way every year.</p>');
      };
      let out = '', go = '';
      if (k === 'stay') {
        out += head('Stay the course', 'You change nothing. Every year you file for a higher price, and the old formula answers.');
        out += priceBars('The most the old formula allows');
        out += askPick();
        out += planSeg('open', 'New customers at the forest’s edge', [[true, 'Sell to them'], [false, 'Turn them away']]);
        out += backupPick(g, d) + hardenSwitch();
        go = 'File the request';
        if (S.planDone) out += filing('Price request, 2026');
      } else if (k === 'retreat') {
        const want = g.policies.wui * (S.plan.drop || 0);
        out += head('Retreat from fire country', 'You stop selling at the forest’s edge and send nonrenewal notices. Each one tells a customer you will not renew when the policy runs out. After a fire emergency the state freezes those notices for a year in the ZIP codes around the fire.');
        out += `<div class="field"><label for="drop">Each year, drop <output id="dropOut">${pct(S.plan.drop, 0)}</output> of your forest-edge customers</label><input type="range" id="drop" min="5" max="30" step="1" value="${Math.round(S.plan.drop * 100)}" aria-valuetext="${Math.round(S.plan.drop * 100)}%" data-in="drop"></div>`;
        out += `<div class="hbars" id="live">${retreatBars(g, want)}</div>`;
        out += backupPick(g, d) + hardenSwitch();
        go = 'Send the notices';
        if (S.planDone) out += paper('plan', 'Nonrenewal notices, 2026', pct(g.shield, 0) + ' blocked', 'warn',
          `<p>You must give each customer at least 75 days’ notice.${c('ins678')} This year the freeze blocks ${count(r.blocked)} of your ${count(want)} notices.${c('ins675-1')} The state calls the freeze a moratorium.</p>` +
          `<p class="soft">Most of the ${count(r.dropped)} homes you drop will end up in the FAIR Plan.</p>`);
      } else if (k === 'leave') {
        out += head('Leave California', 'You decide the math will never work here. Leaving takes paperwork and about a year.');
        out += note('leave-n', 'cool', `<p>You insure ${count(g.policies.low + g.policies.wui)} homes. Every one of them will have to find a new insurer.</p>`);
        go = 'File to withdraw';
        if (S.planDone) out += paper('plan', 'Application to withdraw', 'Filed', '',
          `<p>You hand your license back to the state, which lets you go only when every promise to a Californian is settled.${c('ins1070')}${c('ins1071-5')}</p>` +
          `<ul class="ticks"><li>Every customer gets a nonrenewal notice at least 75 days ahead.${c('ins678')} It says you will not renew the policy when it runs out.</li>` +
          `<li>Each policy runs until its renewal date, so the exit takes about a year.${c('qbe')} In this game you keep half of this year’s premiums and half of its fire risk.</li>` +
          '<li>You pay every claim on those policies, and your full share of any FAIR Plan bill this year. You have no customers left to pass it to.</li></ul>');
      } else if (k === 'side') {
        out += head('The side door', `You hand back the California license and open ${esc(S.name)} Specialty in another state. It sells here as a surplus lines insurer, which must hold a cushion of at least ${words(SL_MIN)}.${c('ins1765-1')}`);
        out += planSeg('markup', 'Your forest-edge price', [[0, 'At cost', dollars(ind.wui.needed)], [0.15, 'Cost + 15%', dollars(ind.wui.needed * 1.15)], [0.3, 'Cost + 30%', dollars(ind.wui.needed * 1.3)]]);
        out += `<div class="hbars" id="live">${freeBars(g, d, pv)}</div>`;
        out += backupPick(g, d, 'Backup for the years ahead. Its fee now counts in your price.') + hardenSwitch();
        go = 'Open for business';
        if (S.planDone) out += paper('plan', 'Surplus lines price list, 2026', 'No approval needed', '',
          '<ul class="ticks">' + `<li>Your ${count(r.lowLeft)} valley customers cannot follow you. A broker may bring you a home only after licensed insurers turn it down,${c('ins1763')} and licensed insurers still want valley homes.</li>` +
          `<li>You no longer share the FAIR Plan’s bills. Those go to its members, the licensed insurers.${c('assess')}</li>` +
          `<li>If you fail, no California guarantee fund pays your customers. They sign a notice that says so.${c('ins1764-1')}</li>` +
          `<li>They also pay a 3% state tax and a small fee on top of your price.${c('sltax')}</li></ul>`);
      } else if (k === 'deal') {
        const on = M.committed(d);
        out += head('The reform deal', `New rules, in force by January 2025, let insurers price with wildfire computer models and count the cost of reinsurance.${c('ccr2644-4-8')}${c('ccr2644-25-1')} The condition is a promise to insure more homes in fire-prone areas.`, ['real', 'Real rules since 2025']);
        out += planSwitch('commit', 'I promise to keep selling at the forest’s edge', 'The real rule sets a two-year target for the homes you insure in fire-prone areas. The numbers are under The real rule.');
        out += `<ul class="chips" aria-label="${on ? 'Now counted in your price' : 'Still not counted in your price'}"><li class="${on ? '' : 'off'}">Wildfire computer models</li><li class="${on ? '' : 'off'}">The cost of backup</li></ul>`;
        out += on
          ? note('deal-on', 'ok', classic.indicated >= ind.wui.indicated - 1
            ? `<p><b>Unlocked, but it changes little today.</b> The new formula allows ${dollars(ind.wui.indicated)}, your real cost. The old rules already reach it, because the 2025 fire lifted their 20-year average.</p>`
            : `<p><b>Unlocked.</b> The formula now counts what the old one could not see, so it allows ${dollars(ind.wui.indicated)}. The old rules stopped at ${dollars(classic.indicated)}.</p>`)
          : note('deal-off', 'alarm', `<p><b>Locked.</b> Without the promise the old formula still applies, and it stops at ${dollars(classic.indicated)}.</p>`);
        out += priceBars(on ? 'The most the new formula allows' : 'The most the old formula allows');
        out += askPick();
        out += backupPick(g, d, on ? 'Backup for the years ahead. Its fee now counts in your price.' : 'Backup for the years ahead') + hardenSwitch();
        go = 'File under the new rules';
        if (S.planDone) out += filing('Price request, 2026, new rules');
      } else {
        out += head('Deregulation', `In 1988 California voters passed Proposition 103, which makes insurers get every price approved first.${c('ins1861-01')} Only voters can undo it,${c('prop103text')} and a measure to repeal it was filed for the 2026 ballot and then withdrawn.${c('cwd2025')} Suppose it had passed. You post a price and start charging it, with no approval first.`, ['whatif', 'What if']);
        out += `<div class="field"><label for="markup">Charge <output id="markupOut">${pct(S.plan.markup, 0)}</output> above your real cost at the forest’s edge</label><input type="range" id="markup" min="0" max="40" step="1" value="${Math.round(S.plan.markup * 100)}" aria-valuetext="${Math.round(S.plan.markup * 100)}%" data-in="markup"></div>`;
        out += `<div class="hbars" id="live">${freeBars(g, d, pv)}</div>`;
        out += backupPick(g, d, 'Backup for the years ahead. Its fee now counts in your price.') + hardenSwitch();
        go = 'Post your prices';
        if (S.planDone) out += paper('plan', 'Price list, 2026', 'Not reviewed', '',
          `<p>Your forest-edge price jumps from ${dollars(cur)} to ${dollars(r.premiumPer.wui)} overnight. Nobody checks it first.</p>` +
          `<p class="soft">About ${approx(r.pricedOut)} of your customers give up their insurance${r.toRivals > 1 ? `, and ${approx(r.toRivals)} leave for cheaper rivals` : ''}.</p>`);
      }
      const noDeal = k === 'deal' && !M.committed(d);
      out += `<button type="button" class="btn go" data-act="lock"${S.planDone || noDeal ? ' disabled' : ''}>${S.planDone ? 'Done' : go}</button>`;
      if (noDeal) out += '<p class="hint">No promise, no deal. Switch the promise back on to file, or go back and pick another road.</p>';
      out += rule('road-' + k);
      out += nav(S.planDone, 'Next: the years ahead', k === 'leave' ? 'File to withdraw, then continue.' : go + ' to continue.');
      return out;
    },

    future() {
      const g = V.g, n = S.fut, done = over(g), last = n > 0 ? g.history[g.history.length - 1] : null;
      const leaving = roadNow(g) === 'leave';
      const name = leaving && S.road !== 'leave' ? 'Leaving California' : ROAD[S.road].name;
      let out = head(S.road === 'leave' ? `${name}: your last year` : `${name}: 2026 to 2030`, `From here the game leaves real history. Nobody knows the next fire seasons, so each year the wheel decides.${S.played === S.seed ? ' To keep the comparison fair, the wheel repeats the seasons of your earlier game.' : ''}`, ['', 'The wheel decides']);
      out += '<div class="yrs five">' + [0, 1, 2, 3, 4].map(i => {
        const r = g.history[5 + i];
        if (!r) return `<div class="yr wait"><b>${P.startYear + 5 + i}</b></div>`;
        const cls = M.fireClass(r.fire.m);
        return `<div class="yr ${cls}${ANIM === 'yr' && i === n - 1 ? ' pop' : ''}"><b>${r.year}</b><span>${FIRE_SHORT[cls].replace('Catastrophic', 'Catas&shy;trophic')}</span><span class="res ${r.result < 0 ? 'neg' : 'pos'}">${r.result < 0 ? '−' : '+'}${money(Math.abs(r.result))}</span></div>`;
      }).join('') + '</div>';
      out += wheel();
      let year = '';   // what the last year did: its headline, its notes and its books
      if (last) {
        const ns = yearNotes(last, g);
        year = `<p class="headline">${last.year}: ${last.fire.label.toLowerCase()}. You ${last.result < 0 ? 'lost' : 'made'} ${words(Math.abs(last.result))}.</p>` +
          (ns.length ? `<ul class="notes">${ns.map(t => `<li>${t}</li>`).join('')}</ul>` : '') +
          `<details class="books"><summary>Open the ${last.year} books</summary>${ledger(last)}</details>`;
      }
      const warnNow = S.pendingWarn && !done;
      if (warnNow) {
        out += year;   // first what the year did, then the question it raises
        const regulated = !leaving && (S.road === 'stay' || S.road === 'retreat' || S.road === 'deal');
        const em = regulated ? emergencyRoom(g) : { low: 0, wui: 0 }, canAsk = Math.max(em.low, em.wui) >= 0.01;   // the state stops an emergency rise at your real cost
        out += `<div class="event${ANIM === 'yr' ? ' pop' : ''}" id="p-warn" role="group" aria-labelledby="warnH"><h3 id="warnH">Cushion warning</h3><p>Your cushion is down to ${words(g.surplus)}. One more bad year could finish the company. State examiners are watching, and the firms that grade insurers’ finances could lower your grade, as AM Best did to State Farm General in March 2024.${c('ambest')}</p>` +
          '<div class="choices cols">' +
          (canAsk ? choice('warn', 'emerg', false, 'Ask for an emergency price increase', `Tell the state you are in distress and ask for ${pct(P.emergencyRate, 0)} right away, the emergency increase the state allowed State Farm General in 2025. The state stops at your real cost, so expect about ${pct(em.wui, 0)} at the forest’s edge and ${em.low >= 0.005 ? pct(em.low, 0) : 'nothing'} in the valley. As a condition, your investors must add ${words(P.emergencyCapital)} to the cushion.`) : '') +
          choice('warn', 'leave', false, 'Leave California now', `${g.specialty ? 'Stop selling here' : 'File to withdraw'}. Your policies end one by one through ${g.year}, so half of that year’s fire risk is still yours.`) +
          choice('warn', 'stay', false, 'Gamble on another year', 'Change nothing and hope the wheel is kind.') + '</div>' +
          (regulated && !canAsk ? '<p class="hint">An emergency price increase is not on offer. Your prices already cover your real cost.</p>' : '') + '</div>';
      } else if (!done) {
        const busy = S.rolling || S.auto, off = busy ? ' aria-disabled="true"' : '';   // still focusable, so the keyboard keeps its place while the wheel turns
        out += `<div class="row"><button type="button" class="btn go" data-act="roll"${off}>${S.rolling ? 'Fire season…' : 'Spin ' + g.year}</button>` +
          (!leaving && (S.auto || g.year < P.startYear + P.years - 1) ? `<button type="button" class="btn ghost" data-act="auto"${off}>${S.auto ? 'Playing to 2030…' : 'Play to 2030'}</button>` : '') + '</div>';
        if (S.emerg === g.t && !S.rolling) out += `<p class="hint">Emergency request filed. The answer arrives with ${g.year}.</p>`;
      }
      if (!warnNow) out += year;
      if (done) {
        out += g.insolvent ? note('fin', 'alarm', `<p><b>The cushion is gone.</b> ${esc(S.name)} is ${words(-g.surplus)} short, and ${g.specialty ? 'regulators in its new home state take the company over' : 'the state takes the company over'}.</p>`)
          : g.exited ? note('fin', 'cool', `<p><b>The last policy has expired.</b> You are out of California with ${words(g.surplus)}.</p>`)
            : note('fin', 'ok', `<p><b>You made it to 2030</b> with a cushion of ${words(g.surplus)}.</p>`);
      }
      out += nav(done, 'Next: the reckoning', warnNow ? 'Answer the cushion warning to continue.' : 'Spin the wheel to continue.');
      return out;
    },

    end() {
      const g = V.g, key = endingKey(g), sim = S.road ? simAll() : null;
      if (!found[key]) { found[key] = true; saveFound(); }   // a game restored at its ending counts as found too
      const mine = sim ? sim.find(r => r.road === S.road) : null, risk = mine ? mine.risk : null;
      const forced = key === 'left' && S.forcedAt != null;
      const lastYear = g.history.length ? g.history[g.history.length - 1].year : P.startYear;
      const nFound = Object.keys(END).filter(k => found[k]).length;
      const n100 = risk == null ? 0 : Math.round(risk * 100);
      const shaky = key === 'valley' && (n100 >= 25 || g.surplus < P.warnLevel);   // the retreat worked, and the company is still fragile
      const thinner = key === 'valley' && !shaky && g.surplus < histGame(5).surplus;   // it survived with less money than it had at the crossroads
      const smallAsk = key === 'deal' && shortAtEnd(g) > 0 && S.plan.ask !== 'full';
      const TITLE = {
        broke: [`${esc(S.name)} went broke in ${lastYear}`, `One fire year cost more than the cushion you had left, and ${g.specialty ? 'no guarantee fund stood behind your customers' : 'the state took the company over'}.`],
        left: [forced ? 'You had to leave California' : 'You left California', forced ? `With the cushion almost gone, you ${g.specialty ? 'stopped selling in California' : 'handed back the license'} while you still could.` : 'You handed back the license and kept what was left of the cushion.'],
        valley: shaky ? ['You made it to the valley', 'You survived by letting go of the homes most likely to burn, and the company is still fragile.']
          : thinner ? ['You made it to the valley', 'You survived by letting go of the homes most likely to burn, and the cushion still shrank.']
            : ['Safe in the valley', 'You survived by letting go of the homes most likely to burn.'],
        standing: ['Still standing in 2030', 'You stayed, under the old rules, and you are still here.'],
        deal: ['You took the reform deal', smallAsk ? 'You promised to stay at the forest’s edge. The new formula allowed the full cost, and you chose to ask for 6.9% a year.' : 'You promised to stay at the forest’s edge, and the state let your prices follow the risk.'],
        open: ['You priced in an open market', 'Nobody approved your prices. Only your rivals held them down.'],
        side: ['You came back through the side door', 'You gave up the license to set your own prices.']
      }[key];
      const tab = S.endTab || 'verdict';
      const TABS = [['verdict', 'The verdict'], ['paid', 'Who paid'], ['roads', sim ? 'Compare the roads' : 'All the endings']];
      let out = `<p class="st-no">Step 12 of 12 · ${nFound} of 7 endings found</p><h2 tabindex="-1">${TITLE[0]}</h2><p class="intro">${TITLE[1]}</p>`;
      out += '<div class="seg tabs" role="group" aria-label="Parts of the reckoning">' + TABS.map(([v, l]) => `<button type="button" data-act="tab" data-v="${v}" class="${tab === v ? 'on' : ''}" aria-pressed="${tab === v}">${l}</button>`).join('') + '</div>';
      const more = (v, l) => `<button type="button" class="btn ghost more" data-act="tab" data-v="${v}">${l}</button>`;
      if (tab === 'verdict') {
        out += '<h3 class="sub">Three tests for any fix</h3>' + lights(g, key, risk) +
          `<p class="hint">The first two lights judge your own game.${risk != null && key !== 'broke' && key !== 'left' ? ' The third replays this road with 1,000 sets of fire seasons drawn from the wheel. Each replay is one future.' : ''} The cut-offs are listed at the bottom of the page, under How the model works.</p>`;
        const pc = proCon(g, key, risk, forced);
        out += `<div class="pcs"><div class="pc pro"><h3>Benefits</h3><ul>${pc.pros.map(t => `<li>${t}</li>`).join('')}</ul></div><div class="pc con"><h3>Consequences</h3><ul>${pc.cons.map(t => `<li>${t}</li>`).join('')}</ul></div></div>`;
        if (pc.real) out += note('real', 'cool', `<p><b>In real life.</b> ${pc.real}</p>`);
        out += more('paid', 'Next: who paid');
      } else if (tab === 'paid') {
        const reIn = g.history.reduce((a, h) => a + h.recovery, 0), reOut = g.history.reduce((a, h) => a + h.reinsCost, 0);
        out += '<h3 class="sub">Your first customers</h3>' + folk(g, key, lastYear);
        /* each row: who, dollars they paid (negative means they came out ahead), label if paid, label if ahead, bar colour */
        const hole = Math.max(0, -g.surplus), stake = P.surplus + g.tot.capital;   // what the investors put in, first and last
        const payers = [
          ['Your investors', Math.min(stake, stake - g.surplus), hole > 0 ? 'lost everything they put in' : `lost part of the ${words(stake)} they put in`, 'came out ahead by', 'f-bad'],
          hole > 0 && (g.specialty ? ['Your customers with open claims', hole, 'left unpaid, with no guarantee fund', '', 'f-bad']
            : ['Other insurers and their customers', hole, 'paid through the guarantee fund for the claims you could not', '', 'f-warn']),
          reOut > 0 && ['Your reinsurer', reIn - reOut, 'paid you more in claims than you paid in fees', 'kept more in fees than it paid you in claims', 'f-soft'],
          ['Your forest-edge customers', g.tot.extraWui, 'paid in higher prices since 2021', 'saved on prices since 2021', 'f-fire'],
          ['Your valley customers', g.tot.extraLow, 'paid in higher prices since 2021', 'saved on prices since 2021', 'f-water']
        ].filter(Boolean);
        const top = Math.max.apply(null, payers.map(x => x[1]).concat([1]));
        out += `<h3 class="sub">Who paid${S.road ? ' on this road' : ''}, 2021 to ${lastYear}</h3><div class="hbars payers">` +
          payers.map(x => hbar(`${x[0]} <span class="soft">${x[1] >= 0 ? x[2] : x[3]}</span>`, words(Math.abs(x[1])), x[1] > 0 ? x[1] / top : 0, x[4])).join('') + '</div>';
        out += '<h3 class="sub">Across the state, if every insurer made your choices</h3><div class="stats">' +
          `<div class="stat"><b>${dollars(fairCharge(g))}</b><span>FAIR Plan charges added to each policy over the years</span></div>` +
          `<div class="stat"><b>${homesShort(g.fair)}</b><span>Homes in the FAIR Plan (about ${homes(P.fairStart)} in 2021)</span></div>` +
          `<div class="stat"><b>${homesShort(g.bare)}</b><span>Homes that gave up insurance over the price</span></div></div>` +
          '<p class="hint">Not counted: families with too little coverage, taxpayers who fund disaster aid, and utility customers when power lines start a fire.</p>';
        out += more('roads', sim ? 'Next: compare the roads' : 'Next: all the endings');
      } else {
        if (sim) {
          const base = histGame(5);
          out += '<h3 class="sub">Was it luck? All six roads, 1,000 futures each</h3><div class="scroll"><table class="data stack"><thead><tr><th>Road</th><th>Company goes broke</th><th>Forest-edge price, 2030</th><th>Valley price, 2030</th><th>FAIR Plan homes, 2030</th><th>Homes that gave up insurance</th></tr></thead><tbody>' +
            sim.map(r => {
              const lock = locked(r.road, base) && r.road !== S.road, n100 = Math.round(r.risk * 100);
              return `<tr class="${r.road === S.road ? 'me' : ''}"><td>${ROAD[r.road].name}${r.road === S.road ? ' (yours)' : ''}${lock ? ' <span class="soft small">(locked for you)</span>' : ''}</td>` +
                `<td class="n"><span class="risk"><span>${n100} in 100</span><span class="track"><span class="fill ${n100 >= 25 ? 'f-bad' : n100 >= 8 ? 'f-warn' : 'f-good'}" style="display:block;width:${Math.min(100, n100)}%"></span></span></span></td>` +
                `<td class="n">${r.wui < 500 ? 'not sold' : dollars(r.premium)}</td><td class="n">${r.road === 'leave' || r.road === 'side' ? 'not sold' : dollars(r.premiumLow)}</td><td class="n">${homes(r.fair)}</td><td class="n">${homes(r.bare)}</td></tr>`;
            }).join('') + '</tbody></table></div>' +
            '<p class="hint">Each road starts from your own 2025 and plays 1,000 sets of fire seasons with no emergency moves. Other roads use a typical plan. Prices and counts are the middle result among the futures where the company survives, and the home counts are for the whole state.' + (sim.some(r => !r.reached) ? ' A road that fails in every future shows its figures from the year it failed.' : '') + ' No road wins on every count.</p>';
        }
        out += `<h3 class="sub">Endings found: ${nFound} of 7</h3><div class="gallery">` + Object.keys(END).map(k =>
          `<div class="gcard${found[k] ? ' found' : ''}${k === key ? ' me' : ''}"><b>${found[k] ? END[k].name : 'Not found yet'}</b><span>${found[k] ? (k === key ? 'This run' : 'Found') : END[k].hint}</span></div>`).join('') + '</div>';
      }
      if (!S.road) out += '<p class="hint">This game ended before the crossroads, where the six roads split. Change your backup and the company can survive 2025.</p>';
      out += '<div class="nav">' +
        (S.road ? '<button type="button" class="btn" data-act="again" data-v="cross">Try another road</button><button type="button" class="btn ghost" data-act="again" data-v="dice">Same road, new fire seasons</button>' : '') +
        `<button type="button" class="btn${S.road ? ' ghost' : ''}" data-act="again" data-v="backup">Change your backup</button>` +
        '<button type="button" class="btn ghost" data-act="again" data-v="start">Start over</button></div>';
      return out;
    }
  };

  function rateHint() {
    return S.rate > 7 ? 'Above 7%, a consumer group can demand a public hearing on your request, and the state must hold it. In this game that makes every answer arrive a year late.' : S.rate > 0 ? 'At 7% or less, nobody can demand a public hearing, so the state answers the same year.' : 'No increase requested.';
  }
  function retreatBars(g, want) {
    const blocked = want * g.shield, max = Math.max(1, g.policies.wui * 0.3);
    return hbar('Notices you send in 2026', count(want), want / max, 'f-soft') +
      hbar('Blocked by the one-year fire freeze', count(blocked), blocked / max, 'f-warn') +
      hbar('Homes you drop', count(want - blocked), (want - blocked) / max, 'f-bad');
  }
  function freeBars(g, d, pv) {
    const r = pv.rec, ind = M.indications(g, d).wui, max = Math.max(r.premiumPer.wui, ind.current, ind.needed) * 1.04;
    return hbar('The home’s real cost', dollars(ind.needed), ind.needed / max, 'f-fire') +
      hbar('Your new price', dollars(r.premiumPer.wui), r.premiumPer.wui / max, 'f-water') +
      hbar('The price today', dollars(ind.current), ind.current / max, 'f-soft') +
      `<p class="hint">In 2026 about ${approx(r.pricedOut)} customers give up insurance at that price${r.toRivals > 1 ? ` and ${approx(r.toRivals)} leave for cheaper rivals` : ''}.</p>`;
  }

  function yearNotes(r, g) {
    const d = r.decision, out = [];
    if (r.emergencyAsked) {
      const by = r.emergencyBy, full = v => v > r.emergencyAsked - 0.0005;
      out.push(r.emergency < 0.0005 ? 'The state turned down the emergency request, because your prices already cover your real cost.'
        : full(by.wui) && full(by.low) ? `The state allowed an emergency increase of ${pct(r.emergency, 0)} on every policy.${c('sf17')}`
          : `The state allowed an emergency increase of ${by.wui > 0.005 ? pct(by.wui, 0) + ' at the forest’s edge' : ''}${by.wui > 0.005 && by.low > 0.005 ? ' and ' : ''}${by.low > 0.005 ? pct(by.low, 0) + ' in the valley' : ''}.${c('sf17')} It will not lift a price above your real cost.`);
      if (r.capital > 0) out.push(`As a condition, your investors added ${words(r.capital)} to the cushion.`);
    }
    if (r.lowLeft > 1) out.push(d.exit ? `Your ${count(r.lowLeft)} valley customers got nonrenewal notices and moved to other insurers.` : `Your ${count(r.lowLeft)} valley customers moved to licensed insurers.`);
    if (d.exit) {
      if (r.dropped > 1) out.push(`Your ${count(r.dropped)} forest-edge customers got ${r.lowLeft > 1 ? 'notices too' : 'nonrenewal notices'}, and most of them went to the FAIR Plan.`);
      out.push('Each policy ran until its renewal date, so you collected half a year of premiums and carried half a year of fire risk.');
    } else if (d.regime === 'free') {
      out.push(`You set the forest-edge price at ${dollars(r.premiumPer.wui)}.`);
      if (r.pricedOut > 1) out.push(`${count(r.pricedOut)} customers gave up insurance because of the price.`);
      if (r.toRivals > 1) out.push(`${count(r.toRivals)} left for cheaper rivals.`);
    } else {
      if (r.flags.noCommit) out.push('Without the promise to stay, the old formula still applies.');
      const landed = r.landed ? r.landed.wui : 0, now = ` The price is now ${dollars(r.premiumPer.wui)}.`;
      const ok = !r.hearing && r.approved.wui > 0.0005;
      if (landed > 0.0005) out.push(`Last year’s hearing ended, and the state approved ${pct(landed)} at the forest’s edge.${ok || r.hearing ? '' : now}`);
      if (r.hearing) out.push(`You asked for ${pct(r.requested)}${landed > 0.0005 ? ' more' : ''}. A hearing delays the answer to next year.${landed > 0.0005 ? now : ''}`);
      else if (ok) out.push(`The state approved ${pct(r.approved.wui)} at the forest’s edge${landed > 0.0005 ? ' this year' : ''}${r.requested > r.approved.wui + 0.0005 ? ', the most its formula allows' : ''}.${now}`);
      else if (!(landed > 0.0005)) out.push('The state approved no increase at the forest’s edge.');
      if (r.dropped > 1 || r.blocked > 1) out.push(`You dropped ${count(r.dropped)} forest-edge homes.${r.blocked > 1 ? ` The fire freeze blocked ${count(r.blocked)} more notices.` : ''}`);
      if (r.pricedOut > 1) out.push(`${count(r.pricedOut)} customers gave up insurance because of the price.`);
      if (r.lowChurn > 1) out.push(`${count(r.lowChurn)} valley customers left for cheaper insurers.`);
    }
    out.push(`Wildfire claims came to ${words(r.catGross)}${r.recovery > 0 ? `, and your reinsurer paid ${words(r.recovery)} of that` : ''}.`);
    if (r.fairBill > 0) out.push(`The FAIR Plan ran short and billed you ${words(r.fairBill)}.${r.fairBill > r.assessment + 0.5 ? ' You passed half on to your customers.' : ''}`);
    else if (r.flags.fairShort && g.specialty) out.push('The FAIR Plan ran short. Its bills go only to licensed insurers.');
    return out;
  }

  /* the wheel: four slices sized by their odds */
  const SLICE = { q: [0, 70], a: [70, 90], s: [90, 98], c: [98, 100] };
  const wheelPos = (cls, n) => { const s = SLICE[cls], w = s[1] - s[0]; return s[0] + w * (0.2 + 0.6 * (((n * 37) % 10) / 10)); };
  function wheel() {
    const col = { q: 'var(--good)', a: 'var(--warn)', s: 'var(--fire)', c: 'var(--bad)' };
    return `<div class="wheel" aria-hidden="true"><span class="marker" id="marker" style="left:${S.wheelAt}%"></span><div class="strip">` +
      M.FIRE.map(f => `<i style="width:${f.p * 100}%;background:${col[M.fireClass(f.m)]}"></i>`).join('') + '</div>' +
      '<div class="odds">' + M.FIRE.map(f => `<span><i style="background:${col[M.fireClass(f.m)]}"></i>${FIRE_SHORT[M.fireClass(f.m)]} ${Math.round(f.p * 100)}%</span>`).join('') + '</div></div>';
  }

  /* ---------- the reckoning ---------- */
  /* the books of the exit year, when the game ended in the year the company left */
  function exitYear(g) {
    const leftAt = S.forcedAt != null ? S.forcedAt : S.road === 'leave' ? 5 : null;
    return leftAt != null && g.history.length - 1 === leftAt ? g.history[leftAt] : null;
  }
  const homesAtEnd = g => { const x = exitYear(g); return x ? x.lowLeft + x.dropped : g.policies.low + g.policies.wui; };

  function lights(g, key, risk) {
    const gone = key === 'left' || key === 'broke';
    const up = g.premium.wui / P.premium.wui - 1;
    const first = g.history[0], lastRec = g.history[g.history.length - 1];
    const costUp = first && lastRec ? lastRec.needed.wui / first.needed.wui - 1 : 0;   // the real cost of the same cover, first year to last
    const at = `The forest-edge price is up ${pct(up, 0)} since 2021. The real cost of that coverage is up ${pct(costUp, 0)}.`;
    const A = gone ? ['r', 'No', 'You no longer sell here at any price.']
      : up <= 0.55 ? ['g', 'Yes', at] : up <= 0.9 ? ['y', 'Strained', at] : ['r', 'No', at];
    const f = g.fair, ft = `${homes(f)} homes are in the FAIR Plan, ${f < P.fairStart ? 'down' : 'up'} from about ${homes(P.fairStart)} in 2021.`;
    const B = key === 'broke' ? ['r', 'No', `Your ${count(homesAtEnd(g))} customers must find a new insurer.`]
      : f <= 300e3 ? ['g', 'Yes', ft] : f <= 700e3 ? ['y', 'Slipping', ft] : ['r', 'No', ft];
    const n100 = risk == null ? 0 : Math.round(risk * 100);   // the light follows the number that is printed
    const rt = risk == null ? '' : `This road goes broke in ${n100} of 100 futures.`;
    const Cc = key === 'broke' ? ['r', 'No', 'The company failed.']
      : key === 'left' ? ['y', 'Only by leaving', `You kept ${words(g.surplus)}.`]
        : g.tot.capital > 0 ? [n100 < 25 ? 'y' : 'r', 'Rescued', `Your investors had to put in ${words(g.tot.capital)} more.${rt ? ' ' + rt : ''}`]
          : n100 < 8 ? ['g', 'Yes', rt] : n100 < 25 ? ['y', 'Shaky', rt] : ['r', 'You got lucky', rt];
    const one = (q, v) => `<div class="light ${v[0]}"><span class="q">${q}</span><b>${v[1]}</b><span>${v[2]}</span></div>`;
    return `<div class="lights">${one('Affordable?', A)}${one('Available?', B)}${one('Solvent?', Cc)}</div>`;
  }

  function proCon(g, key, risk, forced) {
    const pros = [], cons = [];
    const wui = g.policies.wui, price = g.premium.wui;
    const lastRec = g.history[g.history.length - 1], needLast = lastRec ? lastRec.needed.wui : 0;   // the real cost in the last year played
    const lost = g.tot.dropped, fairUp = g.fair - P.fairStart;
    const leftAt = S.forcedAt != null ? S.forcedAt : S.road === 'leave' ? 5 : null;   // the year the exit began, if there was one
    const exitRec = exitYear(g), homesThen = homesAtEnd(g);
    const cut = g.mitigation > 0.001 ? `Your hardening program cut forest-edge fire losses by ${pct(g.mitigation, 0)}. It is the one choice that makes fire cost less instead of moving the bill.` : '';
    let real = '';
    if (key === 'broke') {
      const under = !lastRec || lastRec.premiumPer.wui < needLast - 1;   // did the last price sit below that year's real cost?
      const peak = Math.max.apply(null, g.history.map(h => h.premiumPer.wui).concat([P.premium.wui]));
      pros.push(under ? `Until the end, forest-edge customers paid less than the real cost of their coverage. Their price never passed ${dollars(peak)}.` : `Until the end, ${count(homesThen)} homes had coverage from you.`);
      cons.push(`The company is gone, ${words(-g.surplus)} short.`);
      cons.push(g.specialty ? `No guarantee fund pays your customers’ claims. Each of them signed a notice that said so.${c('ins1764-1')}` : `The guarantee fund pays your customers’ claims, up to a legal limit.${c('ins1063-1')}`);
      if (exitRec) cons.push(`You filed to leave in ${P.startYear + leftAt}, but your policies were still running when the fire came, and the claims sank the company.`);
      real = `Merced Property &amp; Casualty went under this way in 2018, after the Camp Fire nearly destroyed the town of Paradise.${c('merced')}`;
    } else if (key === 'left') {
      pros.push(`Your investors keep ${words(g.surplus)}.`);
      pros.push('No California fire can touch you again.');
      cons.push(`All ${count(homesThen)} of your customers had to find another insurer.`);
      cons.push(fairUp > 0 ? `If every insurer followed you, the FAIR Plan would swell to ${homes(g.fair)} homes.` : `The FAIR Plan holds ${homes(g.fair)} homes.`);
      if (forced) cons.push('You did not plan this exit. One more bad year could have finished the company.');
      real = `Most big insurers shrank instead of leaving. In 2024 two smaller ones, Tokio Marine America and Trans Pacific, told the state they would withdraw, ending 12,556 policies.${c('tokio')}`;
    } else if (key === 'valley') {
      const before = histGame(5).surplus, grown = g.surplus >= before;   // against the cushion at the crossroads
      pros.push(grown && risk != null && Math.round(risk * 100) < 25 ? `The company is safer, with a cushion of ${words(g.surplus)}.`
        : grown ? `The cushion has grown to ${words(g.surplus)}, with less fire risk on the books.`
          : `The company carries less fire risk, but its cushion is down to ${words(g.surplus)}.`);
      pros.push(`Your ${count(g.policies.low)} valley customers keep a stable insurer.`);
      const sent = g.history.reduce((a, h) => a + Math.round(h.dropped || 0), 0);   // the homes the company itself dropped, added up as the year notes showed them
      cons.push(`You stopped selling at the forest’s edge and dropped ${count(sent)} homes there. Only ${count(wui)} remain.`);
      cons.push(`If every insurer did the same, the FAIR Plan would hold ${homes(g.fair)} homes.${g.tot.assessed > 0.5 ? ` After each bad year it bills its members, and in this game those bills cost you ${words(g.tot.assessed)}.` : ''}`);
      real = `State Farm General stopped taking new home customers in May 2023${c('sfstop')} and said in 2024 it would drop about 72,000 policies on homes and apartment buildings.${c('sfdrop')}`;
    } else if (key === 'standing') {
      pros.push(`You still insure ${count(wui)} forest-edge homes.`);
      if (needLast - price > 1) {
        pros.push(`In ${lastRec.year} customers paid ${dollars(price)} for coverage with a real cost of ${dollars(needLast)}.`);
        cons.push(`Every forest-edge policy still paid about ${dollars(needLast - price)} a year less than its real cost.`);
      } else cons.push(`Forest-edge customers now pay ${dollars(price)} a year, up ${pct(price / P.premium.wui - 1, 0)} since 2021. That is the full real cost of their coverage.`);
      const stake = P.surplus + g.tot.capital, added = g.tot.capital > 0 ? `, counting the ${words(g.tot.capital)} they added` : '';
      (g.surplus < stake ? cons : pros).push(`Your investors are ${g.surplus < stake ? 'down' : 'up'} ${words(Math.abs(g.surplus - stake))} since 2021${added}.`);
      real = `After the Los Angeles fires, State Farm General asked for an emergency price increase. In May 2025 the state allowed 17% on home policies and required $400 million from its parent company.${c('sf17')}`;
    } else if (key === 'deal') {
      const short = shortAtEnd(g), small = S.plan.ask !== 'full';
      pros.push(short ? `You kept your promise and insure ${count(wui)} forest-edge homes${small ? ', and no filing had to wait for a hearing' : ''}.` : `The price now follows the risk, so you can afford to stay. You insure ${count(wui)} forest-edge homes.`);
      pros.push(`The FAIR Plan holds ${homes(g.fair)} homes${fairUp < 0 ? `, ${homes(-fairUp)} fewer than in 2021` : ''}.`);
      cons.push(`Forest-edge customers now pay ${dollars(price)} a year, up ${pct(price / P.premium.wui - 1, 0)} since 2021.`);
      if (short) cons.push(small ? `At 6.9% a year your price is still ${dollars(short)} below the real cost of the coverage, though the new formula would have allowed all of it.` : `Your price is still ${dollars(short)} below the real cost of the coverage, because a big request waits a year for a hearing.`);
      if (g.bare > 500) cons.push(`Across the state, about ${homes(g.bare)} homes gave up insurance because of the price.`);
      if (!small && !short) cons.push('Big requests still wait a year for a hearing, and a fire can arrive first.');
      real = `This is the road California chose. By August 2026, 11 home insurance groups had signed up.${c('sisgroups')} The state had not yet said how many new policies they had written.${c('calmatters')}`;
    } else if (key === 'open') {
      pros.push('Prices move the day your costs do. No filing, no hearing, no waiting.');
      pros.push(`You stayed. You insure ${count(wui)} forest-edge homes, and the FAIR Plan holds ${homes(g.fair)}.`);
      cons.push(`Forest-edge customers now pay ${dollars(price)} a year, up ${pct(price / P.premium.wui - 1, 0)} since 2021.`);
      if (g.tot.markup > 1e5) cons.push(`Your markup took ${words(g.tot.markup)} from customers beyond what their coverage cost.`);
      if (g.bare > 500) cons.push(`Across the state, about ${homes(g.bare)} homes gave up insurance because of the price.`);
      cons.push('Nobody checks a price before customers pay it.');
      real = `State rules range from approval in advance, as in California, to no filing at all.${c('naic')} Illinois moved toward more review in 2026, with laws that let its insurance department object to home insurance prices from July 2027.${c('illinois')}`;
    } else {
      pros.push('You set your own price, with no approval and no hearing.');
      pros.push('No FAIR Plan bills. Licensed insurers pay those.');
      const sideRec = g.history.find(h => h.lowLeft > 1);   // the year the valley book was left behind
      cons.push(`Your ${count(sideRec ? sideRec.lowLeft : P.policies.low)} valley customers could not follow you.`);
      cons.push(`Forest-edge customers pay ${dollars(price)} a year, plus a 3% tax, and no guarantee fund stands behind their claims.${c('ins1764-1')}`);
      if (g.bare > 500) cons.push(`Across the state, about ${homes(g.bare)} homes gave up insurance because of the price.`);
      real = `Surplus lines home policies in California grew from about 25,000 in 2021${c('sla2023')} to more than 300,000 in 2025.${c('slagrowth')}`;
    }
    const emRec = g.history.find(h => h.emergency > 0.0005);
    if (emRec) {
      const by = pct(emRec.emergencyBy.wui, 0);
      const more = emRec.capital > 0 ? ` and ${words(emRec.capital)} more from your investors` : '';
      cons.push(key === 'broke' ? `An emergency price increase of ${by} at the forest’s edge in ${emRec.year}${more} could not save the company.` : `In ${emRec.year} you took an emergency price increase of ${by} at the forest’s edge${more}.`);
    }
    if (cut && key !== 'left') pros.push(cut);
    return { pros, cons, real };
  }

  /* the three households from step 4, and where this road left them */
  function folk(g, key, lastYear) {
    const pL = g.premium.low, pW = g.premium.wui, disc = hardOn() ? 1 - P.mitigationDiscount : 1;
    const exitYear = P.startYear + (S.forcedAt != null ? S.forcedAt : 5);
    const up = (now, was) => `${dollars(now)} a year, up ${pct(now / was - 1, 0)} since 2021`;
    const base = histGame(5), kept = base.policies.wui > 1 ? g.policies.wui / base.policies.wui : 1;
    let v, e, h;
    if (key === 'broke' && g.specialty) {
      v = ['Could not follow you through the side door. A licensed insurer covers them now.', 1];
      e = [`Her insurer failed in ${lastYear}, and no guarantee fund pays her open claim.`, 1];
      h = [`Their insurer failed in ${lastYear}, with no guarantee fund behind them.`, 1];
    } else if (key === 'broke') {
      v = [`Their insurer failed in ${lastYear}. The guarantee fund pays any open claim up to its limit, and they must find new coverage.`, 1];
      e = [`Her insurer failed in ${lastYear}. The guarantee fund pays her open claim up to its limit.`, 1];
      h = [`Their insurer failed in ${lastYear}, and they must find new coverage.`, 1];
    } else if (key === 'left') {
      v = S.road === 'side' && S.forcedAt != null ? ['Could not follow you through the side door in 2026. A licensed insurer covers them now.', 1]
        : [`Got a nonrenewal notice in ${exitYear} and had to find a new insurer.`, 1];
      e = [`Got a nonrenewal notice in ${exitYear} and went to the FAIR Plan.`, 1];
      h = [`Lost their policy in ${exitYear} as well. Clearing the brush could not keep an insurer that left.`, 1];
    } else if (key === 'side') {
      v = ['Could not follow you through the side door. A licensed insurer covers them now.', 1];
      e = [`Pays ${dollars(pW)} a year plus a 3% tax. If you fail, no guarantee fund pays her claim.`, 0];
      h = [`Pay ${dollars(pW * disc)} a year plus a 3% tax, with no guarantee fund behind them.`, 0];
    } else {
      v = [`Pay ${up(pL, P.premium.low)}.${fairCharge(g) >= 1 ? ` FAIR Plan charges added ${dollars(fairCharge(g))} over the years.` : ''}`, 0];
      if (key === 'valley' && kept < 0.5) {
        e = ['Got a nonrenewal notice and went to the FAIR Plan.', 1];
        h = hardOn() ? [`Among the ${count(g.policies.wui)} forest-edge homes you kept. They pay ${dollars(pW * disc)} a year.`, 0] : ['Got a nonrenewal notice and went to the FAIR Plan.', 1];
      } else {
        e = [`Pays ${up(pW, P.premium.wui)}.`, 0];
        h = [`Pay ${dollars(pW * disc)} a year${hardOn() ? `, with ${pct(P.mitigationDiscount, 0)} off for hardening their home` : ''}.`, 0];
      }
    }
    if (S.open === false) e = ['You turned her away in 2021. She has been in the FAIR Plan ever since.', 1];
    return '<div class="folk">' + [[FOLK.valley, 'Valley home', v], [FOLK.edge, 'Cabin at the forest’s edge', e], [FOLK.hard, 'Forest’s edge, brush cleared', h]].map(([n, where, x]) =>
      `<div class="${x[1] ? 'lost' : ''}"><b>${n}</b><small>${where}</small><span>${x[0]}</span></div>`).join('') + '</div>';
  }

  /* ---------- tracker, meters ---------- */
  function renderTracker() {
    const el = $('#tracker');
    el.innerHTML = STEPS.map((s, i) => {
      const skipped = S.step === LAST && ((i >= 8 && i <= 10 && !S.road) || (i === 7 && S.recoup == null));
      const cls = i === S.step ? 'now' : i < S.step ? (skipped ? 'skip' : 'done') : '';
      return `<li><button type="button" class="dot ${cls}"${cls === 'done' ? ` data-act="jump" data-v="${i}" title="Go back to step ${i + 1}"` : ' disabled'}${i === S.step ? ' aria-current="step"' : ''}><i>${i + 1}</i>${s[1]}</button></li>`;
    }).join('');
    const now = $('.dot.now', el);
    if (now) el.scrollLeft = now.parentNode.offsetLeft - (el.clientWidth - now.parentNode.offsetWidth) / 2;
    /* when the steps do not fit, the strip scrolls sideways, so the keyboard must be able to reach it */
    if (el.scrollWidth > el.clientWidth + 1) el.tabIndex = 0; else el.removeAttribute('tabindex');
  }

  let hudLast = null, hudDelta = {};
  function renderHud() {
    const g = V.g, selling = S.open != null || S.step > 3, gone = selling && g.policies.wui < 0.5;
    const lastRec = g.history[g.history.length - 1], ended = over(g) && !!lastRec;
    const preOpen = S.filed && S.step >= 2 && (S.step <= 4 || (S.step === 5 && !S.ran));   // the state has answered the first request, and 2021 has not been played yet
    const need = ended ? lastRec.needed.wui : realCost(g).needed, price = preOpen ? firstFiling().price : priceNow(g);
    const v = { cushion: g.surplus, price: gone ? 0 : price, homes: selling ? g.policies.low + g.policies.wui : 0, fair: g.fair };
    if (hudLast) {
      const d = {};
      let changed = false;
      Object.keys(v).forEach(k => { const diff = v[k] - hudLast[k]; if (Math.abs(diff) > (k === 'cushion' ? 5e4 : k === 'price' ? 0.5 : 50)) { d[k] = diff; changed = true; } });
      if (changed) hudDelta = d;
    }
    hudLast = v;
    const chip = (k, fmt, goodUp) => {
      const d = hudDelta[k];
      if (!d) return '';
      const cls = goodUp == null ? '' : (d > 0) === goodUp ? ' up' : ' down';
      return `<span class="delta${cls}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}</span>`;
    };
    const st = g.surplus < 0 ? ['r', 'Broke'] : g.surplus < P.warnLevel ? ['r', 'Danger'] : g.surplus < 100e6 ? ['y', 'Thin'] : ['g', 'Healthy'];
    const k = (long, short) => `<span class="k"><span class="long">${long}</span><span class="short">${short}</span></span>`;
    $('#hud').innerHTML =
      `<div class="tile">${k('Cash cushion', 'Cushion')}<span class="v">${money(g.surplus)}<span class="pill ${st[0]}">${st[1]}</span>${chip('cushion', money, true)}</span><span class="s">what stands between you and broke</span></div>` +
      `<div class="tile">${k('Forest-edge price', 'Edge price')}<span class="v">${gone ? '—' : dollars(price)}${gone ? '' : chip('price', dollars, null)}</span><span class="s">${gone ? 'you no longer sell there' : 'real cost ' + dollars(need) + (ended ? ' in ' + lastRec.year : ' a year')}</span></div>` +
      `<div class="tile">${k('Homes you insure', 'Homes')}<span class="v">${count(v.homes)}${chip('homes', count, true)}</span><span class="s">${selling ? count(g.policies.wui) + ' at the forest’s edge' : 'none yet'}</span></div>` +
      `<div class="tile">${k('FAIR Plan homes', 'FAIR Plan')}<span class="v">${homesShort(g.fair)}${chip('fair', homesShort, false)}</span><span class="s">statewide, if every insurer copies you</span></div>`;
  }

  /* ---------- the county map: one house is 1,000 homes ---------- */
  const WUI_POS = [], LOW_POS = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) WUI_POS.push([40 + i * 42.5 + (r % 2 ? 21 : 0), 126 + r * 26]);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 18; i++) LOW_POS.push([32 + i * 33.5 + (r % 2 ? 13 : 0), 246 + r * 29]);
  function shuffled(n, seed) {
    const a = []; let s = seed;
    for (let i = 0; i < n; i++) a.push(i);
    for (let i = n - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  const WUI_ORDER = shuffled(42, 7), LOW_ORDER = shuffled(90, 11);
  const TREES = shuffled(60, 3).slice(0, 34).map((v, i) => [18 + ((v * 53) % 604), 14 + ((v * 29 + i * 7) % 58)]);
  const housePath = (x, y) => `M${x - 7.5},${y + 7}V${y - 1}L${x},${y - 8.5}L${x + 7.5},${y - 1}V${y + 7}Z`;
  const flamePath = (x, y, s) => `M${x},${y - 13 * s}C${x + 7 * s},${y - 5 * s} ${x + 6 * s},${y + 2 * s} ${x},${y + 3 * s}C${x - 6 * s},${y + 2 * s} ${x - 7 * s},${y - 5 * s} ${x},${y - 13 * s}Z`;
  let mapPrev = { w: 0, l: 0 }, mapW = 0;

  function renderMap() {
    const g = V.g, i = S.step, selling = S.open != null || i > 3;
    const k = v => Math.round(v / 1000);
    let peakW = k(P.policies.wui), peakL = k(P.policies.low);
    g.history.forEach(h => { peakW = Math.max(peakW, k(h.policies.wui)); peakL = Math.max(peakL, k(h.policies.low)); });
    peakW = Math.min(42, peakW); peakL = Math.min(90, peakL);
    const nW = selling ? Math.min(42, k(g.policies.wui)) : 0, nL = selling ? Math.min(90, k(g.policies.low)) : 0;
    const last = g.history[g.history.length - 1];
    const fire = (i === 6 || i === 7) ? FIRE25 : (i === 5 && S.ran > 0) || (i === 10 && S.fut > 0) ? last.fire : null;
    const nBurn = !fire ? 0 : fire.m < 1 ? 0 : fire.m < 4 ? 2 : fire.m < 12 ? 7 : 14;
    const reins = selling && !over(g) ? curReins() : 0;
    const hardN = selling ? Math.min(nW, Math.max(hardOn() ? 3 : 0, Math.round(nW * g.mitigation / P.mitigationMax))) : 0;
    let shieldN = 0;
    if (i === 9 && S.planDone && S.road === 'retreat') shieldN = k(M.preview(g, M.roadDecision(S.road, S.plan, g)).rec.blocked);
    if (i === 10 && last && S.fut > 0) shieldN = k(last.blocked);
    shieldN = Math.min(nW, shieldN);
    const closed = selling && !over(g) && (i >= 9 && S.plan ? (roadNow(g) === 'leave' || S.road === 'retreat' || (S.road === 'stay' && !S.plan.open) || (S.road === 'deal' && !S.plan.commit)) : S.open === false);

    const year = last ? last.year : P.startYear;
    $('#mapBadge').textContent = i <= 4 ? 'Early 2021' : i === 5 ? (S.ran ? 'End of ' + year : 'Early 2021') : i === 6 ? 'January 2025' : i === 7 ? '2025' : i <= 9 ? 'Early 2026' : i === 10 ? (S.fut ? 'End of ' + year : 'Early 2026') : 'End of ' + year;
    /* The map is drawn 640 units wide and then scaled to its box, so its labels are sized in units that come out near 10.5px on any screen. */
    mapW = $('#map').getBoundingClientRect().width || 451;
    const unit = 640 / mapW, fs = Math.min(24, Math.max(11, 10.5 * unit)), cw = fs * 0.66;
    const badgeAt = 640 - ($('#mapBadge').offsetWidth + 16) * unit, lblY = fs > 16 ? 111 : 108;
    $('#map').style.setProperty('--lbl', fs.toFixed(1) + 'px');

    let s = '<path class="hill" d="M0,0H640V88C604,70 566,100 528,84C490,68 452,100 414,86C376,72 338,100 300,84C262,68 224,100 186,86C148,72 110,100 72,84C48,74 22,88 0,94Z"/>';
    s += TREES.map(t => `<path class="tree" d="M${t[0]},${t[1] - 9}l6,14h-12z"/>`).join('');
    if (fire && fire.m >= 1) {
      const nRidge = fire.m < 4 ? 3 : fire.m < 12 ? 9 : 16;
      for (let j = 0; j < nRidge; j++) { const x = 30 + ((j * 97 + last.year * 13) % 580), y = 78 + ((j * 31) % 16); s += `<path class="flame" d="${flamePath(x, y, 1.15)}"/><path class="flame2" d="${flamePath(x, y + 1, 0.55)}"/>`; }
    }
    if (reins > 0) {
      const long = `BACKUP COVERS ${reins * 100}% OF BIG FIRES`, mid = 320 + long.length * cw / 2 < badgeAt - 8;
      const txt = mid || 12 + long.length * cw < badgeAt - 8 ? long : `BACKUP COVERS ${reins * 100}%`;
      s += `<path class="arc" d="M26,92Q320,${reins >= 0.8 ? -18 : -6} 614,92" stroke-width="${reins >= 0.8 ? 5 : 3}"${reins >= 0.8 ? '' : ' stroke-dasharray="10 7"'}/>` +
        `<text class="lbl hillt" x="${mid ? 320 : 12}" y="${Math.round(12 + fs * 0.8)}"${mid ? ' text-anchor="middle"' : ''}>${txt}</text>`;
    }
    const nHomes = v => (v < 0.5 ? 'no homes' : count(v) + ' homes');
    const edge = `FOREST’S EDGE${selling ? ' · ' + nHomes(g.policies.wui) : ''}`, shut = 'CLOSED TO NEW CUSTOMERS';
    s += `<text class="lbl" x="12" y="${lblY}">${edge}</text>`;
    if (closed) s += `<text class="lbl warnt" x="628" y="${lblY}" text-anchor="end">${12 + (edge.length + shut.length) * cw + 20 < 628 ? shut : 'CLOSED'}</text>`;
    s += `<text class="lbl" x="12" y="226">VALLEY${selling ? ' · ' + nHomes(g.policies.low) : ''}</text>`;
    const burnAt = {};
    if (nBurn && nW) for (let j = 0; j < Math.min(nBurn, nW); j++) burnAt[(j * 5 + (last ? last.year : 0) * 3) % nW] = true;
    for (let j = 0; j < Math.max(peakW, nW); j++) {
      const p = WUI_POS[WUI_ORDER[j]], x = p[0], y = p[1];
      if (!selling) { s += `<path class="h-wait" d="${housePath(x, y)}"/>`; continue; }
      if (j >= nW) { s += `<path class="h-off" d="${housePath(x, y)}"/>`; continue; }
      const burning = burnAt[j];
      s += `<path class="${burning ? 'h-burn' : 'h-on'}${j >= mapPrev.w ? ' h-new' : ''}" d="${housePath(x, y)}"/>`;
      if (j < hardN && !burning) s += `<path class="roof" d="M${x - 7.5},${y - 1}L${x},${y - 8.5}L${x + 7.5},${y - 1}"/>`;
      if (j >= nW - shieldN) s += `<circle class="ring" cx="${x}" cy="${y}" r="12.5"/>`;
      if (burning) s += `<path class="flame" d="${flamePath(x, y - 6, 0.85)}"/><path class="flame2" d="${flamePath(x, y - 5, 0.4)}"/>`;
    }
    for (let j = 0; j < Math.max(peakL, nL); j++) {
      const p = LOW_POS[LOW_ORDER[j]];
      s += `<path class="${!selling ? 'h-wait' : j < nL ? 'h-on' + (j >= mapPrev.l ? ' h-new' : '') : 'h-off'}" d="${housePath(p[0], p[1])}"/>`;
    }
    mapPrev = { w: nW, l: nL };
    $('#map').innerHTML = s;
    $('#mapKey').innerHTML = (selling ? '<span><i style="background:var(--water)"></i>You insure it (1 house = 1,000 homes)</span><span><i style="border:1.5px dashed var(--ink-soft)"></i>No longer yours</span>' : '<span><i style="border:1.5px dashed var(--ink-soft)"></i>Homes that need insurance (1 house = 1,000 homes)</span>') +
      (fire && fire.m >= 1 ? '<span><i style="background:var(--fire)"></i>Fire this season (not to scale)</span>' : '') +
      (hardN ? '<span><i style="border-top:3px solid var(--good);border-radius:0"></i>Hardened against fire</span>' : '') +
      (shieldN ? '<span><i style="border:1.5px dashed var(--ink);border-radius:50%"></i>Protected by the fire freeze</span>' : '');
  }

  /* ---------- the cushion chart ---------- */
  let chartVals = null;
  function drawChart() {
    const el = $('#chart');
    if (!chartVals || !el || !el.clientWidth) return;
    const vals = chartVals, W = el.clientWidth, H = el.clientHeight || 150, l = 38, t = 10, b = 22;
    const endLbl = money(vals[vals.length - 1]), r = Math.max(46, 14 + endLbl.length * 6.8);   // room for the label beside the last point
    const n = P.years, lo = Math.min(0, Math.min.apply(null, vals)), hi = Math.max(160e6, Math.max.apply(null, vals));
    const pad = (hi - lo) * 0.06, y0 = lo - (lo < 0 ? pad : 0), y1 = hi + pad;
    const X = k => l + (W - l - r) * k / n, Y = v => t + (H - t - b) * (1 - (v - y0) / (y1 - y0));
    let s = '';
    const stepM = (hi - lo) > 400e6 ? 200e6 : (hi - lo) > 200e6 ? 100e6 : 50e6;
    for (let v = Math.ceil(y0 / stepM) * stepM; v <= y1; v += stepM) s += `<line class="${v === 0 ? 'zero' : 'axis'}" x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text x="${l - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${Math.round(v / 1e6)}</text>`;
    for (let k = 0; k <= n; k += (W < 380 ? 2 : 1)) s += `<text x="${X(k).toFixed(1)}" y="${H - 6}" text-anchor="middle">’${String(P.startYear + k).slice(2)}</text>`;
    const pts = vals.map((v, k) => [X(k), Y(v)]);
    const line = pts.map((p, k) => (k ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
    const base = Y(Math.max(y0, 0)).toFixed(1);
    s += `<path class="area" d="${line}L${pts[pts.length - 1][0].toFixed(1)},${base}L${pts[0][0].toFixed(1)},${base}Z"/><path class="line" d="${line}"/>`;
    pts.forEach((p, k) => { s += `<circle class="pt${k === pts.length - 1 ? ' end' : ''}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${k === pts.length - 1 ? 4.5 : 3}"><title>${k === 0 ? 'Start of 2021' : 'End of ' + (P.startYear + k - 1)}: ${money(vals[k])}</title></circle>`; });
    const e = pts[pts.length - 1];
    s += `<text class="end" x="${(e[0] + 8).toFixed(1)}" y="${(e[1] + 4).toFixed(1)}">${endLbl}</text>`;
    el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart of your cash cushion by year. It now stands at ${endLbl}.">${s}</svg>`;
  }
  function renderChart() {
    const g = V.g, show = g.history.length > 0;
    $('#chartPanel').hidden = !show;
    chartVals = show ? [P.surplus].concat(g.history.map(h => h.surplus)) : null;
    drawChart();
  }

  /* ---------- render and moves ---------- */
  const labelCells = root => $$('table.stack', root).forEach(t => { const hs = $$('thead th', t).map(th => th.textContent); $$('tbody tr', t).forEach(tr => $$('td', tr).forEach((td, i) => td.setAttribute('data-label', hs[i] || ''))); });
  function focusKey(el) {
    if (el.id) return '#' + el.id;
    const d = el.dataset || {};
    return d.act ? `[data-act="${d.act}"]${d.k ? `[data-k="${d.k}"]` : ''}${d.v != null ? `[data-v="${d.v}"]` : ''}` : null;
  }
  /* The words of a result, without source numbers or folded-away parts, for the live region. */
  function spoken(el) {
    let out = '';
    (function walk(n) {
      if (n.nodeType === 3) { out += n.nodeValue; return; }
      if (n.nodeType !== 1 || n.matches('sup.ref, .track, [aria-hidden="true"], details:not([open]) > :not(summary)')) return;
      const block = /^(DIV|P|LI|UL|OL|TR|TD|TABLE|H3|BUTTON|SUMMARY|DETAILS)$/.test(n.tagName);
      if (block) out += ' ';
      n.childNodes.forEach(walk);
      out += block ? ' ' : n.matches('.hbar-top > span, .yr > *, .choice > b') ? ', ' : '';
    })(el);
    return out.replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').replace(/,(?=\s*$)/, '').trim();
  }
  /* One live region stays on the page and reads each result. A region that arrives with its words already inside is often skipped. */
  let sayT = null;
  function say(text) {
    const el = $('#say');
    if (!el) return;
    clearTimeout(sayT);
    el.textContent = '';
    if (text) sayT = setTimeout(() => { el.textContent = text; }, 150);
  }
  let strayFocus = false;   // the control the reader last used is gone, and nothing has taken focus since
  function render(anim) {
    ANIM = anim || null;
    V = { g: current() };
    const stage = $('#stage'), act = document.activeElement;
    const inStage = !!(act && stage.contains(act));
    const fk = inStage ? focusKey(act) : null;
    stage.innerHTML = joinRefs(VIEW[STEPS[S.step][0]]());
    $('.two').classList.toggle('wide', S.step === LAST);
    labelCells(stage);
    renderTracker(); renderHud(); renderMap(); renderChart();
    if (fk) { const el = $(fk, stage); if (el && !el.disabled) el.focus({ preventScroll: true }); }
    /* what this move produced: the warning, the reply that just arrived, or the last word on a run of years */
    const result = $('#p-warn', stage) || (anim && anim !== 'yr' && $('#p-' + anim, stage)) || $('#p-fin', stage) || $('#p-sum', stage);
    const nowhere = !document.activeElement || document.activeElement === document.body;
    if (!nowhere) strayFocus = false;
    else if (inStage || strayFocus) {
      /* The control just used is gone. Land on what it produced, never on a button, so a repeated Enter cannot pick something by accident. */
      const to = result || $('.btn.go:not([disabled]):not([aria-disabled="true"])', stage) || $('.nav [data-act="next"]:not([disabled])', stage);
      if (to) { if (to === result) to.tabIndex = -1; to.focus({ preventScroll: true }); }
      strayFocus = !to;
    }
    const mk = $('#marker');
    if (mk && S.wheelTo != null) {
      const to = S.wheelTo; S.wheelAt = to; S.wheelTo = null;
      requestAnimationFrame(() => requestAnimationFrame(() => { mk.style.left = to + '%'; }));
    }
    if (anim) {
      /* a warning that arrives with a year is read after that year's own words, so the view starts at the headline */
      const lead = anim === 'yr' && result && result.id === 'p-warn' ? $('.headline', stage) : null;
      if (result) { const r = result.getBoundingClientRect(), top = (lead || result).getBoundingClientRect().top; if (r.bottom > innerHeight || top < $('#hud').getBoundingClientRect().bottom + 6) (lead || result).scrollIntoView({ block: lead ? 'start' : 'nearest', behavior: reduced ? 'auto' : 'smooth' }); }
      const parts = anim === 'yr' ? [$('.yr.pop', stage), $('.headline', stage), $('.notes', stage)] : [$('#p-' + anim, stage)];
      ['#p-warn', '#p-sum', '#p-fin', '#p-dead', '#p-alive'].forEach(q => { const el = $(q, stage); if (el && parts.indexOf(el) < 0) parts.push(el); });
      say(parts.filter(Boolean).map(spoken).join(' '));
    }
  }
  /* A company that starts a year with a thin cushion gets the cushion warning before it spins, 2026 included. */
  function armWarn() {
    if (S.step !== 10 || S.fut > 0 || S.warned || !onRoad() || S.road === 'leave') return;
    if (histGame(5).surplus < P.warnLevel) { S.warned = true; S.pendingWarn = true; }
  }
  function toTop() {
    const game = $('#game'), r = game.getBoundingClientRect(), how = { block: 'start', behavior: reduced ? 'auto' : 'smooth' };
    if (innerHeight < 500) {   // a phone on its side: the step tracker scrolls away, and the step starts right under the meters
      const st = $('#stage'), top = st.getBoundingClientRect().top, hud = $('#hud').getBoundingClientRect().bottom;
      if (top < hud || top > hud + 40) st.scrollIntoView(how);
    } else if (r.top < -4 || r.top > innerHeight * 0.4) game.scrollIntoView(how);
    const h = $('#stage h2'); if (h) h.focus({ preventScroll: true });
  }
  function clearAfter(k) {
    clearTimeout(T);
    S.end = null; S.endTab = 'verdict'; S.fut = 0; S.rolling = false; S.auto = false; S.warned = false; S.pendingWarn = false; S.forcedAt = null; S.emerg = null; S.wheelAt = 4; S.wheelTo = null;
    if (k < 9) S.planDone = false;
    if (k < 8) { S.road = null; S.plan = null; }
    if (k < 7) S.recoup = null;
    if (k < 6) S.claims = null;
    if (k < 5) { S.ran = 0; S.playing = false; }
  }
  function enter(n) { clearTimeout(T); S.step = n; armWarn(); hudDelta = {}; hudLast = null; render(); toTop(); }
  function goBack(k) { clearAfter(k); S.step = k; armWarn(); hudDelta = {}; hudLast = null; render(); toTop(); }
  function finish() {
    clearTimeout(T);
    if (S.fut > 0) S.played = S.seed;
    S.step = LAST; S.endTab = 'verdict';
    const key = endingKey(finalGame());
    S.end = key; found[key] = true; saveFound();
    render(); toTop();
  }
  function goNext() {
    const i = S.step, g = V.g;
    if (i === LAST) return;
    if ((i === 6 || i === 7) && (g.insolvent || g.surplus < 0)) return finish();
    if (i === 10) return finish();
    enter(i + 1);
  }
  function playYears() {
    if (S.playing || S.ran >= 4) return;
    S.playing = true;
    const tick = () => {
      if (S.step !== 5 || !S.playing) return;
      S.ran += 1;
      if (S.ran >= 4) S.playing = false;
      render('yr');
      if (S.playing) T = setTimeout(tick, reduced ? 250 : 1000);
    };
    render();
    T = setTimeout(tick, reduced ? 80 : 350);
  }
  function roll(auto) {
    if (S.rolling || S.step !== 10) return;
    const g = current();
    if (over(g) || S.pendingWarn) { S.auto = false; return render(); }
    S.auto = !!auto;
    const pv = M.preview(g, futDecision(g));
    S.rolling = true;
    S.wheelTo = wheelPos(M.fireClass(pv.rec.fire.m), g.t + S.seed);
    render();
    T = setTimeout(() => {
      if (S.step !== 10) return;
      S.rolling = false; S.fut += 1;
      const a = current();
      if (!over(a) && a.surplus < P.warnLevel && !S.warned && S.forcedAt == null && S.road !== 'leave') { S.warned = true; S.pendingWarn = true; S.auto = false; }
      render('yr');
      if (S.auto && !over(a) && !S.pendingWarn) T = setTimeout(() => roll(true), reduced ? 200 : 650); else S.auto = false;
    }, reduced ? 120 : 1050);
  }

  let citeFrom = null;   // the small source number the reader last followed
  const ACT = {
    next: goNext,
    backcite() {
      /* back to the number that was followed, or to the same number where it can be seen now, or else to the step's heading */
      const seen = el => !!(el && document.contains(el) && el.getClientRects().length && !el.closest('details:not([open])'));   // a closed fold-out still reports a box
      const to = (seen(citeFrom) && citeFrom) || (citeFrom && $$(`a[data-cite="${citeFrom.dataset.cite}"]`).find(seen)) || $('#stage h2');
      $$('.cited .backcite').forEach(x => x.remove());
      if (to) { to.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); to.focus({ preventScroll: true }); }
    },
    back() { if (S.step > 0) goBack(S.step - 1); },
    jump(v) { if (+v < S.step) goBack(+v); },
    license(v) { S.licenseTry = v; S.license = v === 'admitted' ? 'admitted' : null; render('lic'); },
    tryout(v) { S.tried[v] = true; S.lastTry = v; render('try-' + v); },
    preset(v) { S.rate = +v; S.filed = false; render(); },
    file() { S.filed = true; render('price'); },
    open(v) { S.open = v === '1'; render('open' + v); },
    harden(v) { S.harden = v === '1'; render('hard' + v); },
    reins(v) { S.reins = +v; render('reins'); },
    play: playYears,
    claims(v) { S.claims = v; render('claims'); },
    recoup(v) { S.recoup = +v; render('bill'); },
    road(v) { if (locked(v, V.g)) return; S.road = v; S.plan = M.defaultPlan(v, setup()); S.planDone = false; render(); },
    plan(v, b) {
      const k = b.dataset.k;
      if (v === 'toggle') S.plan[k] = !S.plan[k];
      else if (k === 'ask') S.plan.ask = v;
      else if (k === 'open') S.plan.open = v === 'true';
      else S.plan[k] = +v;
      S.planDone = false; render();
    },
    lock() { if (S.road === 'deal' && S.plan.commit === false) return; S.planDone = true; render('plan'); },   // no promise, no deal
    roll() { roll(false); },
    auto() { roll(true); },
    warn(v) {
      S.pendingWarn = false;
      if (v === 'leave') S.forcedAt = V.g.t;
      if (v === 'emerg') S.emerg = V.g.t;
      render();
      /* the answers sit far down the step and the button that plays the next year sits near its top: bring that button back into view */
      const go = $('#stage [data-act="roll"]');
      if (go) go.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    },
    tab(v) {
      S.endTab = v; render();
      const st = $('#stage');   // bring the heading back when it has slid under the meters
      if (st.getBoundingClientRect().top < $('#hud').getBoundingClientRect().bottom) st.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    },
    again(v) {
      if (v === 'cross') return goBack(8);
      if (v === 'dice') { S.seed = (S.seed + 7919) | 0; return goBack(10); }
      if (v === 'backup') return goBack(4);
      const name = S.name, played = S.played; S = fresh(); S.name = name; S.played = played; hudDelta = {}; hudLast = null; mapPrev = { w: 0, l: 0 }; render(); toTop();
    }
  };

  document.addEventListener('click', e => {
    const cite = e.target.closest('a[data-cite]');
    if (cite) {
      e.preventDefault();
      const li = $('#c' + cite.dataset.cite);
      $('#cited').open = true;
      if (li) {
        $$('.cited li.hit').forEach(x => x.classList.remove('hit'));
        $$('.cited .backcite').forEach(x => x.remove());
        li.classList.add('hit');
        citeFrom = cite;
        const back = document.createElement('button');
        back.type = 'button'; back.className = 'backcite'; back.dataset.act = 'backcite'; back.textContent = 'Back to where you were';
        li.appendChild(back);
        li.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
        back.focus({ preventScroll: true });
      }
      return;
    }
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;   // a busy button keeps the focus and ignores the press
    const fn = ACT[b.dataset.act];
    if (fn) fn(b.dataset.v, b);
  });
  $('#stage').addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.rule) ruleOpen[d.dataset.rule] = d.open; }, true);
  $('#stage').addEventListener('input', e => {
    const el = e.target, k = el.dataset.in;
    if (k === 'name') { S.name = el.value.trim() || DEFAULT_NAME; const shown = $('#coShown'); if (shown) shown.textContent = S.name; return; }
    if (k === 'rate') {
      S.rate = +el.value; el.setAttribute('aria-valuetext', S.rate.toFixed(1) + '%'); $('#rateOut').textContent = S.rate.toFixed(1) + '%'; $('#rateHint').textContent = rateHint();
      if (S.filed) {   // the state's answer was for the old request: take it away in place, because a redraw would break the drag
        S.filed = false;
        ['#p-price', '#stage .idea'].forEach(q => { const x = $(q); if (x) x.remove(); });
        const file = $('#stage [data-act="file"]'), nx = $('#stage .nav [data-act="next"]');
        if (file) { file.disabled = false; file.textContent = 'File the request'; }
        if (nx) nx.disabled = true;
        renderHud();   // the price meter goes back to the price before the answer
      }
      return;
    }
    if (!S.plan) return;
    const g = V.g;
    if (k === 'drop' || k === 'markup') el.setAttribute('aria-valuetext', el.value + '%');
    if (k === 'drop') { S.plan.drop = +el.value / 100; $('#dropOut').textContent = pct(S.plan.drop, 0); $('#live').innerHTML = retreatBars(g, g.policies.wui * S.plan.drop); }
    if (k === 'markup') { S.plan.markup = +el.value / 100; $('#markupOut').textContent = pct(S.plan.markup, 0); const d = M.roadDecision(S.road, S.plan, g); $('#live').innerHTML = freeBars(g, d, M.preview(g, d)); }
  });
  $('#stage').addEventListener('change', e => {
    const k = e.target.dataset.in;
    if (k === 'name') { if (!e.target.value.trim()) e.target.value = S.name; return; }   // no redraw: it would swap out the button under the pointer and swallow the next click
    if (k === 'rate') { S.filed = false; return render(); }
    if (k === 'drop' || k === 'markup') { S.planDone = false; render(); }
  });
  /* Enter in the name box moves on to the first choice, so the keyboard keeps its place */
  $('#stage').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.in === 'name') { e.preventDefault(); const first = $('#stage .choice'); if (first) first.focus(); else e.target.blur(); } });
  $('#tracker').addEventListener('focusin', e => { if (e.target !== e.currentTarget) e.target.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });   /* a step reached by Tab is shown whole */
  const setHudH = () => document.documentElement.style.setProperty('--hud-h', Math.ceil($('#hud').getBoundingClientRect().height) + 'px');
  const mapResized = () => { const w = $('#map').getBoundingClientRect().width; if (V.g && w && Math.abs(w - mapW) > 1) renderMap(); };   // labels are sized for the width, so redraw when it changes
  if (window.ResizeObserver) { new ResizeObserver(drawChart).observe($('#chart')); new ResizeObserver(mapResized).observe($('#map')); new ResizeObserver(setHudH).observe($('#hud')); }
  else window.addEventListener('resize', () => { drawChart(); mapResized(); setHudH(); });

  /* ---------- behind the game ---------- */
  $('#citedList').innerHTML = SOURCES.map((s, i) => `<li id="c${i + 1}">${s.mla}</li>`).join('');
  /* the credit in the footer is plain text in the page; here it gains the number of its works-cited entry */
  const credit = $('#credit');
  if (credit) credit.insertAdjacentHTML('beforeend', c('claude'));
  $('#methodRows').innerHTML = joinRefs((CONTENT.METHOD || []).map(r => `<tr><td>${r[0]}</td><td>${cites(r[1])}</td><td>${cites(r[2])}</td></tr>`).join(''));
  labelCells($('#method'));

  /* ---------- start, and keep a viewer's place across a republish ---------- */
  /* A saved game comes back after a republish. Anything in it that no longer fits is put right, and the step falls back to the last one its answers allow. */
  function repaired(data) {
    const f = fresh(), s = Object.assign({}, f, data, { v: VERSION, rolling: false, playing: false, auto: false, wheelTo: null, pendingWarn: !!data.pendingWarn });
    const num = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
    const oneOf = (v, list, d) => (list.indexOf(v) >= 0 ? v : d);
    s.name = typeof s.name === 'string' && s.name.trim() ? s.name.trim().slice(0, 28) : f.name;
    s.seed = num(s.seed, -2147483648, 2147483647, f.seed) | 0;
    s.rate = Math.round(num(s.rate, 0, 30, f.rate) * 10) / 10;
    s.license = s.license === 'admitted' ? 'admitted' : null;
    s.licenseTry = oneOf(s.licenseTry, ['admitted', 'surplus'], s.license);
    s.tried = s.tried && typeof s.tried === 'object' ? s.tried : {};
    s.lastTry = TRY[s.lastTry] ? s.lastTry : null;
    s.filed = !!s.filed;
    s.open = typeof s.open === 'boolean' ? s.open : null;
    s.harden = typeof s.harden === 'boolean' ? s.harden : null;
    s.reins = oneOf(s.reins, [0, 0.5, 0.8], null);
    s.ran = Math.round(num(s.ran, 0, 4, 0));
    s.claims = oneOf(s.claims, ['fast', 'stall'], null);
    s.recoup = oneOf(s.recoup, [0, 0.5], null);
    s.road = ROAD[s.road] ? s.road : null;
    s.plan = s.road && s.plan && typeof s.plan === 'object' ? Object.assign(M.defaultPlan(s.road, { reins: s.reins || 0, harden: !!s.harden, open: s.open !== false, recoup: s.recoup }), s.plan) : null;
    if (s.plan) {
      s.plan.reins = oneOf(s.plan.reins, [0, 0.5, 0.8], 0);
      if (s.plan.drop != null) s.plan.drop = num(s.plan.drop, 0.05, 0.3, 0.2);
      if (s.plan.markup != null) s.plan.markup = num(s.plan.markup, 0, 0.4, 0);
    }
    s.planDone = !!(s.plan && s.planDone);
    s.fut = Math.round(num(s.fut, 0, 5, 0));
    s.forcedAt = s.forcedAt == null ? null : Math.round(num(s.forcedAt, 5, 9, 5));
    s.emerg = s.emerg == null ? null : Math.round(num(s.emerg, 5, 9, 5));
    s.warned = !!s.warned;
    s.wheelAt = num(s.wheelAt, 0, 100, 4);
    s.endTab = oneOf(s.endTab, ['verdict', 'paid', 'roads'], 'verdict');
    s.played = typeof s.played === 'number' && isFinite(s.played) ? s.played | 0 : null;
    return s;
  }
  function restore(data) {
    const want = typeof data.step === 'number' && isFinite(data.step) ? Math.min(LAST, Math.max(0, Math.round(data.step))) : 0;
    const s = S = repaired(data);
    /* the furthest step these answers reach */
    const reach = !s.license ? 0 : !s.tried.wildfire ? 1 : !s.filed ? 2 : s.open == null || s.harden == null ? 3 : s.reins == null ? 4 : s.ran < 4 ? 5 : !s.claims ? 6 : s.recoup == null ? 7 : !s.road || !s.plan ? 8 : !s.planDone ? 9 : 10;
    s.end = null;
    if (want === LAST && reach >= 6) {   // a finished game: the ending is worked out again from the answers
      const g = finalGame();
      if (g.done && (g.insolvent || onRoad())) { s.step = LAST; s.end = endingKey(g); return; }
    }
    s.step = Math.min(want, reach);
    if (s.step < 10) { s.fut = 0; s.pendingWarn = false; s.warned = false; s.forcedAt = null; s.emerg = null; }
    if (s.step < 5) s.ran = 0;
    armWarn();
  }
  let started = false;
  function start(data) {
    if (started) return;
    started = true;
    if (data && typeof data === 'object' && data.v === VERSION) {
      try { restore(data); render(); return; } catch (e) { /* a saved game this page can no longer read: start a new one */ }
    }
    S = fresh();
    render();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => S);
  if (hot && hot.ready) { hot.ready(start); setTimeout(() => start(hot.data || {}), 1500); }   // never wait forever for a saved game
  else start((hot && hot.data) || {});
  window.__wpf = { state: () => S, game: () => V.g, cites: () => CITE };
})();
