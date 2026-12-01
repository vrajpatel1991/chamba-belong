/* Shared by the pitch page and the studio: trip planning, pitch links, safe brand parsing. */
(() => {
  const { J, C, GOOD } = window.TRIP;
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const MS = MONTHS.map(m => m.slice(0, 3));
  const PLACE = { CH: 'Chaminoo', MV: 'Mystic Village', CT: 'Chamba town' };
  const SL = { m: 'Morning', a: 'Afternoon', e: 'Evening' };
  const LENS = { couple: 'Couples and solo travellers', friends: 'Friends', family: 'Families with children', school: 'School or college group', team: 'Company team' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function seasonSet(s) {
    if (/all year/i.test(s)) return null;
    const set = new Set();
    for (const part of s.split(',')) {
      const [a, b] = part.trim().split('-'); const i = MS.indexOf(a), j = MS.indexOf(b || a);
      if (i < 0 || j < 0) continue;
      for (let k = i; ; k = (k + 1) % 12) { set.add(k); if (k === j) break; }
    }
    return set;
  }
  C.forEach(c => { c.ss = seasonSet(c.s); c.chk = String(c.chk || '').split(';').map(x => x.trim()).filter(x => x && !/photo|^replace with/i.test(x)).join('; '); c.d = c.d.replace(/\s*\(Chaminoo brochure\)/, ''); }); /* drop the catalogue's internal notes */
  const placesFor = v => /Dwat/.test(v) ? [] : /Saal/.test(v) ? ['CH', 'CT'] : /Mystic|Khajjiar/.test(v) ? ['MV'] : [];
  const valleyName = v => /Dwat/.test(v) ? 'Dwat Mahadev' : /Saal/.test(v) ? 'Saal Valley' : 'Khajjiar · Mystic Village';

  /* 3-day trips go to one destination. Dwat Mahadev has one day of sessions so far, so it starts with a night in Saal Valley. */
  const DEST = {
    mystic: { name: 'Khajjiar and Mystic Village', note: '2 nights with Gaddi host families', img: 'cabin', idx: [1, 2, 3], suf: '' },
    saal: { name: 'Saal Valley', note: '2 nights by the river and the mill', img: 'lake', idx: [4, 5, 6], suf: 's' },
    dwat: { name: 'Dwat Mahadev', note: '1 night in Saal Valley, 1 in Dwat Mahadev (homestays being readied)', img: 'kailash', idx: [4, 7, 8], suf: 'd' },
  };
  const NEED = ['A need the village names', 'Every trip carries one need the village sets.'];
  const COPY = {
    mystic: { restore: { promise: 'Rest on the ridge with a Gaddi host family, and still meet the village.', give: NEED } },
    saal: {
      restore: { title: 'Slow down by the river and the mill', hero: 'lake' }, meet: { pace: 'Moderate · effort 1 to 2 of 3', give: NEED },
      learn: { give: ['A fair-pay craft session', 'Every session pays the maker a set fee, materials included.'] },
      move: { promise: 'Walk the Chamba hills with local guides, and end every day at a village table.', give: NEED, hero: 'lake' },
    },
    dwat: {
      restore: { title: 'Slow down in a valley just opening', promise: "Rest a night by the river, then learn Dwat Mahadev's own wellness traditions.", pace: 'Slow · effort 1 of 3' },
      meet: { pace: 'Moderate · effort 1 to 2 of 3' },
      learn: { title: 'Learn how a valley works, from the people in it', promise: 'See a working water mill, then the crafts still in daily use in Dwat Mahadev.' },
      move: { title: 'Walk a valley just opening to guests', promise: 'Walk the trails around Chaminoo and the paths of Dwat Mahadev with the people who use them.', pace: 'Brisk · effort 2 to 3 of 3' },
      discover: { title: 'From an old mill to a valley named for Mahadev', promise: "Read Chamba through a working mill, an elder's stories and Dwat Mahadev's own traditions.", pace: 'Gentle · effort 1 to 2 of 3' },
    },
  };
  const LASTLEAVE = { restore: 'Your nights here helped keep a new homestay going, the community need this journey supports.', move: 'A full guiding day for a local guide.' };
  const destOf = S => S.len === '3' ? S.dest : '';
  /* Days were written as parts of the 8-day route; adapt the ones that change place in a 3-day trip. */
  function adapt(d, j, dest, last) {
    if (dest !== 'saal' && dest !== 'dwat') return d;
    d = { ...d };
    if (['dawn', 'cabin'].includes(d.ph)) d.ph = 'ridges'; /* no Khajjiar photos on trips that skip Khajjiar */
    if (d.n === 4) {
      const k = d.meet.findIndex(x => /Gaon ki Hatti/i.test(x));
      d.m = 'Arrive in Chamba town, then drive 9 km to Chaminoo.';
      d.a = d.a.replace('Walk out to Khajjiar and drive to Chaminoo by way of Chamba town. ', '');
      d.meet = d.meet.slice(k + 1); d.mp = ''; d.check = '';
    }
    if (d.n === 6 && last) {
      d.e = 'Leave from Chamba town for your onward journey.'; if (LASTLEAVE[j.k]) d.leave = LASTLEAVE[j.k];
      d.check = [d.check, 'Pathankot is about 6 hours from Chaminoo, so the last day may need an earlier finish or an extra night.'].filter(Boolean).join(' ');
    }
    if (d.n === 7) d.check = 'Overnight stays depend on Dwat Mahadev\'s homestays being ready. Until then, Day 2 runs as a day trip from Saal Valley.';
    return d;
  }
  const goodFor = S => { const x = destOf(S); return GOOD.filter(g => /Dwat/.test(g) ? (S.len === '8' || x === 'dwat') : /Mystic/.test(g) ? (!x || x === 'mystic') : true).map(g => x === 'dwat' ? g.replace('Day 7 is', 'Day 2 is') : g); };
  /* Keep the travel part of a slot when its activity is swapped. */
  function travelOf(t) {
    if (/^Drive to Dwat Mahadev/.test(t)) return 'Drive to Dwat Mahadev';
    return /^(Arrive|Walk in|Walk out|Drive|On to|Leave from)/.test(t) ? t.split(/\.\s/)[0].replace(/\.$/, '') : '';
  }

  const DEF_S = { j: 'meet', len: '8', dest: 'mystic', month: 9, pax: 6, lens: 'couple', age: 8, sw: {} };
  const DEF_B = { co: '', em: '', web: '', phone: '', addr: '', c1: '#A3372A', c2: '#E0A23B', font: 'serif', ttl: '', price: '', credit: true, logo: '' };

  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const clampInt = (v, lo, hi, d) => Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : d;
  function cleanS(x = {}) {
    const s = { ...DEF_S };
    if (J.some(j => j.k === x.j)) s.j = x.j;
    if (['3', '5', '8'].includes(String(x.len))) s.len = String(x.len);
    if (Object.hasOwn(DEST, x.dest)) s.dest = x.dest;
    s.month = clampInt(x.month ?? s.month, 0, 11, s.month);
    s.pax = clampInt(x.pax ?? s.pax, 1, 60, s.pax);
    s.age = clampInt(x.age ?? s.age, 0, 17, s.age);
    if (Object.hasOwn(LENS, x.lens)) s.lens = x.lens;
    s.sw = {};
    if (x.sw && typeof x.sw === 'object') for (const [k, v] of Object.entries(x.sw).slice(0, 60))
      if (/^[a-z]+-\d[mae](3[sd]?|5|8)$/.test(k) && (v === 'free' || C.some(c => String(c.id) === String(v)))) s.sw[k] = String(v);
    return s;
  }
  function cleanB(x = {}) {
    const b = { ...DEF_B };
    b.co = str(x.co, 60); b.ttl = str(x.ttl, 80); b.price = str(x.price, 60); b.web = str(x.web, 120);
    b.em = /^[^\s@<>"?&]+@[^\s@<>"?&]+\.[^\s@<>"?&]+$/.test(x.em || '') ? str(x.em, 90) : '';
    b.phone = /^\+?[\d\s()./-]{6,24}$/.test(String(x.phone || '').trim()) ? String(x.phone).trim() : '';
    b.addr = str(x.addr, 140);
    for (const k of ['c1', 'c2']) if (/^#[0-9a-f]{6}$/i.test(x[k] || '')) b[k] = x[k];
    b.font = x.font === 'sans' ? 'sans' : 'serif';
    b.credit = x.credit !== false;
    b.logo = /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x.logo || '') ? x.logo : '';
    return b;
  }
  function plan(S) {
    const base = J.find(x => x.k === S.j), dest = destOf(S), D = DEST[dest], idx = D ? D.idx : base.short[S.len], n = idx.length;
    const j = { ...base, ...(dest && COPY[dest][base.k]) };
    if (dest === 'dwat') { j.hero = 'kailash'; j.give = NEED; }
    const suf = S.len + (D ? D.suf : '');
    const days = idx.map((di, i) => {
      const last = i === n - 1, d = adapt(base.days.find(x => x.n === di), base, dest, last);
      const out = { ...d, num: i + 1, key: S.j + '-' + di };
      out.slots = ['m', 'a', 'e'].map(s => {
        const sk = out.key + s + suf, v = S.sw[sk];
        let t = d[s];
        if (last && s === 'e' && S.len !== '8' && di < 6) t = /Mystic|Khajjiar/.test(d.valley) ? 'Walk out to Khajjiar and drive 22 km to Dalhousie, or on to your train.' : 'Drive back to Chamba town for your onward journey.';
        const tr = travelOf(t), keep = x => !tr ? x : last ? `${x}. Then: ${tr[0].toLowerCase() + tr.slice(1)}` : `${tr}. Then: ${x[0].toLowerCase() + x.slice(1)}`;
        if (v === 'free') return { s, sk, t: keep('Free time'), was: t, free: true };
        if (v) { const c = C.find(x => String(x.id) === String(v)); if (c) return { s, sk, t: keep(c.t), was: t, c }; }
        return { s, sk, t, was: t, orig: true };
      });
      out.stayT = last ? 'Departure day' : d.stay;
      return out;
    });
    if (dest) j.stays = [...new Set(days.slice(0, -1).map(d => d.stay))].join('; ');
    return { j, days, dest };
  }
  const options = (d, s) => { const pl = s === 'm' && d.mp ? [d.mp] : placesFor(d.valley); return C.filter(c => pl.includes(c.p) && c.w.includes(s)); };
  function text(S, B) {
    const P = plan(S), L = [(B.ttl || P.j.title) + `, ${P.days.length} days in Chamba, Himachal Pradesh`];
    if (P.dest) L.push('Destination: ' + DEST[P.dest].name);
    if (B.co) L.push('Prepared by ' + B.co);
    L.push(P.j.promise, '', `Group: ${S.pax} guests, ${LENS[S.lens]}, ${MONTHS[S.month]}`, 'Pace: ' + P.j.pace, '');
    P.days.forEach(d => { L.push(`Day ${d.num}, ${d.valley}: ${d.h}`); d.slots.forEach(s => L.push(`  ${SL[s.s]}: ${s.t}${s.orig ? '' : ' (changed)'}`)); L.push('  Tonight: ' + d.stayT); if (d.check) L.push('  To confirm: ' + d.check); L.push(''); });
    if (B.price) L.push(B.price); if (B.credit) L.push('Ground partner: NotOnMap, Chamba');
    return L.join('\n');
  }
  const flags = (c, S) => {
    const f = [];
    if (c.ss && !c.ss.has(+S.month)) f.push('Not offered in ' + MONTHS[S.month]);
    if ((S.lens === 'family' || S.lens === 'school') && +S.age < c.age) f.push('From age ' + c.age);
    if (c.eff === 3) f.push('Active, effort 3 of 3');
    return f;
  };
  const nights = days => { const vn = {}; days.slice(0, -1).forEach(d => { const v = valleyName(d.valley); vn[v] = (vn[v] || 0) + 1; }); return vn; };
  const hostOf = u => { u = String(u || '').trim(); if (!u) return ''; try { return new URL(/^https?:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const lum = h => { const n = parseInt(h.slice(1), 16), f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(n >> 16 & 255) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); };
  const onC = h => lum(h) > .3 ? '#14120f' : '#ffffff';

  function encode(S, B) {
    const o = { s: { ...S }, b: { ...B } };
    const bytes = new TextEncoder().encode(JSON.stringify(o));
    let bin = ''; bytes.forEach(x => bin += String.fromCharCode(x));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(hash) {
    const m = /[#&]p=([A-Za-z0-9_-]+)/.exec(hash || ''); if (!m || m[1].length > 24000) return null;
    try {
      const bin = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
      const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
      return { S: cleanS(o.s || {}), B: cleanB(o.b || {}) };
    } catch { return null; }
  }
  window.Core = { DEST, options, text, goodFor, J, C, GOOD, MONTHS, PLACE, SL, LENS, esc, placesFor, valleyName, cleanS, cleanB, plan, flags, nights, hostOf, lum, onC, encode, decode, DEF_S, DEF_B };
})();
