// Runs every day in the GitHub deploy job. Downloads free public data into daily.json.
// If a source fails, the previous value in daily.json is kept. No AI involved.
const fs = require('fs');
const old = (() => { try { return JSON.parse(fs.readFileSync('daily.json', 'utf8')); } catch { return {}; } })();
const out = { ...old, date: new Date().toISOString().slice(0, 10) };
const BAD = /\b(war|wars|warship\w*|warfare|army|armies|navy|military|soldier\w*|attack|attacked|killed|kill|killing|death|died|dies|murder|murdered|massacre|bomb|bombing|bombed|shot|shooting|terror|terrorist|execut\w*|assassinat\w*|genocide|invasion|invaded|airstrike\w*|crash|crashed|disaster|rape|suicide|slave\w*|hostage\w*|riot\w*|dead|battle|weapon\w*|nuclear|plague|famine|torture\w*)\b/i;
const strip = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ').trim();
const get = async (url, ms = 15000) => { const r = await fetch(url, { headers: { 'User-Agent': 'KangarooCorner/1.0 (daily facts for a free kids learning site)', Accept: 'application/json' }, signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error(r.status); return r.json(); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
(async () => {
  const d = new Date(), mm = String(d.getUTCMonth() + 1).padStart(2, '0'), dd = String(d.getUTCDate()).padStart(2, '0');
  try { // Wikipedia: curated "selected" events, then births, filtered for child-friendly wording
    const j = await get(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/all/${mm}/${dd}`);
    const ok = x => x.text && x.year && x.text.length < 260 && !BAD.test(x.text);
    const ev = shuffle([...(j.selected || []), ...(j.events || [])].filter(ok)).slice(0, 4).map(x => ({ year: x.year, text: strip(x.text), url: x.pages && x.pages[0] && x.pages[0].content_urls ? x.pages[0].content_urls.desktop.page : '' }));
    const bi = shuffle((j.births || []).filter(ok)).slice(0, 3).map(x => ({ year: x.year, text: strip(x.text), url: x.pages && x.pages[0] && x.pages[0].content_urls ? x.pages[0].content_urls.desktop.page : '' }));
    if (ev.length) out.history = ev; if (bi.length) out.births = bi;
  } catch (e) { console.log('history skipped:', e.message); }
  try { // NASA picture of the day (new public endpoint, no key needed; the old api.nasa.gov one is retired)
    const j = (await get('https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1'))[0];
    const img = j.hdurl || '';
    if (j.media_type === 'image' && /^https:\/\/(assets\.)?science\.nasa\.gov\//.test(img) && j.title && !BAD.test(j.title)) out.apod = { title: strip(j.title), url: img, text: strip(j.explanation).replace(/^Explanation:\s*/, '').slice(0, 420), credit: strip(j.copyright || 'NASA') };
  } catch (e) { console.log('NASA skipped:', e.message); }
  try { // Art of the day: ONLY from a hand-checked list of kid-friendly Met Museum public-domain paintings (each one viewed by a person). Never a random pick.
    const SAFE = [436535, 435809, 827660, 436121, 436528, 435882, 437053, 435702, 39901, 436323, 438820, 471061];
    const day = Math.floor(Date.now() / 864e5);
    for (let k = 0; k < SAFE.length; k++) {
      const id = SAFE[(day + k) % SAFE.length];
      try { const o = await get('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + id);
        if (o.objectID === id && o.isPublicDomain && o.primaryImageSmall && o.title) { out.art = { title: strip(o.title), artist: strip(o.artistDisplayName || 'Unknown artist'), date: strip(o.objectDate || ''), img: o.primaryImageSmall, url: o.objectURL || '' }; break; } } catch (e) { console.log('art ' + id + ' skipped:', e.message); }
    }
    if (!out.art) delete out.art;
  } catch (e) { console.log('Met art skipped:', e.message); }
  try { // Open Trivia Database: easy general knowledge, science, geography
    const qs = [];
    for (const cat of [9, 17, 22]) { // general, science & nature, geography
      const j = await get(`https://opentdb.com/api.php?amount=4&category=${cat}&difficulty=easy&type=multiple`);
      for (const q of j.results || []) { const t = { q: strip(q.question), a: strip(q.correct_answer), w: q.incorrect_answers.map(strip) }; if (!BAD.test(t.q + t.a + t.w.join(' '))) qs.push(t); }
      await new Promise(r => setTimeout(r, 5500));
    }
    if (qs.length >= 6) out.trivia = qs;
  } catch (e) { console.log('trivia skipped:', e.message); }
  fs.writeFileSync('daily.json', JSON.stringify(out, null, 1) + '\n');
  fs.mkdirSync('archive', { recursive: true }); // one file per day, kept for the Today archive pages
  fs.writeFileSync(`archive/${out.date}.json`, JSON.stringify(out) + '\n');
  console.log('daily.json:', Object.keys(out).join(', '));
})();
