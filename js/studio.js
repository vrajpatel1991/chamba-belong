(() => {
  const K = Core, { J, C, MONTHS, PLACE, SL, LENS, esc, plan, flags, nights, valleyName, hostOf, lum, onC } = K, $ = id => document.getElementById(id), PH = window.PHOTOS;
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('chamba.' + k)) || {}; } catch { return {}; } }, set(k, v) { try { localStorage.setItem('chamba.' + k, JSON.stringify(v)); } catch {} } };
  let S = K.cleanS(store.get('s')), rawB = store.get('b'), B = { ...K.cleanB(rawB), em: String(rawB.em || '').slice(0, 90), phone: String(rawB.phone || '').slice(0, 26) }, small = store.get('logoSmall').v || '', OPEN = null, tm;
  const F = ['co', 'em', 'phone', 'addr', 'web', 'c1', 'c2', 'font', 'ttl', 'price'];
  $('dest').innerHTML = Object.entries(K.DEST).map(([k, v]) => `<option value="${k}">${esc(v.name)}: ${esc(v.note)}</option>`).join('');
  $('month').innerHTML = MONTHS.map((m, i) => `<option value="${i}">${m}</option>`).join('');
  $('lens').innerHTML = Object.entries(LENS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  $('jopts').innerHTML = J.map(j => `<button type="button" role="radio" data-k="${j.k}" title="${esc(j.promise)}"><img src="img/${j.hero}-s.webp?v=e6c8418" alt=""><span>${esc(j.reason)}</span></button>`).join('');
  F.forEach(k => $(k).value = B[k]); $('credit').checked = B.credit;
  const say = (t, bad) => ['st', 'st2'].forEach(i => { $(i).textContent = t; $(i).className = 'status' + (bad ? ' err' : ''); });
  const linkUrl = () => new URL('index.html', location.href).href.split('#')[0] + '#p=' + K.encode(S, { ...K.cleanB(B), logo: small });

  function preview() { clearTimeout(tm); tm = setTimeout(() => { const u = linkUrl(), f = $('pv'); $('open').href = u; if (!f.src) f.src = u; else try { f.contentWindow.location.replace(u); } catch { f.src = u; } }, 250); }
  function size() { const p = document.querySelector('.pv'), w = p.clientWidth, h = p.clientHeight, k = w / 1280; Object.assign($('pv').style, { width: '1280px', height: h / k + 'px', transform: `scale(${k})` }); }
  addEventListener('resize', size);

  function render() {
    const P = plan(S); let n = 0, fl = 0;
    document.querySelectorAll('#jopts button').forEach(b => b.setAttribute('aria-checked', b.dataset.k === S.j));
    ['len', 'dest', 'month', 'pax', 'lens', 'age'].forEach(k => $(k).value = S[k]); $('destwrap').hidden = S.len !== '3'; $('agewrap').hidden = !['family', 'school'].includes(S.lens);
    $('days').innerHTML = P.days.map(d => `<article class="dc"><img src="img/${d.ph}-s.webp?v=e6c8418" alt="" loading="lazy"><div><span class="v">Day ${d.num}, ${esc(d.valley)}</span><h3>${esc(d.h)}</h3>${d.slots.map(s => {
      if (!s.free) n++; const f = s.c ? flags(s.c, S) : []; fl += f.length;
      const opts = K.options(d, s.s);
      const meta = s.c ? `Led by ${esc(s.c.led)}, ${esc(s.c.len)}, ${esc(PLACE[s.c.p])}${f.length ? ` <span class="flag">${f.map(esc).join(', ')}</span>` : ''}${s.c.chk ? ` To confirm: ${esc(s.c.chk)}` : ''}` : '';
      const ctl = OPEN === s.sk ? `<select aria-label="Swap ${SL[s.s].toLowerCase()} of day ${d.num}" data-k="${s.sk}"><option value="">Keep as planned</option>${opts.map(c => `<option value="${c.id}"${s.c && s.c.id === c.id ? ' selected' : ''}>${esc(c.t)}, ${esc(c.len)}${flags(c, S).length ? ' (check)' : ''}</option>`).join('')}<option value="free"${s.free ? ' selected' : ''}>Free time</option></select>` : `<button class="tb" type="button" data-open="${s.sk}" aria-label="Swap ${SL[s.s].toLowerCase()} of day ${d.num}">Swap</button>`;
      return `<div class="slot${s.orig ? '' : ' sw'}"><b>${SL[s.s]}</b>${esc(s.t)} ${ctl}<span class="m">${meta}</span></div>`;
    }).join('')}<p class="v">Tonight: ${esc(d.stayT)}</p>${['family', 'school'].includes(S.lens) && d.kids ? `<p class="v">With children: ${esc(d.kids)}</p>` : ''}${d.check ? `<p class="v">To confirm: ${esc(d.check)}</p>` : ''}</div></article>`).join('');
    $('sum').textContent = `${P.days.length} days, ${S.pax} guests, ${MONTHS[S.month]}. ${Object.entries(nights(P.days)).map(([v, c]) => `${v}: ${c} night${c > 1 ? 's' : ''}`).join(', ')}. ${n} sessions${fl ? `, ${fl} to check for this month or age` : ''}.`;
    store.set('s', S); preview();
  }
  $('jopts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.j = b.dataset.k; render(); } });
  document.addEventListener('change', e => { const t = e.target; if (['len', 'dest', 'month', 'pax', 'lens', 'age'].includes(t.id)) { S = K.cleanS({ ...S, [t.id]: t.value }); render(); } else if (t.dataset.k && t.tagName === 'SELECT') { if (t.value) S.sw[t.dataset.k] = t.value; else delete S.sw[t.dataset.k]; OPEN = null; render(); document.querySelector(`[data-open="${t.dataset.k}"]`)?.focus(); } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { OPEN = b.dataset.open; render(); document.querySelector(`select[data-k="${OPEN}"]`)?.focus(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && OPEN) { const k = OPEN; OPEN = null; render(); document.querySelector(`[data-open="${k}"]`)?.focus(); } });
  $('reset').onclick = () => { S.sw = {}; OPEN = null; render(); };
  const saveB = () => { store.set('b', B); preview(); };
  $('brandF').addEventListener('input', e => { const t = e.target; if (t.id === 'logo') return; if (t.id === 'credit') B.credit = t.checked; else if (F.includes(t.id)) B[t.id] = t.value; saveB(); });

  /* logo: keep a PDF-size copy, plus a small copy that fits inside a link */
  $('logo').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; if (f.size > 3e6) return say('That logo is over 3 MB. Please use a smaller file.', 1);
    const url = URL.createObjectURL(f);
    try {
      const r = await PrintKit.readLogo(url); B.logo = r.logo; small = r.small;
      store.set('logoSmall', { v: small }); const pal = r.pal; if (pal) { [B.c1, B.c2] = pal; $('c1').value = B.c1; $('c2').value = B.c2; }
      saveB(); say(small ? 'Logo added. Colours were taken from it; change them if they are off.' : 'Logo added to the PDF. It is too detailed to fit in a link, so the page shows your company name.');
    } catch { say('We could not read that image. Try a PNG or JPG.', 1); } finally { URL.revokeObjectURL(url); }
  });

  const asText = () => K.text(S, B);
  async function copy(t, ok) { try { await navigator.clipboard.writeText(t); $('box').hidden = true; say(ok); } catch { $('box').hidden = false; $('box').value = t; $('box').select(); say('Copying was blocked. Select the text in the box and copy it.', 1); } }
  const ready = () => { const b = K.cleanB(B), miss = !B.co.trim() ? 'co' : !b.em ? 'em' : !hostOf(B.web) ? 'web' : ''; if (miss) { say('Add your company name, a valid work email and website first.', 1); $(miss).focus(); } return !miss; };
  $('link').onclick = () => ready() && copy(linkUrl(), 'Pitch link copied. Send it to your client.');
  $('wa').onclick = () => ready() && open('https://wa.me/?text=' + encodeURIComponent((B.ttl || plan(S).j.title) + '\n' + linkUrl()), '_blank', 'noopener');
  $('cp').onclick = () => copy(asText(), 'Itinerary copied.');
  $('ask').onclick = () => { const P = plan(S); copy(`To: info@notonmap.com\nSubject: Net rates for a ${P.days.length}-day Chamba departure\n\nHello NotOnMap team,\n\nWe are ${B.co || '(company)'} and would like net rates for this itinerary.\n\n${asText()}\n\nPlease reply to ${B.em || '(your email)'}.\n`, 'Request copied. Paste it into an email to info@notonmap.com or WhatsApp +91 95990 66404.'); };

  /* PDF and print */
  const pdf = () => window.makePDF(S, B);
  window.__pdf = pdf;
  const pdfReady = () => { const e = PrintKit.check(B); if (e) { say(e[1], 1); $(e[0]).focus(); } return !e; };
  const busy = on => document.querySelectorAll('.pdfb').forEach(x => x.disabled = on);
  $('dl').onclick = () => pdfReady() && PrintKit.save(S, B, say, busy);
  $('print').onclick = () => pdfReady() && PrintKit.print(S, B, say, busy);
  /* arriving from the tourist page with a customised itinerary: take the trip, keep this operator's own brand */
  function arrive() { const p = K.decode(location.hash); if (!p) return false; S = p.S; OPEN = null; history.replaceState(null, '', location.pathname); return true; }
  addEventListener('hashchange', () => { if (arrive()) render(); });
  if (arrive()) { say('Your customised itinerary is loaded. Add your brand, then print or download.'); setTimeout(() => $('h3').scrollIntoView(), 300); }
  size(); render();
})();
