(() => {
  const K = Core, { J, C, GOOD, MONTHS, PLACE, SL, LENS, esc, plan, flags, nights, valleyName, hostOf, lum, onC } = K, $ = id => document.getElementById(id), PH = window.PHOTOS;
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('chamba.' + k)) || {}; } catch { return {}; } }, set(k, v) { try { localStorage.setItem('chamba.' + k, JSON.stringify(v)); } catch {} } };
  let S = K.cleanS(store.get('s')), B = K.cleanB(store.get('b')), small = store.get('logoSmall').v || '', OPEN = null, tm;
  const F = ['co', 'em', 'web', 'c1', 'c2', 'font', 'ttl', 'price'];
  $('month').innerHTML = MONTHS.map((m, i) => `<option value="${i}">${m}</option>`).join('');
  $('lens').innerHTML = Object.entries(LENS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  $('jopts').innerHTML = J.map(j => `<button type="button" role="radio" data-k="${j.k}" title="${esc(j.promise)}"><img src="img/${j.hero}-s.webp" alt=""><span>${esc(j.reason)}</span></button>`).join('');
  F.forEach(k => $(k).value = B[k]); $('credit').checked = B.credit;
  const say = (t, bad) => { $('st').textContent = t; $('st').className = 'status' + (bad ? ' err' : ''); };
  const linkUrl = () => new URL('index.html', location.href).href.split('#')[0] + '#p=' + K.encode(S, { ...K.cleanB(B), logo: small });

  function preview() { clearTimeout(tm); tm = setTimeout(() => { const u = linkUrl(), f = $('pv'); $('open').href = u; if (!f.src) f.src = u; else try { f.contentWindow.location.replace(u); } catch { f.src = u; } }, 250); }
  function size() { const p = document.querySelector('.pv'), w = p.clientWidth, h = p.clientHeight, k = w / 1280; Object.assign($('pv').style, { width: '1280px', height: h / k + 'px', transform: `scale(${k})` }); }
  addEventListener('resize', size);

  function render() {
    const P = plan(S); let n = 0, fl = 0;
    document.querySelectorAll('#jopts button').forEach(b => b.setAttribute('aria-checked', b.dataset.k === S.j));
    ['len', 'month', 'pax', 'lens', 'age'].forEach(k => $(k).value = S[k]); $('agewrap').hidden = !['family', 'school'].includes(S.lens);
    $('days').innerHTML = P.days.map(d => `<article class="dc"><img src="img/${d.ph}-s.webp" alt="" loading="lazy"><div><span class="v">Day ${d.num}, ${esc(d.valley)}</span><h3>${esc(d.h)}</h3>${d.slots.map(s => {
      if (!s.free) n++; const f = s.c ? flags(s.c, S) : []; fl += f.length;
      const pl = s.s === 'm' && d.mp ? [d.mp] : K.placesFor(d.valley), opts = C.filter(c => pl.includes(c.p) && c.w.includes(s.s));
      const meta = s.c ? `Led by ${esc(s.c.led)}, ${esc(s.c.len)}, ${esc(PLACE[s.c.p])}${f.length ? ` <span class="flag">${f.map(esc).join(', ')}</span>` : ''}${s.c.chk ? ` To confirm: ${esc(s.c.chk)}` : ''}` : '';
      const ctl = OPEN === s.sk ? `<select aria-label="Swap ${SL[s.s].toLowerCase()} of day ${d.num}" data-k="${s.sk}"><option value="">Keep as planned</option>${opts.map(c => `<option value="${c.id}"${s.c && s.c.id === c.id ? ' selected' : ''}>${esc(c.t)}, ${esc(c.len)}${flags(c, S).length ? ' (check)' : ''}</option>`).join('')}<option value="free"${s.free ? ' selected' : ''}>Free time</option></select>` : `<button class="tb" type="button" data-open="${s.sk}" aria-label="Swap ${SL[s.s].toLowerCase()} of day ${d.num}">Swap</button>`;
      return `<div class="slot${s.orig ? '' : ' sw'}"><b>${SL[s.s]}</b>${esc(s.t)} ${ctl}<span class="m">${meta}</span></div>`;
    }).join('')}<p class="v">Tonight: ${esc(d.stayT)}</p>${['family', 'school'].includes(S.lens) && d.kids ? `<p class="v">With children: ${esc(d.kids)}</p>` : ''}${d.check ? `<p class="v">To confirm: ${esc(d.check)}</p>` : ''}</div></article>`).join('');
    $('sum').textContent = `${P.days.length} days, ${S.pax} guests, ${MONTHS[S.month]}. ${Object.entries(nights(P.days)).map(([v, c]) => `${v}: ${c} night${c > 1 ? 's' : ''}`).join(', ')}. ${n} sessions${fl ? `, ${fl} to check for this month or age` : ''}.`;
    store.set('s', S); preview();
  }
  $('jopts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.j = b.dataset.k; render(); } });
  document.addEventListener('change', e => { const t = e.target; if (['len', 'month', 'pax', 'lens', 'age'].includes(t.id)) { S = K.cleanS({ ...S, [t.id]: t.value }); render(); } else if (t.dataset.k && t.tagName === 'SELECT') { if (t.value) S.sw[t.dataset.k] = t.value; else delete S.sw[t.dataset.k]; OPEN = null; render(); document.querySelector(`[data-open="${t.dataset.k}"]`)?.focus(); } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { OPEN = b.dataset.open; render(); document.querySelector(`select[data-k="${OPEN}"]`)?.focus(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && OPEN) { const k = OPEN; OPEN = null; render(); document.querySelector(`[data-open="${k}"]`)?.focus(); } });
  $('reset').onclick = () => { S.sw = {}; OPEN = null; render(); };
  const saveB = () => { store.set('b', B); preview(); };
  $('brandF').addEventListener('input', e => { const t = e.target; if (t.id === 'logo') return; if (t.id === 'credit') B.credit = t.checked; else if (F.includes(t.id)) B[t.id] = t.value; saveB(); });

  /* logo: keep a PDF-size copy, plus a small copy that fits inside a link */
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
  $('logo').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; if (f.size > 3e6) return say('That logo is over 3 MB. Please use a smaller file.', 1);
    const url = URL.createObjectURL(f);
    try {
      const im = await loadImg(url); B.logo = draw(im, 600, 'image/png'); small = '';
      for (const w of [220, 160, 110, 80]) { const d = draw(im, w, 'image/webp', .8); if (d.length < 4200) { small = d; break; } }
      store.set('logoSmall', { v: small }); const pal = await palette(B.logo); if (pal) { [B.c1, B.c2] = pal; $('c1').value = B.c1; $('c2').value = B.c2; }
      saveB(); say(small ? 'Logo added. Colours were taken from it; change them if they are off.' : 'Logo added to the PDF. It is too detailed to fit in a link, so the page shows your company name.');
    } catch { say('We could not read that image. Try a PNG or JPG.', 1); } finally { URL.revokeObjectURL(url); }
  });

  const asText = () => { const P = plan(S), L = [(B.ttl || P.j.title) + `, ${P.days.length} days in Chamba, Himachal Pradesh`]; if (B.co) L.push('Prepared by ' + B.co); L.push(P.j.promise, '', `Group: ${S.pax} guests, ${LENS[S.lens]}, ${MONTHS[S.month]}`, 'Pace: ' + P.j.pace, ''); P.days.forEach(d => { L.push(`Day ${d.num}, ${d.valley}: ${d.h}`); d.slots.forEach(s => L.push(`  ${SL[s.s]}: ${s.t}`)); L.push('  Tonight: ' + d.stayT); if (d.check) L.push('  To confirm: ' + d.check); L.push(''); }); if (B.price) L.push(B.price); if (B.credit) L.push('Ground partner: NotOnMap, Chamba'); return L.join('\n'); };
  async function copy(t, ok) { try { await navigator.clipboard.writeText(t); $('box').hidden = true; say(ok); } catch { $('box').hidden = false; $('box').value = t; $('box').select(); say('Copying was blocked. Select the text in the box and copy it.', 1); } }
  const ready = () => { const b = K.cleanB(B), miss = !B.co.trim() ? 'co' : !b.em ? 'em' : !hostOf(B.web) ? 'web' : ''; if (miss) { say('Add your company name, a valid work email and website first.', 1); $(miss).focus(); } return !miss; };
  $('link').onclick = () => ready() && copy(linkUrl(), 'Pitch link copied. Send it to your client.');
  $('wa').onclick = () => ready() && open('https://wa.me/?text=' + encodeURIComponent((B.ttl || plan(S).j.title) + '\n' + linkUrl()), '_blank', 'noopener');
  $('cp').onclick = () => copy(asText(), 'Itinerary copied.');
  $('ask').onclick = () => { const P = plan(S); copy(`To: info@notonmap.com\nSubject: Net rates for a ${P.days.length}-day Chamba departure\n\nHello NotOnMap team,\n\nWe are ${B.co || '(company)'} and would like net rates for this itinerary.\n\n${asText()}\n\nPlease reply to ${B.em || '(your email)'}.\n`, 'Request copied. Paste it into an email to info@notonmap.com or WhatsApp +91 95990 66404.'); };

  /* PDF */
  const clean = s => String(s ?? '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[^\x00-\xFF]/g, '');
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  async function jpeg(k) { const im = await loadImg(`img/${k}.webp`), c = document.createElement('canvas'), q = Math.min(1, 1600 / im.naturalWidth); c.width = im.naturalWidth * q; c.height = im.naturalHeight * q; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return { d: c.toDataURL('image/jpeg', .8), w: c.width, h: c.height, k }; }
  function cover(doc, im, x, y, w, h) { const r = im.w / im.h, R = w / h, iw = r > R ? h * r : w, ih = r > R ? h : w / r, oy = /flock|snowwalk|shepherd|gaddi/.test(im.k) ? (h - ih) * .82 : (h - ih) / 2; doc.saveGraphicsState(); doc.rect(x, y, w, h, null); doc.clip(); doc.discardPath(); doc.addImage(im.d, 'JPEG', x + (w - iw) / 2, y + oy, iw, ih, im.k, 'FAST'); doc.restoreGraphicsState(); }
  async function pdf() {
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), P = plan(S), W = 210, H = 297, M = 16, b = K.cleanB(B), c1 = rgb(b.c1), c2 = rgb(b.c2), t1 = rgb(onC(b.c1)), HF = b.font === 'sans' ? 'helvetica' : 'times', co = clean(B.co), site = clean(hostOf(B.web)), used = new Set(), ink = () => doc.setTextColor(29, 29, 29), grey = () => doc.setTextColor(95, 95, 95);
    const font = (f, s, z) => { doc.setFont(f, s); doc.setFontSize(z); }; let pg = 1, y;
    const foot = () => { font('helvetica', 'normal', 8); grey(); doc.text(clean(`${co}  ${site}  ${b.em}`), M, H - 8); doc.text(String(pg), W - M, H - 8, { align: 'right' }); };
    const pic = async k => { used.add(k); return jpeg(k); };
    cover(doc, await pic(P.j.hero), 0, 0, W, 196); const hp = PH[P.j.hero]; doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 24, 'F');
    if (b.logo) { const im = await loadImg(b.logo); let h = 15, w = h * im.naturalWidth / im.naturalHeight; if (w > 70) { w = 70; h = w * im.naturalHeight / im.naturalWidth; } doc.addImage(b.logo, 'PNG', M, 12 - h / 2, w, h); } else { font(HF, 'bold', 15); ink(); doc.text(co, M, 15); }
    font('helvetica', 'normal', 9); grey(); doc.text(site, W - M, 14, { align: 'right' });
    doc.setFillColor(...c1); doc.rect(0, 194, W, 103, 'F'); doc.setFillColor(...c2); doc.rect(0, 192, W, 2.2, 'F'); doc.setTextColor(...t1); font('helvetica', 'normal', 7.5); doc.text(clean(`Pictured: ${hp.cap}. Photo: ${hp.by}, ${hp.lic}`), W - M, 291, { align: 'right' });
    font('helvetica', 'normal', 11); doc.text(`${P.days.length} days, ${P.days.length - 1} nights in Chamba, Himachal Pradesh`, M, 209); font(HF, 'bold', 29); const tl = doc.splitTextToSize(clean(B.ttl || P.j.title), W - 2 * M).slice(0, 3); doc.text(tl, M, 224); y = 224 + tl.length * 11.5; font('helvetica', 'normal', 12); const pl = doc.splitTextToSize(clean(P.j.promise), W - 2 * M); doc.text(pl, M, y); font('helvetica', 'normal', 10); doc.text(clean(`Prepared by ${co}${B.price ? '. ' + B.price : ''}${b.credit ? '. Ground partner: NotOnMap, Chamba' : ''}`), M, 284, { maxWidth: W - 2 * M });
    doc.addPage(); pg++; y = 24; font(HF, 'bold', 24); ink(); doc.text('The journey at a glance', M, y); y += 12;
    const rows = [['Group', `${S.pax} guests, ${LENS[S.lens]}`], ['Month', MONTHS[S.month]], ['Pace', P.j.pace], ['Nights', Object.entries(nights(P.days)).map(([v, c]) => `${v} ${c}`).join(', ')], ['Stays', P.j.stays], ['Arrive', 'Dalhousie, then 22 km to Khajjiar and the walk in to Mystic Village (1.5 to 2.5 km; a 4x4 carries bags)'], ['Leave', S.len === '3' ? 'Walk out to Khajjiar, 22 km from Dalhousie' : 'Chamba town. From Chaminoo, Pathankot station is 119 km and Gaggal airport (Kangra) 117 km'], ['Gives back', P.j.give.join(': ')]]; if (B.price) rows.unshift(['Price', B.price]);
    rows.forEach(([k, v]) => { font('helvetica', 'bold', 10); ink(); doc.text(k, M, y); font('helvetica', 'normal', 10); const l = doc.splitTextToSize(clean(v), W - 2 * M - 34); doc.text(l, M + 34, y); y += l.length * 4.8 + 4; });
    y += 4; font(HF, 'bold', 16); doc.text('Day by day', M, y); y += 8; P.days.forEach(d => { font('helvetica', 'bold', 10); ink(); doc.text(`${d.num}`, M, y); doc.text(clean(d.h), M + 8, y); y += 4.6; font('helvetica', 'normal', 9); grey(); doc.text(clean(d.valley), M + 8, y); y += 6.4; }); foot();
    for (const d of P.days) {
      doc.addPage(); pg++; cover(doc, await pic(d.ph), 0, 0, W, 150); doc.setFillColor(...c2); doc.rect(0, 150, W, 1.6, 'F'); font('helvetica', 'normal', 7.5); grey(); doc.text(clean(`Pictured: ${PH[d.ph].cap}. Photo: ${PH[d.ph].by}, ${PH[d.ph].lic}`), W - M, 156, { align: 'right' }); y = 164; font('helvetica', 'normal', 10.5); grey(); doc.text(clean(`Day ${d.num}, ${d.valley}`), M, y); y += 10; font(HF, 'bold', 22); ink(); const hl = doc.splitTextToSize(clean(d.h), W - 2 * M); doc.text(hl, M, y); y += hl.length * 8.6; font('helvetica', 'normal', 10.5); const st = doc.splitTextToSize(clean(d.story), W - 2 * M); doc.text(st, M, y); y += st.length * 5 + 6;
      const line = (k, v) => { if (!v) return; const l = doc.splitTextToSize(clean(v), W - 2 * M - 30); if (y + l.length * 4.8 > H - 16) { foot(); doc.addPage(); pg++; y = 24; } font('helvetica', 'bold', 10); ink(); doc.text(k, M, y); font('helvetica', 'normal', 10); doc.text(l, M + 30, y); y += l.length * 4.8 + 3; };
      d.slots.forEach(s => line(SL[s.s], s.t + (s.c ? ` (${s.c.len}, led by ${s.c.led})` : ''))); line('Tonight', d.stayT); line('You meet', (d.meet || []).join(', ')); if (['family', 'school'].includes(S.lens)) line('Children', d.kids); line('To confirm', d.check); foot();
    }
    doc.addPage(); pg++; y = 24; font(HF, 'bold', 22); ink(); doc.text('Good to know', M, y); y += 10; font('helvetica', 'normal', 10.5);
    [...GOOD, 'Hosts change by rotation, so names may differ on the day.', 'Some sessions depend on season and weather and may be swapped.'].forEach(n => { const l = doc.splitTextToSize(clean(n), W - 2 * M); doc.text(l, M, y); y += l.length * 5 + 3; });
    y += 5; font(HF, 'bold', 15); doc.text('Book this journey', M, y); y += 7; font('helvetica', 'normal', 10.5); [co, b.em, site].filter(Boolean).forEach(t => { doc.text(clean(t), M, y); y += 5.4; });
    y += 7; font(HF, 'bold', 12); doc.text('Photographs', M, y); y += 6; font('helvetica', 'normal', 8); grey(); [...used].forEach(k => { const q = PH[k], l = doc.splitTextToSize(clean(`${q.cap}. ${q.by}, ${q.lic} (${q.lu}). Source: ${decodeURI(q.src)}. Colour-graded and cropped.`), W - 2 * M); if (y + l.length * 3.6 > H - 16) { foot(); doc.addPage(); pg++; y = 24; font('helvetica', 'normal', 8); grey(); } doc.text(l, M, y); y += l.length * 3.6 + 2; });
    foot(); return doc;
  }
  window.__pdf = pdf;
  $('dl').onclick = async () => { if (!ready()) return; if (!window.jspdf) return say('The PDF tool did not load. Reload the page.', 1); $('dl').disabled = true; say('Building your PDF.'); try { const n = (B.co.trim().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '_') || 'Itinerary') + `_Chamba_${plan(S).days.length}_days.pdf`; (await pdf()).save(n); say('PDF saved: ' + n); } catch (e) { console.error(e); say('The PDF could not be built. Try again.', 1); } finally { $('dl').disabled = false; } };
  size(); render();
})();
