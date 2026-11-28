// Opens every link in the works cited once and reports the ones that did not answer with a page.
// Some sites refuse automated visitors (the Legislature's site answers 403 here and opens fine in a browser),
// so treat a refusal as "check by hand", and a 404 as a link that needs fixing.
// Run from anywhere:  node tests/link-check.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8'), sandbox);
const decode = s => s.replace(/&amp;/g, '&');
const links = sandbox.window.WPF_CONTENT.SOURCES.map(s => ({ key: s.key, url: decode((s.mla.match(/href="([^"]+)"/) || [])[1] || '') }));
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open(url) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(url, { redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8', 'accept-language': 'en-US,en;q=0.9' } });
    await r.arrayBuffer();
    return { status: r.status, finalUrl: r.url !== url ? r.url : undefined };
  } catch (e) {
    return { status: 0, error: String((e && e.cause && e.cause.code) || (e && e.name) || e) };
  } finally { clearTimeout(t); }
}

(async () => {
  const out = [];
  for (const l of links) {
    out.push(Object.assign({ key: l.key, url: l.url }, await open(l.url)));
    await sleep(350);
  }
  const notFound = out.filter(o => o.status === 404 || o.status === 410);
  const refused = out.filter(o => o.status !== 200 && o.status !== 404 && o.status !== 410);
  console.log(JSON.stringify({ checked: out.length, opened: out.filter(o => o.status === 200).length, notFound, checkByHand: refused.map(o => ({ key: o.key, status: o.status || o.error, url: o.url })) }, null, 1));
  process.exit(notFound.length ? 1 : 0);
})();
