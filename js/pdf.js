/* Branded itinerary PDF: a full-page site photo behind every page, text in a faded box, operator details on every page. */
window.makePDF = async (S, rawB) => {
  const K = window.Core, PH = window.PHOTOS, { MONTHS, LENS, SL } = K, P = K.plan(S), b = K.cleanB(rawB);
  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), W = 210, H = 297, MX = 12, IN = 9, BW = W - 2 * MX, TW = BW - 2 * IN - 3, BAND = 17;
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const INK = [27, 23, 18], SOFT = [62, 54, 45], CREAM = [250, 246, 236], c1 = rgb(b.c1), c2 = rgb(b.c2);
  const cr = (x, y) => { const [a, z] = [Math.max(x, y), Math.min(x, y)]; return (a + .05) / (z + .05); };
  const HEADC = cr(K.lum(b.c1), K.lum('#d6d3ca')) >= 4.5 ? c1 : INK; /* worst case: the box over a black photo */

  /* fonts */
  const b64 = async u => { const r = await fetch(u); if (!r.ok) throw new Error('font ' + u); const a = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
  for (const [file, name, style] of [['rozha', 'Rozha', 'normal'], ['mukta', 'Mukta', 'normal'], ['mukta-bold', 'Mukta', 'bold']]) { doc.addFileToVFS(file + '.ttf', await b64(`fonts/${file}.ttf`)); doc.addFont(file + '.ttf', name, style); }
  const HF = b.font === 'sans' ? ['Mukta', 'bold'] : ['Rozha', 'normal'];
  const clean = s => String(s ?? '').replace(/₹\s*/g, 'INR ').replace(/\s+/g, ' ').replace(/[^\x20-\x7E\xA0-\xFF‘’“”–—…•]/g, '').trim();
  const foreign = s => /[^\x00-\xFF‘’“”–—…•₹]/.test(s || '');
  const font = (f, st, z, col) => { doc.setFont(f, st); doc.setFontSize(z); if (col) doc.setTextColor(...col); };
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = src; });
  /* names in Devanagari and other scripts are drawn by the browser, which can shape them */
  const textImg = (t, px, col) => { const c = document.createElement('canvas'); let x = c.getContext('2d'); const f = `600 ${px}px Mukta, "Noto Sans Devanagari", "Kohinoor Devanagari", sans-serif`; x.font = f; c.width = Math.ceil(x.measureText(t).width) + 8; c.height = Math.ceil(px * 1.5); x = c.getContext('2d'); x.font = f; x.fillStyle = `rgb(${col})`; x.textBaseline = 'middle'; x.fillText(t, 4, c.height / 2); return { d: c.toDataURL('image/png'), r: c.width / c.height }; };

  /* photos, cropped to the page */
  const FX = { cabin: [.82, .5], flock: [.5, .95], snowwalk: [.5, .8], shepherd_bw: [.7, .9], gaddi_man: [.42, .5], flutes: [.42, .5], procession: [.85, .5], dance: [.42, .5], dress: [.42, .5], temple: [.3, .5], town: [.42, .5], deodar_wall: [.5, .7] };
  const TOPBOX = new Set(['flock', 'cabin', 'snowwalk', 'deodar_wall']); /* subject sits low in these photos, so the box goes above it */
  const used = new Set(), cache = {};
  const bg = async k => { used.add(k); return cache[k] ||= await (async () => { const im = await loadImg(`img/${k}.webp`), [fx, fy] = FX[k] || [.5, .5], R = W / H; let w = im.naturalWidth, h = im.naturalHeight, sw = w, sh = h; if (w / h > R) sw = h * R; else sh = w / R; const c = document.createElement('canvas'); c.width = 1240; c.height = 1754; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, (w - sw) * fx, (h - sh) * fy, sw, sh, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8); })(); };

  /* logo, with a dark plate if the artwork is too pale for a light one */
  let logo = null;
  if (b.logo) { const im = await loadImg(b.logo), c = document.createElement('canvas'); c.width = 60; c.height = Math.max(1, Math.round(60 * im.naturalHeight / im.naturalWidth)); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); const px = x.getImageData(0, 0, c.width, c.height).data; let n = 0, l = 0, clear = 0; for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 60) { clear++; continue; } n++; l += (.2126 * px[i] + .7152 * px[i + 1] + .0722 * px[i + 2]) / 255; } logo = { d: b.logo, r: im.naturalWidth / im.naturalHeight, pale: clear > px.length / 4 * .08 && n && l / n > .8 }; }
  const fade = (o, fn) => { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: o })); fn(); doc.restoreGraphicsState(); };
  const box = (x, y, w, h, col = CREAM, o = .84) => fade(o, () => { doc.setFillColor(...col); doc.roundedRect(x, y, w, h, 2, 2, 'F'); });

  const site = K.hostOf(b.web), host = [b.phone, b.em, site].map(clean).filter(Boolean);
  function plate(big) {
    const h = big ? 24 : 14, mw = big ? 84 : 52, pad = big ? 6 : 3.5; let w, draw;
    if (logo) { let lh = h - 2 * pad + (big ? 2 : 1.5), lw = lh * logo.r; if (lw > mw) { lw = mw; lh = lw / logo.r; } w = lw + 2 * pad; draw = () => doc.addImage(logo.d, 'PNG', MX + pad, MX + (h - lh) / 2, lw, lh, 'logo', 'FAST'); }
    else if (foreign(b.co)) { const t = textImg(b.co, 90, INK); let lh = big ? 13 : 8, lw = lh * t.r; if (lw > mw) { lw = mw; lh = lw / t.r; } w = lw + 2 * pad; draw = () => doc.addImage(t.d, 'PNG', MX + pad, MX + (h - lh) / 2, lw, lh, 'coname', 'FAST'); }
    else { let z = big ? 20 : 12; font(...HF, z, INK); while (z > 7 && doc.getTextWidth(clean(b.co)) > 130) font(...HF, --z); w = doc.getTextWidth(clean(b.co)) + 2 * pad; draw = () => { font(...HF, z, INK); doc.text(clean(b.co), MX + pad, MX + h / 2, { baseline: 'middle' }); }; }
    box(MX, MX, w, h, logo && logo.pale ? INK : [255, 255, 255], logo && logo.pale ? .82 : .9); draw();
  }
  let page = 0;
  async function start(k, big) {
    if (page++) doc.addPage();
    doc.addImage(await bg(k), 'JPEG', 0, 0, W, H, 'bg-' + k, 'FAST'); plate(big);
    box(-3, H - BAND, W + 6, BAND + 4, CREAM, .86); doc.setFillColor(...c2); doc.rect(0, H - BAND, W, .9, 'F');
    font('Mukta', 'bold', 9, INK); let fx = MX; if (foreign(b.co)) { const t = textImg(b.co, 60, INK); let w = 5.2 * t.r, hh = 5.2; if (w > 60) { w = 60; hh = w / t.r; } doc.addImage(t.d, 'PNG', MX, H - BAND + 6 - hh / 2, w, hh, 'cofoot', 'FAST'); fx += w + 4; } const co = foreign(b.co) ? '' : clean(b.co), l = [co, ...host].filter(Boolean).join('   |   '); let z = 9; while (z > 6 && doc.getTextWidth(l) > W - fx - MX - 12) doc.setFontSize(z -= .5); doc.text(l, fx, H - BAND + 7.2); doc.setFontSize(9); doc.text(String(page), W - MX, H - BAND + 7.2, { align: 'right' });
    const q = PH[k]; font('Mukta', 'normal', 6.8, SOFT); doc.text(clean(`Pictured: ${q.cap}. Photo: ${q.by}, ${q.lic}${/CC BY/.test(q.lic) ? ', cropped and colour-graded' : ''}`), MX, H - BAND + 12.6);
  }

  /* blocks are measured first, so the box is exactly as tall as its text; long content flows to another page with the same photo */
  const lh = z => z * .3528 * 1.36;
  const B = {
    t: (s, z, o = {}) => { const f = o.head ? HF : ['Mukta', o.bold ? 'bold' : 'normal']; font(f[0], f[1], z); const k = o.head ? z * .3528 * 1.12 : lh(z), L = doc.splitTextToSize(clean(s), o.w || TW); return { h: L.length * k + (o.gap ?? 2.5), d: (x, y) => { font(f[0], f[1], z, o.col || INK); L.forEach((q, i) => doc.text(q, x, y + i * k + z * .3528 * .86)); } }; },
    title: (s, z, gap, col = HEADC) => { if (!foreign(s)) return B.t(s, z, { head: 1, col: HEADC, gap }); const im = textImg(s, 110, col); let h = z * .55, w = h * im.r; if (w > TW) { w = TW; h = w / im.r; } return { h: h + gap, d: (x, y) => doc.addImage(im.d, 'PNG', x, y, w, h, undefined, 'FAST') }; },
    row: (k, v, lw = 27) => { font('Mukta', 'normal', 10.5); const L = doc.splitTextToSize(clean(v), TW - lw), k1 = lh(10.5); return { h: L.length * k1 + 2.1, d: (x, y) => { font('Mukta', 'bold', 10.5, HEADC); doc.text(k, x, y + 3.3); font('Mukta', 'normal', 10.5, INK); L.forEach((q, i) => doc.text(q, x + lw, y + i * k1 + 3.3)); } }; },
    link: (s, z, url) => { const q = B.t(s, z, { bold: 1, gap: 1.6 }); return { h: q.h, d: (x, y) => { q.d(x, y); if (url) doc.link(x, y, TW, q.h, { url }); } }; },
    gap: h => ({ h, d() {} }),
  };
  async function panel(k, blocks, { big = false, top = 34 } = {}) {
    const max = H - BAND - 8 - top - 2 * IN; let i = 0;
    do {
      const part = []; let h = 0;
      while (i < blocks.length && (!part.length || h + blocks[i].h <= max)) { h += blocks[i].h; part.push(blocks[i++]); }
      await start(k, big && !page);
      const bh = h + 2 * IN - 2, y0 = TOPBOX.has(k) ? top : H - BAND - 8 - bh; box(MX, y0, BW, bh); doc.setFillColor(...c1); doc.rect(MX, y0 + 2, 2.2, bh - 4, 'F');
      let y = y0 + IN; part.forEach(q => { q.d(MX + IN + 3, y); y += q.h; });
    } while (i < blocks.length);
  }

  const contact = () => [b.phone && B.link('Phone: ' + b.phone, 12.5, 'tel:' + b.phone.replace(/[^\d+]/g, '')), b.em && B.link('Email: ' + b.em, 12.5, 'mailto:' + b.em), site && B.link('Web: ' + site, 12.5, 'https://' + site), b.addr && B.t(b.addr, 11, { gap: 1.5 })].filter(Boolean);
  const kids = ['family', 'school'].includes(S.lens), ttl = b.ttl || P.j.title, south = P.dest === 'saal' || P.dest === 'dwat';
  await panel(P.j.hero, [B.t(`${P.days.length} days, ${P.days.length - 1} nights in Chamba, Himachal Pradesh`, 12, { bold: 1, gap: 3 }), B.title(ttl, 33, 4), B.t(P.j.promise, 13, { gap: 4 }), ...(b.price ? [B.t(b.price, 14, { bold: 1, gap: 4 })] : []), ...(foreign(b.co) ? [B.t('Prepared by', 11, { bold: 1, gap: .5 }), B.title(b.co, 13, 1, INK)] : [B.t(`Prepared by ${b.co}`, 11, { bold: 1, gap: 1 })]), ...(b.credit ? [B.t('Ground partner: NotOnMap, Chamba', 10, { col: SOFT, gap: 1 })] : [])], { big: true, top: 60 });
  await panel('ridges', [B.title('The journey at a glance', 25, 5),
    ...[b.price && ['Price', b.price], P.dest && ['Destination', K.DEST[P.dest].name], ['Group', `${S.pax} guest${S.pax > 1 ? 's' : ''}, ${LENS[S.lens]}`], ['Month', MONTHS[S.month]], ['Pace', P.j.pace], ['Nights', Object.entries(K.nights(P.days)).map(([v, c]) => `${v} ${c}`).join(', ')], ['Stays', P.j.stays], ['Arrive', south ? 'Chamba town, 9 km from Chaminoo. From Chaminoo, Pathankot station is 119 km (about 6 hours) and Gaggal airport (Kangra) 117 km (about 4 hours)' : 'Dalhousie, then 22 km to Khajjiar and the walk in to Mystic Village (1.5 to 2.5 km; a 4x4 carries bags)'], ['Leave', P.dest === 'mystic' ? 'Walk out to Khajjiar, 22 km from Dalhousie' : 'Chamba town. From Chaminoo, Pathankot station is 119 km and Gaggal airport (Kangra) 117 km'], ['Gives back', P.j.give.join(': ')]].filter(Boolean).map(r => B.row(r[0], r[1])),
    B.gap(4), B.t('Day by day', 16, { head: 1, col: HEADC, gap: 2.5 }), ...P.days.map(d => B.row(`Day ${d.num}`, `${d.h} (${d.valley})`, 18))]);
  for (const d of P.days) {
    const changed = d.slots.some(s => !s.orig); /* the written story and hosts describe the original plan */
    await panel(d.ph, [B.t(`Day ${d.num}, ${d.valley}`, 11, { bold: 1, gap: 2 }), B.title(d.h, 25, 4), ...(changed ? [] : [B.t(d.story, 10.8, { gap: 4 })]),
      ...d.slots.map(s => B.row(SL[s.s], s.t + (s.c ? ` (${s.c.len}, led by ${s.c.led.replace(/^(A|The|Someone|Artists|Women) /, m => m.toLowerCase())})` : ''))), B.row('Tonight', d.stayT),
      ...(changed || !d.meet.length ? [] : [B.row('You meet', d.meet.join(', '))]), ...(kids && d.kids && !changed ? [B.row('Children', d.kids)] : []), ...d.slots.filter(s => s.c).flatMap(s => [...K.flags(s.c, S), s.c.chk ? 'To confirm: ' + s.c.chk : ''].filter(Boolean).map(f => B.row('Note', `${s.c.t}: ${f}`))), ...(d.check ? [B.row('To confirm', d.check)] : [])]);
  }
  await panel('town', [B.title('Good to know', 25, 5), ...[...K.goodFor(S), 'Hosts change by rotation, so names may differ on the day.', 'Some sessions depend on season and weather and may be swapped.', 'Figures, names and travel times are being confirmed with the valleys.'].map(g => B.t('• ' + g, 11.5, { gap: 3 }))]);
  used.add('night');
  await panel('night', [...(foreign(b.co) ? [B.title('Book with', 22, 2), B.title(b.co, 26, 4)] : [B.title(`Book with ${b.co}`, 28, 5)]), ...contact(), B.gap(4), ...(b.credit ? [B.t("Run on the ground by NotOnMap, ground partner of the Chamba district's Chalo Chamba campaign.", 10, { col: SOFT, gap: 4 })] : []), B.t('Photographs', 10, { bold: 1, gap: 1 }), ...[...used].map(k => { const q = PH[k]; let src = q.src; try { src = decodeURI(q.src); } catch {} return B.t(`${q.cap}. ${q.by}, ${q.lic} (${q.lu}). Source: ${src}.`, 6.6, { col: SOFT, gap: .7 }); }), B.t('Photographs are cropped and most are colour-graded. Adapted CC BY-SA photographs stay under the same licence.', 6.6, { col: SOFT, gap: 0 })]);
  doc.setProperties({ title: clean(ttl), author: clean(b.co) });
  return doc;
};
