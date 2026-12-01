/* Logo reading, checks, and print or download. Shared by the main page and the studio. */
window.PrintKit = (() => {
  const K = window.Core;
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = src; });
  const draw = (im, w, type, q) => { const W = im.naturalWidth || 600, H = im.naturalHeight || 200, k = Math.min(1, w / Math.max(W, H * 2)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL(type, q); };
  async function palette(src) {
    const im = await loadImg(src), c = document.createElement('canvas'); c.width = 64; c.height = Math.max(1, Math.round(64 * im.naturalHeight / im.naturalWidth)); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
    const px = x.getImageData(0, 0, c.width, c.height).data, bins = new Map();
    for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 200) continue; const [r, g, b] = px.slice(i, i + 3), mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mn > 232) continue; const k = (r >> 4) + '-' + (g >> 4) + '-' + (b >> 4), o = bins.get(k) || { n: 0, c: [0, 0, 0], sat: mx ? (mx - mn) / mx : 0 }; o.n++; [r, g, b].forEach((v, q) => o.c[q] += v); bins.set(k, o); }
    const L = [...bins.values()].map(o => ({ ...o, c: o.c.map(v => Math.round(v / o.n)) })); if (!L.length) return null;
    const col = L.filter(o => o.sat > .25).sort((a, b) => b.n * (b.sat + .2) - a.n * (a.sat + .2)), dk = [...L].sort((a, b) => b.n - a.n), far = p => o => Math.hypot(...o.c.map((v, i) => v - p[i])) > 90;
    const p = (col[0] || dk[0]).c, s = (col.find(far(p)) || dk.find(far(p)) || { c: [224, 162, 59] }).c, hex = a => '#' + a.map(v => v.toString(16).padStart(2, '0')).join(''); return [hex(p), hex(s)];
  }
  async function readLogo(url) {
    const im = await loadImg(url), logo = draw(im, 600, 'image/png'); let small = '';
    for (const w of [220, 160, 110, 80]) { const d = draw(im, w, 'image/webp', .8); if (d.length < 4200) { small = d; break; } }
    return { logo, small, pal: await palette(logo) };
  }
  function check(B) {
    const b = K.cleanB(B);
    if (!B.co.trim()) return ['co', 'Add your company name first.'];
    if (B.em.trim() && !b.em) return ['em', 'That email address does not look right.'];
    if (B.phone.trim() && !b.phone) return ['phone', 'That phone number does not look right. Use digits, spaces and +.'];
    if (B.web.trim() && !K.hostOf(B.web)) return ['web', 'That website address does not look right.'];
    if (!b.em && !b.phone) return ['phone', 'Add a phone number or an email, so clients can reach you.'];
    return null;
  }
  const script = src => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => no(new Error(src)); document.head.append(e); });
  async function tools() { if (!window.jspdf) await script('vendor/jspdf.umd.min.js'); if (!window.makePDF) await script('js/pdf.js'); }
  const fileName = (S, B) => (B.co.trim().replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') || 'Itinerary') + `_Chamba_${K.plan(S).days.length}_days.pdf`;
  async function build(S, B, say, busy, fn) { busy(true); say('Building your PDF. This takes a few seconds.'); try { await tools(); fn(await window.makePDF(S, B)); return true; } catch (e) { console.error(e); say('The PDF could not be built. Try again.', 1); return false; } finally { busy(false); } }
  const save = (S, B, say, busy) => build(S, B, say, busy, doc => { const n = fileName(S, B); doc.save(n); say('PDF saved: ' + n); });
  async function print(S, B, say, busy) {
    const w = window.open('', '_blank'); if (w) { w.document.title = 'Preparing your itinerary'; w.document.body.textContent = 'Preparing your itinerary...'; }
    const ok = await build(S, B, say, busy, doc => {
      if (!w || w.closed) { doc.save(fileName(S, B)); return say('Your browser blocked the print window, so the PDF was saved instead.'); }
      doc.autoPrint(); const u = URL.createObjectURL(doc.output('blob')); w.location.replace(u); setTimeout(() => URL.revokeObjectURL(u), 600000);
      say('Print window opened. Choose A4, and turn off margins for full-page photos.');
    });
    if (!ok && w) w.close();
  }
  return { readLogo, check, save, print };
})();
