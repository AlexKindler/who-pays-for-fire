// Plays the game from step 1 to the reckoning on every road, in Chromium and WebKit, at desktop and phone sizes,
// and fails on console errors, failed requests, content blocked by the security policy, broken text or sideways scrolling.
//
// Needs Playwright with its Chromium and WebKit browsers. If Playwright is not installed next to this project,
// point PLAYWRIGHT at an installed copy:
//   PLAYWRIGHT=/path/to/node_modules/playwright node tests/e2e-playthrough.cjs https://alexkindler.github.io/who-pays-for-fire/
// With no address it tests http://localhost:8020/ (run "python3 -m http.server 8020" in the site folder first).
// Screenshots go to the folder given as the second argument, or to a new temporary folder.
// A third argument such as only=desk-stay,phone-retreat plays just those games.
const { chromium, webkit } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const BASE = process.argv[2] || 'http://localhost:8020/';
const OUT = process.argv[3] || fs.mkdtempSync(path.join(os.tmpdir(), 'wpf-shots-'));
const ONLY = (process.argv[4] || '').replace(/^only=/, '').split(',').filter(Boolean);
fs.mkdirSync(OUT, { recursive: true });

const BAD_TEXT = /NaN|undefined|Infinity|\[\[|\]\]|\[object /;
const problems = [], results = [];

const DESK = { viewport: { width: 1280, height: 800 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const calm = o => Object.assign({ reducedMotion: 'reduce' }, o);
const SCENARIOS = [
  { tag: 'desk-stay', engine: 'chromium', ctx: DESK, shots: true, cite: true, tryouts: ['wildfire', 'fire', 'quake', 'flood'], surplusFirst: true, rate: 6.9, open: 1, harden: 1, reins: '0.5', claims: 'fast', recoup: '0.5', road: 'stay', again: true },
  { tag: 'desk-retreat', engine: 'chromium', ctx: calm(DESK), rate: 12, open: 0, harden: 0, reins: '0.8', claims: 'fast', recoup: '0', road: 'retreat', drop: 25 },
  { tag: 'desk-leave', engine: 'chromium', ctx: calm(DESK), rate: 6.9, open: 1, harden: 0, reins: '0.5', claims: 'fast', recoup: '0.5', road: 'leave' },
  { tag: 'desk-side', engine: 'chromium', ctx: calm(DESK), rate: 6.9, open: 0, harden: 1, reins: '0.8', claims: 'fast', recoup: '0.5', road: 'side', plan: [['markup', '0.15']] },
  { tag: 'desk-deal', engine: 'chromium', ctx: calm(DESK), shots: true, rate: 6.9, open: 1, harden: 1, reins: '0.5', claims: 'fast', recoup: '0.5', road: 'deal', plan: [['ask', 'full']] },
  { tag: 'desk-open', engine: 'chromium', ctx: calm(DESK), rate: 0, open: 1, harden: 0, reins: '0.5', claims: 'stall', recoup: '0.5', road: 'open', markup: 20 },
  { tag: 'desk-broke', engine: 'chromium', ctx: calm(DESK), shots: true, rate: 0, open: 1, harden: 0, reins: '0', claims: 'stall', recoup: '0', road: 'stay' },
  { tag: 'phone-dark-deal', engine: 'chromium', ctx: calm(Object.assign({ colorScheme: 'dark' }, PHONE)), shots: true, rate: 6.9, open: 1, harden: 1, reins: '0.5', claims: 'fast', recoup: '0.5', road: 'deal' },
  { tag: 'phone-retreat', engine: 'webkit', ctx: calm(PHONE), shots: true, rate: 6.9, open: 0, harden: 1, reins: '0.8', claims: 'fast', recoup: '0.5', road: 'retreat' },
  { tag: 'safari-stay', engine: 'webkit', ctx: calm(DESK), shots: true, rate: 6.9, open: 1, harden: 1, reins: '0.5', claims: 'fast', recoup: '0.5', road: 'stay' },
  // the next two reach the cushion warning where its answers start below the fold: a phone, and a short laptop window
  { tag: 'phone-stay', engine: 'webkit', ctx: calm(PHONE), shots: true, rate: 6.9, open: 1, harden: 1, reins: '0.5', claims: 'fast', recoup: '0.5', road: 'stay' },
  { tag: 'laptop-stay', engine: 'chromium', ctx: { viewport: { width: 1366, height: 657 } }, shots: true, rate: 6.9, open: 1, harden: 1, reins: '0.5', claims: 'fast', recoup: '0.5', road: 'stay' }
];

async function run(browser, sc) {
  const tag = sc.tag, note = m => problems.push(tag + ': ' + m);
  const context = await browser.newContext(sc.ctx);
  await context.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' blocked ' + (e.blockedURI || 'inline')));
  });
  const page = await context.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') note('console ' + m.type() + ': ' + m.text()); });
  page.on('pageerror', e => note('page error: ' + e.message));
  page.on('requestfailed', r => note('request failed: ' + r.url() + ' ' + ((r.failure() || {}).errorText || '')));
  page.on('response', r => { if (r.status() >= 400) note('http ' + r.status() + ': ' + r.url()); });

  const stepNo = () => page.evaluate(() => window.__wpf.state().step + 1);
  const look = async () => {
    const t = await page.locator('main').innerText();
    const m = t.match(BAD_TEXT);
    if (m) note('bad text "' + m[0] + '" at step ' + (await stepNo()) + ': ' + t.slice(Math.max(0, m.index - 70), m.index + 40).replace(/\s+/g, ' '));
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (wide > 1) note('page scrolls sideways by ' + wide + 'px at step ' + (await stepNo()));
  };
  const shot = async name => { if (sc.shots) await page.screenshot({ path: path.join(OUT, tag + '-' + name + '.png') }); };
  const next = async () => {
    const b = page.locator('#stage .nav [data-act="next"]');
    await b.waitFor({ timeout: 10000 });
    if (await b.isDisabled()) throw new Error('Next is disabled at step ' + (await stepNo()));
    await b.click();
  };
  const slide = (id, value) => page.evaluate(([i, v]) => {
    const el = document.getElementById(i);
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, [id, value]);

  const out = { tag, engine: sc.engine };
  try {
    const resp = await page.goto(BASE, { waitUntil: 'load' });
    out.status = resp.status();
    await page.waitForFunction(() => window.__wpf && document.querySelector('#stage h2'), null, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    out.fonts = await page.evaluate(() => ['900 40px Archivo', '400 16px "IBM Plex Sans"', '500 13px "IBM Plex Mono"'].map(f => document.fonts.check(f)));
    if (out.fonts.indexOf(false) >= 0) note('a web font did not load: ' + out.fonts.join(','));
    await look(); await shot('01-license');

    // 1 license
    // Enter in the name box moves on without choosing for the player
    await page.locator('#coName').focus();
    await page.keyboard.press('Enter');
    if (await page.evaluate(() => !!window.__wpf.state().licenseTry)) note('Enter in the name box picked a licence');
    if (sc.surplusFirst) { await page.click('[data-act="license"][data-v="surplus"]'); await look(); }
    await page.click('[data-act="license"][data-v="admitted"]');
    if (sc.cite) {
      await page.locator('#stage sup.ref a').first().click();
      const open = await page.evaluate(() => document.getElementById('cited').open && !!document.querySelector('.cited li.hit .backcite'));
      if (!open) note('following a source number did not open the works cited');
      await page.click('.cited .backcite');
    }
    await look(); await next();
    // 2 policy
    for (const k of sc.tryouts || ['wildfire']) { await page.click('[data-act="tryout"][data-v="' + k + '"]'); await look(); }
    await next();
    // 3 price
    if (sc.rate === 0 || sc.rate === 6.9) await page.click('[data-act="preset"][data-v="' + sc.rate + '"]'); else await slide('rate', sc.rate);
    if (sc.rate === 6.9 && (await page.getAttribute('[data-act="preset"][data-v="6.9"]', 'aria-pressed')) !== 'true') note('the 6.9% quick pick does not say it is picked');
    await page.click('[data-act="file"]'); await look(); await shot('03-price'); await next();
    // 4 customers
    await page.click('[data-act="open"][data-v="' + sc.open + '"]'); await page.click('[data-act="harden"][data-v="' + sc.harden + '"]'); await look(); await next();
    // 5 backup
    await page.click('[data-act="reins"][data-v="' + sc.reins + '"]'); await look(); await next();
    // 6 the years 2021 to 2024
    await page.click('[data-act="play"]');
    await page.waitForFunction(() => { const s = window.__wpf.state(); return s.ran >= 4 && !s.playing; }, null, { timeout: 20000 });
    await look(); await shot('06-years'); await next();
    // 7 the fire
    await page.click('[data-act="claims"][data-v="' + sc.claims + '"]'); await look(); await shot('07-fire');
    const dead7 = await page.evaluate(() => { const g = window.__wpf.game(); return g.insolvent || g.surplus < 0; });
    await next();
    let onRoad = false;
    if (!dead7) {
      // 8 the bill
      await page.click('[data-act="recoup"][data-v="' + sc.recoup + '"]'); await look();
      const dead8 = await page.evaluate(() => { const g = window.__wpf.game(); return g.insolvent || g.surplus < 0; });
      await next();
      if (!dead8) {
        // 9 crossroads
        let road = sc.road;
        if (await page.locator('[data-act="road"][data-v="' + road + '"]').isDisabled()) { out.locked = road; road = 'stay'; }
        await page.click('[data-act="road"][data-v="' + road + '"]'); await look(); await shot('09-crossroads'); await next();
        // 10 the road
        for (const [k, v] of sc.plan || []) await page.click('[data-act="plan"][data-k="' + k + '"][data-v="' + v + '"]');
        if (sc.drop && road === 'retreat') await slide('drop', sc.drop);
        if (sc.markup && road === 'open') await slide('markup', sc.markup);
        await look();
        await page.click('[data-act="lock"]'); await look(); await shot('10-road'); await next();
        // 11 the years ahead
        for (let i = 0; i < 14; i++) {
          if (await page.locator('#stage .nav [data-act="next"]').isEnabled()) break;
          if (await page.locator('#p-warn').count()) {
            const pick = (await page.locator('[data-act="warn"][data-v="emerg"]').count()) ? 'emerg' : 'stay';
            out.warned = pick;
            await look(); await shot('11-warning');
            await page.click('[data-act="warn"][data-v="' + pick + '"]');
            await page.waitForTimeout(900);   // the page brings the next-year button back into view
            const seen = await page.evaluate(() => {
              const b = document.querySelector('#stage [data-act="roll"]');
              if (!b) return 'missing';
              const r = b.getBoundingClientRect(), hud = document.getElementById('hud').getBoundingClientRect().bottom;
              return r.top >= hud && r.bottom <= window.innerHeight ? 'ok' : 'hidden at ' + Math.round(r.top) + ' to ' + Math.round(r.bottom) + ' (meters end at ' + Math.round(hud) + ', window is ' + window.innerHeight + ' tall)';
            });
            if (seen !== 'ok') note('after the cushion warning the next-year button is ' + seen);
            continue;
          }
          const before = await page.evaluate(() => window.__wpf.state().fut);
          await page.click('[data-act="roll"]');
          await page.waitForFunction(b => { const s = window.__wpf.state(); return !s.rolling && s.fut > b; }, before, { timeout: 15000 });
          await look();
        }
        await shot('11-future'); await next();
        onRoad = true;
      }
    }
    // 12 the reckoning
    out.step = await stepNo();
    if (out.step !== 12) note('the game ended on step ' + out.step + ', not on step 12');
    out.title = await page.locator('#stage h2').innerText();
    out.ending = await page.evaluate(() => window.__wpf.state().end);
    if ((await page.locator('#stage h3.sub').count()) < 1) note('the reckoning has no section headings');
    await look(); await shot('12-verdict');
    await page.click('[data-act="tab"][data-v="paid"]'); await look(); await shot('12-paid');
    await page.click('[data-act="tab"][data-v="roads"]'); await look(); await shot('12-roads');
    if (onRoad) {
      const rows = await page.locator('#stage table.data tbody tr').count();
      if (rows !== 6) note('the roads table has ' + rows + ' rows, expected 6');
    }
    // behind the game
    await page.evaluate(() => { document.getElementById('model').open = true; document.getElementById('cited').open = true; });
    out.cited = await page.locator('#citedList li').count();
    out.citedLinks = await page.locator('#citedList li a[href^="https://"]').count();
    if (out.cited !== out.citedLinks) note(out.cited + ' works cited but ' + out.citedLinks + ' links');
    out.methodRows = await page.locator('#methodRows tr').count();
    if ((await page.locator('#credit sup.ref a').count()) !== 1) note('the footer credit has no source number');
    await look();
    if (sc.again && onRoad) {
      await page.click('[data-act="again"][data-v="cross"]');
      if ((await stepNo()) !== 9) note('Try another road did not return to the crossroads');
      await look();
    }
    const csp = await page.evaluate(() => window.__csp);
    csp.forEach(v => note('content blocked by the security policy: ' + v));
  } catch (e) {
    note('STOPPED: ' + e.message.split('\n')[0]);
    try { await page.screenshot({ path: path.join(OUT, tag + '-STOPPED.png') }); } catch (e2) { /* the page is gone */ }
  }
  await context.close();
  results.push(out);
}

(async () => {
  const list = SCENARIOS.filter(s => !ONLY.length || ONLY.indexOf(s.tag) >= 0);
  const engines = { chromium, webkit }, open = {};
  for (const sc of list) {
    if (!open[sc.engine]) open[sc.engine] = await engines[sc.engine].launch();
    await run(open[sc.engine], sc);
  }
  for (const k of Object.keys(open)) await open[k].close();
  console.log(JSON.stringify({ base: BASE, screenshots: OUT, played: results, problems }, null, 1));
  process.exit(problems.length ? 1 : 0);
})();
