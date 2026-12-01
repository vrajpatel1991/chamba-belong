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
  C.forEach(c => { c.ss = seasonSet(c.s); });
  const placesFor = v => /Dwat/.test(v) ? [] : /Saal/.test(v) ? ['CH', 'CT'] : /Mystic|Khajjiar/.test(v) ? ['MV'] : [];
  const valleyName = v => /Dwat/.test(v) ? 'Dwat Mahadev' : /Saal/.test(v) ? 'Saal Valley' : 'Khajjiar · Mystic Village';

  const DEF_S = { j: 'meet', len: '8', month: 9, pax: 6, lens: 'couple', age: 8, sw: {} };
  const DEF_B = { co: '', em: '', web: '', c1: '#A3372A', c2: '#E0A23B', font: 'serif', ttl: '', price: '', credit: true, logo: '' };

  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const clampInt = (v, lo, hi, d) => Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : d;
  function cleanS(x = {}) {
    const s = { ...DEF_S };
    if (J.some(j => j.k === x.j)) s.j = x.j;
    if (['3', '5', '8'].includes(String(x.len))) s.len = String(x.len);
    s.month = clampInt(x.month ?? s.month, 0, 11, s.month);
    s.pax = clampInt(x.pax ?? s.pax, 1, 60, s.pax);
    s.age = clampInt(x.age ?? s.age, 0, 17, s.age);
    if (Object.hasOwn(LENS, x.lens)) s.lens = x.lens;
    s.sw = {};
    if (x.sw && typeof x.sw === 'object') for (const [k, v] of Object.entries(x.sw).slice(0, 60))
      if (/^[a-z]+-\d[mae][358]$/.test(k) && (v === 'free' || C.some(c => String(c.id) === String(v)))) s.sw[k] = String(v);
    return s;
  }
  function cleanB(x = {}) {
    const b = { ...DEF_B };
    b.co = str(x.co, 60); b.ttl = str(x.ttl, 80); b.price = str(x.price, 60); b.web = str(x.web, 120);
    b.em = /^[^\s@<>"?&]+@[^\s@<>"?&]+\.[^\s@<>"?&]+$/.test(x.em || '') ? str(x.em, 90) : '';
    for (const k of ['c1', 'c2']) if (/^#[0-9a-f]{6}$/i.test(x[k] || '')) b[k] = x[k];
    b.font = x.font === 'sans' ? 'sans' : 'serif';
    b.credit = x.credit !== false;
    b.logo = /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x.logo || '') ? x.logo : '';
    return b;
  }
  function plan(S) {
    const j = J.find(x => x.k === S.j), idx = j.short[S.len], n = idx.length;
    return { j, days: idx.map((di, i) => {
      const d = j.days.find(x => x.n === di), last = i === n - 1;
      const out = { ...d, num: i + 1, key: S.j + '-' + di };
      out.slots = ['m', 'a', 'e'].map(s => {
        const sk = out.key + s + S.len, v = S.sw[sk];
        let t = d[s];
        if (last && s === 'e' && S.len !== '8') t = /Mystic|Khajjiar/.test(d.valley) ? 'Walk out to Khajjiar and drive 22 km to Dalhousie, or on to your train.' : 'Drive back to Chamba town for your onward journey.';
        if (v === 'free') return { s, sk, t: 'Free time', free: true };
        if (v) { const c = C.find(x => String(x.id) === String(v)); if (c) return { s, sk, t: c.t, c }; }
        return { s, sk, t, orig: true };
      });
      out.stayT = last ? 'Departure day' : d.stay;
      return out;
    }) };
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
  window.Core = { J, C, GOOD, MONTHS, PLACE, SL, LENS, esc, placesFor, valleyName, cleanS, cleanB, plan, flags, nights, hostOf, lum, onC, encode, decode, DEF_S, DEF_B };
})();
