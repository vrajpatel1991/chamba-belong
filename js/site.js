(() => {
  const K = Core, $ = id => document.getElementById(id), esc = K.esc, PH = window.PHOTOS;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pitch = K.decode(location.hash), S = pitch ? pitch.S : K.cleanS({}), B = pitch ? pitch.B : null;
  const pic = k => `Pictured: ${PH[k].cap}. Photo: ${PH[k].by}`;

  /* ---- film ---- */
  const SC = [
    { img: 'peak', f: [.5, .45], mist: .8, h1: B && B.co && !B.credit ? 'The Impact Expedition' : "NotOnMap's Impact Expedition", tag: "Don't just visit. Belong.", p: 'Three valleys of Chamba, Himachal Pradesh, lived with the families who call them home.' },
    { img: 'cabin', f: [.5, .55], fp: .36, mist: .45, h: 'Most people stop at the meadow.', p: 'In season, 700 to 800 visitors a day reach Khajjiar, take the photo and drive back.' },
    { img: 'deodar_wall', f: [.5, .7], fp: .74, mist: .55, h: 'You keep walking.', p: 'One and a half to two and a half kilometres under the deodars, to a village no road reaches.' },
    { img: 'dawn', f: [.5, .6], fp: .62, mist: 1, r: 1, h: 'Wake at 2,100 metres.', p: 'Mystic Village. The sun comes up over Kalatop, the phone goes quiet, and the ridge is the best seat in the house.' },
    { img: 'shepherd_bw', f: [.78, .5], fp: .74, mist: .25, amp: .8, h: 'Here, the host is the hero.', p: 'Gaddi shepherd families open their homes by turns, so every household earns from your stay.' },
    { img: 'flock', f: [.3, .45], fp: .5, mist: .3, amp: .8, h: 'Work the family fields.', p: 'Out with the herd at first light, then the harvest, with a family who has worked these ridges for generations.' },
    { img: 'lake', f: [.5, .5], fp: .25, mist: .35, r: 1, h: 'Then down to the water.', p: 'In Saal Valley you sleep in a house built on a water mill whose wooden wheel still grinds the village flour.' },
    { img: 'temple', f: [.5, .6], fp: .36, mist: .2, amp: .8, h: 'A thousand years, still in use.', p: "Chamba's Lakshmi Narayan temples, and the makers of its GI-tagged embroidered rumal." },
    { img: 'snowwalk', f: [.5, .5], fp: .65, mist: .3, snow: 1, r: 1, h: 'Snow remakes the walk in.', p: 'Many of the 35 experiences run all year. Days can shift with the weather, and the village decides what is safe.' },
    { img: 'kailash', f: [.5, .5], mist: .6, h: 'And a valley almost no one has met.', p: 'Dwat Mahadev: 21 village councils, its first homestays being readied. You come to listen.' },
  ];
  /* tall screens show about a third of each photo's width: aim that third at the subject (fp) */
  const tallQ = matchMedia('(orientation: portrait)'), aim = () => SC.forEach(s => { s.f0 ||= s.f; s.f = tallQ.matches && s.fp != null ? [s.fp, s.f0[1]] : s.f0; });
  aim(); tallQ.addEventListener('change', aim);
  $('scenes').innerHTML = SC.map((s, i) => {
    const words = (s.h1 || s.h).split(' ').map(w => `<span class="w"><i>${esc(w)}</i></span>`).join(' '), t = s.h1 ? 'h1' : 'h2';
    return `<div class="sc${s.r ? ' right' : ''}" data-i="${i}"><${t}>${words}</${t}>${s.tag ? `<p class="tag">${esc(s.tag)}</p>` : ''}<p>${esc(s.p)}</p>${i ? '' : '<div class="acts"><a class="btn big" data-go="ways" href="#ways">Find your way in</a></div>'}</div>`;
  }).join('');
  const film = document.querySelector('.film'), stageEl = document.querySelector('.stage'), els = [...document.querySelectorAll('.sc')];
  film.style.height = SC.length * 135 + 'vh';
  const stage = Stage.create($('gl'), SC, { reduced: RM });
  stageEl.style.backgroundImage = `url(img/${SC[0].img}.webp?v=e6c8418)`;
  if (!stage) $('gl').style.display = 'none';
  let pos = 0, lastPic = -1;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = t => 1 - (1 - t) ** 3;
  const target = () => { const r = film.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)) * (SC.length - .33); };

  /* ---- route ---- */
  const rl = $('rl'), L = rl.getTotalLength(), dot = $('dot'), svg = document.querySelector('.line');
  const ST = [[60, 250, 'Dalhousie', 'Arrive', 1], [240, 190, 'Khajjiar', '22 km, then on foot', 1], [430, 66, 'Mystic Village', 'about 2,100 m', -1], [640, 260, 'Chamba town', 'on the way', 1], [840, 380, 'Saal Valley', 'about 1,000 m', 1], [1115, 218, 'Dwat Mahadev', 'newly opening', -1], [1340, 330, 'Chamba town', 'Leave', 1]];
  $('stops').innerHTML = ST.map(s => `<li><b>${s[2]}</b><span>${s[3]}</span></li>`).join('');
  const li = [...$('stops').children]; svg.setAttribute('preserveAspectRatio', 'none');
  rl.setAttribute('vector-effect', 'non-scaling-stroke'); rl.style.strokeDasharray = L;
  /* phones: the line is drawn wider than the screen and pans with the dot, so the stops keep their room */
  const pans = () => innerWidth < 760, stopsEl = $('stops');
  function place() { const r = svg.getBoundingClientRect(), o = svg.parentElement.getBoundingClientRect(); ST.forEach((s, i) => { const x = pans() ? clamp(s[0] / 1400 * r.width, 66, r.width - 66) : clamp(s[0] / 1400 * r.width, 90, innerWidth - 90); li[i].style.left = x + 'px'; li[i].style.top = (r.top - o.top + s[1] / 460 * r.height + (s[4] > 0 ? 26 : -18 - li[i].offsetHeight)) + 'px'; }); dot.setAttribute('transform', ''); }
  addEventListener('resize', place); place();
  const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

  /* ---- people ---- */
  const PEOPLE = [
    ['flutes', 'wide', 'The valley turns out to meet you', "Fairs here are for the people who live here. If one falls in your week, you are in the crowd."],
    ['gaddi_man', 'mid', 'Sleep out on the ridge', 'A camp night on the high meadow, with a bonfire and folk songs, and the peaks at first light.'],
    ['procession', 'wide', 'Minjar, July or August', "Chamba's best-known fair fills the streets and the great lawn of the Chaugan."],
    ['dress', 'slim', 'Join the household', 'Spend a morning in the household routine, chores included.'],
    ['carving', 'mid', 'Read the carved wood', 'Temples, Kathkuni walls and mud houses, with someone from here to explain them.'],
    ['dance', 'wide', 'Stay for the dancing', 'Folk songs at the fire, elders telling the stories their grandparents told them.'],
  ];
  $('strip').innerHTML = PEOPLE.map(p => `<figure class="pf ${p[1]}"><img src="img/${p[0]}.webp?v=e6c8418" alt="${esc(PH[p[0]].cap)}" loading="lazy"><figcaption><h3>${esc(p[2])}</h3><p>${esc(p[3])}</p></figcaption><small>${esc(pic(p[0]))}</small></figure>`).join('');
  const strip = $('strip'), pfs = [...strip.children];

  /* ---- ways + days ---- */
  $('panels').innerHTML = K.J.map(j => `<button class="pn" role="radio" data-k="${j.k}" aria-checked="false"><img src="img/${j.hero}.webp?v=e6c8418" alt="" loading="lazy"><div><b>${esc(j.reason)}</b><span>${esc(j.promise)}</span></div></button>`).join('');
  $('len').innerHTML = ['3', '5', '8'].map(n => `<button data-n="${n}">${n} days</button>`).join('');
  $('month').innerHTML = K.MONTHS.map((m, i) => `<option value="${i}">${m}</option>`).join('');
  $('dests').innerHTML = Object.entries(K.DEST).map(([k, v]) => `<button type="button" data-k="${k}"><img src="img/${v.img}.webp?v=e6c8418" alt="" loading="lazy"><span><b>${esc(v.name)}</b>${esc(v.note)}</span><small>${esc(pic(v.img))}</small></button>`).join('');
  const slots = d => d.slots.map(s => `<li class="${s.orig ? '' : 'mine'}"><b>${K.SL[s.s]}</b><span>${esc(s.t)}${s.c ? `<em>Led by ${esc(s.c.led)}, ${esc(s.c.len)}${K.flags(s.c, S).map(f => '. ' + esc(f)).join('')}</em>` : ''}</span><button type="button" class="sw" data-sk="${s.sk}" aria-label="Swap the ${K.SL[s.s].toLowerCase()} of day ${d.num}">${s.orig ? 'Swap' : 'Change'}</button></li>`).join('') + `<li><b>Tonight</b><span>${esc(d.stayT)}</span></li>`;
  function head(P) {
    document.querySelectorAll('.pn').forEach(b => { const on = b.dataset.k === S.j; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('#len button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === S.len));
    document.querySelectorAll('#dests button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.dest));
    $('dests').hidden = S.len !== '3'; $('month').value = S.month;
    $('resetSw').hidden = !P.days.some(d => d.slots.some(s => !s.orig));
    $('daysT').textContent = (B && B.ttl) || P.j.title; $('daysP').textContent = `${P.days.length} days, ${P.days.length - 1} nights${P.dest ? ' in ' + (P.dest === 'dwat' ? 'Saal Valley and Dwat Mahadev' : K.DEST[P.dest].name) : ''}. ${P.j.pace}.${B && B.price ? ' ' + B.price : ''}`;
    $('good').innerHTML = K.goodFor(S).map(g => `<li>${esc(g)}</li>`).join('');
    $('toPrint').hidden = $('print').hidden = !!(B && B.co);
    const ch = P.days.reduce((n, d) => n + d.slots.filter(s => !s.orig).length, 0);
    $('prSum').textContent = `Ready to print: ${P.days.length} days${P.dest ? ', ' + K.DEST[P.dest].name : ''}, ${P.j.reason}, ${K.MONTHS[S.month]}${ch ? `, with your ${ch} swap${ch > 1 ? 's' : ''}` : ''}.`;
    contact();
  }
  function days() {
    const P = K.plan(S); head(P);
    $('reelDays').innerHTML = P.days.map(d => `<article class="dy" data-d="${d.num}"><img src="img/${d.ph}.webp?v=e6c8418" alt="" loading="lazy"><div class="dy-in"><span class="dy-n" aria-hidden="true">${d.num}</span><span class="v">Day ${d.num}, ${esc(d.valley)}</span><h3>${esc(d.h)}</h3><ul class="sl">${slots(d)}</ul>${d.leave ? `<p class="nt">${esc(d.leave)}</p>` : ''}${d.check ? `<p class="nt">To confirm: ${esc(d.check)}</p>` : ''}</div><small>${esc(pic(d.ph))}</small></article>`).join('');
  }
  /* refresh only the session lists, so the page does not jump after a swap */
  function sessions() { const P = K.plan(S); head(P); P.days.forEach(d => { document.querySelector(`.dy[data-d="${d.num}"] .sl`).innerHTML = slots(d); }); }
  const keepLink = () => history.replaceState(null, '', '#p=' + K.encode(S, B || { credit: true }));

  /* ---- swap a session ---- */
  let CUR = null;
  $('reelDays').addEventListener('click', e => {
    const b = e.target.closest('.sw'); if (!b) return; CUR = b.dataset.sk;
    const d = K.plan(S).days.find(x => x.slots.some(s => s.sk === CUR)), sl = d.slots.find(s => s.sk === CUR), opts = K.options(d, sl.s);
    $('swD').textContent = `Day ${d.num}, ${d.valley}`; $('swT').textContent = `Swap the ${K.SL[sl.s].toLowerCase()}`;
    const row = (v, t, m, on, warn) => `<button type="button" data-v="${v}" aria-pressed="${on}"><b>${esc(t)}</b><span>${esc(m)}</span>${warn ? `<i>${esc(warn)}</i>` : ''}</button>`;
    $('swO').innerHTML = row('', sl.was, 'As planned', sl.orig) + opts.map(c => row(c.id, c.t, `${c.d}. Led by ${c.led}. ${c.len}, ${K.PLACE[c.p]}.`, sl.c && sl.c.id === c.id, [...K.flags(c, S), c.chk ? 'To confirm: ' + c.chk : ''].filter(Boolean).join('. '))).join('') + row('free', 'Free time', 'Rest, or time with the host family', !!sl.free) + (opts.length ? '' : '<p>More sessions here are still being shaped with the valley.</p>');
    $('swap').showModal(); $('swO').scrollTop = 0;
  });
  $('swO').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const sw = { ...S.sw }; if (b.dataset.v) sw[CUR] = b.dataset.v; else delete sw[CUR];
    S = { ...S, sw }; $('swap').close(); sessions(); keepLink(); document.querySelector(`.sw[data-sk="${CUR}"]`)?.focus({ preventScroll: true });
  });
  $('swap').addEventListener('click', e => { if (e.target === $('swap')) $('swap').close(); });
  $('resetSw').addEventListener('click', () => { S = { ...S, sw: {} }; sessions(); keepLink(); });
  $('month').addEventListener('change', e => { S = { ...S, month: +e.target.value }; sessions(); keepLink(); });
  $('dests').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S = { ...S, dest: b.dataset.k }; days(); keepLink(); } });
  $('panels').addEventListener('click', e => { const b = e.target.closest('.pn'); if (b) { S = { ...S, j: b.dataset.k }; days(); keepLink(); } });
  $('panels').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = K.J.findIndex(j => j.k === S.j); S = { ...S, j: K.J[(i + d + K.J.length) % K.J.length].k }; days(); document.querySelector('.pn[aria-checked=true]').focus(); });
  $('len').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const y = $('days').offsetTop; S = { ...S, len: b.dataset.n }; days(); keepLink(); scrollTo({ top: y }); } });

  /* ---- operator branding ---- */
  function contact() {
    const P = K.plan(S), co = B && B.co, em = (B && B.em) || 'info@notonmap.com';
    const sub = encodeURIComponent(`Chamba, ${P.days.length} days: ${P.j.reason}`), body = encodeURIComponent(`Hello,\n\nWe would like to plan this trip:\n\n${K.text({ ...S }, B || { credit: true })}\n`);
    $('cta').href = `mailto:${encodeURIComponent(em).replace('%40', '@')}?subject=${sub}&body=${body}`;
    $('cta').textContent = co ? `Plan this with ${co}` : 'Plan my trip';
    const host = B && K.hostOf(B.web);
    if (co && !host) $('cta2').hidden = true; else { $('cta2').hidden = false; $('cta2').textContent = host || 'WhatsApp NotOnMap'; $('cta2').href = host ? 'https://' + host : 'https://wa.me/919599066404?text=' + body; $('cta2').rel = 'noopener'; }
    $('cta2').style.display = $('cta2').hidden ? 'none' : '';
    $('joinP').textContent = `${P.j.promise} Choose 3, 5 or 8 days.`;
  }
  function brand() {
    const r = document.documentElement.style;
    if (B) { r.setProperty('--a1', B.c1); r.setProperty('--on1', K.onC(B.c1)); r.setProperty('--a2', K.lum(B.c2) > .16 ? B.c2 : '#E0A23B'); r.setProperty('--hd', B.font === 'sans' ? 'Mukta, system-ui, sans-serif' : 'Rozha, Georgia, serif'); document.body.classList.toggle('sans', B.font === 'sans'); }
    const el = $('brand');
    if (B && (B.co || B.logo)) { el.textContent = ''; if (B.logo) { const i = new Image(); i.src = B.logo; i.alt = B.co || 'Logo'; el.append(i); } else el.textContent = B.co; document.title = (B.ttl || (B.credit ? "NotOnMap's Impact Expedition" : 'The Impact Expedition')) + (B.co ? ' | ' + B.co : ''); }
    const h = document.querySelector('.sc h1'); if (h) h.innerHTML = (B && B.co && !B.credit ? 'The Impact Expedition' : "NotOnMap's Impact Expedition").split(' ').map(w => `<span class="w"><i>${esc(w)}</i></span>`).join(' ');
    $('fBrand').textContent = (B && B.co) || 'NotOnMap, Chamba';
    $('fNote').textContent = (B && B.co ? (B.credit ? 'Ground partner: NotOnMap, Chamba. ' : '') : '') + 'Draft offer, November 2026. Figures, names and travel times are being confirmed with the valleys.';
    if (B && B.co && (B.phone || B.em)) $('fNote').textContent = [B.phone, B.em, B.addr].filter(Boolean).join(', ') + '. ' + $('fNote').textContent;
    if (B && B.co) document.querySelector('footer a[href="studio.html"]').style.display = 'none', document.querySelector('footer a[href^="mailto"]').style.display = B.credit ? '' : 'none';
  }
  addEventListener('hashchange', () => { const p = K.decode(location.hash); if (p) { ({ S, B } = p); brand(); days(); } });
  document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); $(a.dataset.go).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });

  /* ---- print, at the foot of the page ---- */
  const load = k => { try { return JSON.parse(localStorage.getItem('chamba.' + k)) || {}; } catch { return {}; } }, keep = (k, v) => { try { localStorage.setItem('chamba.' + k, JSON.stringify(v)); } catch {} };
  const raw = load('b'), PB = { ...K.cleanB(raw), em: String(raw.em || '').slice(0, 90), phone: String(raw.phone || '').slice(0, 26) }, PF = ['co', 'phone', 'em', 'web', 'addr', 'price', 'c1', 'c2'];
  const fill = () => { PF.forEach(k => $('p-' + k).value = PB[k]); $('p-credit').checked = PB.credit; $('prLogo').hidden = !PB.logo; if (PB.logo) $('prLogoI').src = PB.logo; };
  const tell = (t, bad) => { $('prS').textContent = t; $('prS').className = 'prs' + (bad ? ' err' : ''); }, wait = on => document.querySelectorAll('.prb').forEach(x => x.disabled = on);
  $('prF').addEventListener('input', e => { const k = e.target.id.slice(2); if (k === 'credit') PB.credit = e.target.checked; else if (PF.includes(k)) PB[k] = e.target.value; keep('b', PB); });
  $('p-logo').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; if (f.size > 3e6) return tell('That logo is over 3 MB. Please use a smaller file.', 1);
    const u = URL.createObjectURL(f);
    try { const r = await PrintKit.readLogo(u); PB.logo = r.logo; if (r.pal) [PB.c1, PB.c2] = r.pal; keep('b', PB); keep('logoSmall', { v: r.small }); fill(); tell('Logo added. Colours were taken from it; change them if they are off.'); }
    catch { tell('We could not read that image. Try a PNG or JPG.', 1); } finally { URL.revokeObjectURL(u); }
  });
  $('prLogoX').addEventListener('click', () => { PB.logo = ''; $('p-logo').value = ''; keep('b', PB); keep('logoSmall', { v: '' }); fill(); tell('Logo removed.'); });
  const okay = () => { const e = PrintKit.check(PB); if (e) { tell(e[1], 1); $('p-' + e[0]).focus(); } return !e; };
  $('prF').addEventListener('submit', e => { e.preventDefault(); if (okay()) PrintKit.print(S, { ...PB, ttl: '' }, tell, wait); });
  $('prDl').addEventListener('click', () => { if (okay()) PrintKit.save(S, { ...PB, ttl: '' }, tell, wait); });
  fill();

  /* ---- loop ---- */
  let prev = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    const t = target(); pos = RM || Math.abs(t - pos) > 1.6 ? t : pos + (t - pos) * (1 - Math.exp(-dt * 7));
    const fr = film.getBoundingClientRect();
    if (fr.bottom > 0) {
      if (stage && !$('gl').classList.contains('lost')) stage.draw(pos, now / 1000); else stageEl.style.backgroundImage = `url(img/${SC[Math.min(SC.length - 1, Math.floor(pos + .2))].img}.webp?v=e6c8418)`;
      els.forEach((el, i) => {
        const f = pos - i, a = i === 0 ? 1 : ease(clamp((f + .12) / .24)), z = 1 - clamp((f - .62) / .16);
        const o = f < -.12 || f > .8 ? 0 : Math.min(a, i === SC.length - 1 ? 1 : z);
        el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.setProperty('--in', RM ? 1 : a); el.style.transform = RM ? '' : `translateY(${(.3 - f) * 46}px)`;
      });
      const pi = Math.min(SC.length - 1, Math.floor(pos + .16)); if (pi !== lastPic) { lastPic = pi; $('pictured').textContent = pic(SC[pi].img); }
      $('reel').style.setProperty('--p', clamp(pos / (SC.length - .33)));
    }
    const route = $('route'), rp = clamp((prog(route) - .02) / .82), rr = route.getBoundingClientRect();
    if (rr.top < innerHeight && rr.bottom > 0) {
      rl.style.strokeDashoffset = L * (1 - rp); const q = rl.getPointAtLength(L * rp); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); svg.style.setProperty('--p', rp);
      const bx = svg.getBoundingClientRect(), k = (bx.width / 1400) / (bx.height / 460); dot.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${1 / k} 1) translate(${-q.x} ${-q.y})`);
      ST.forEach((s, i) => li[i].classList.toggle('on', q.x >= s[0] - 12));
      const tx = pans() ? clamp(innerWidth / 2 - q.x / 1400 * bx.width, innerWidth - bx.width, 0) : 0; svg.style.transform = stopsEl.style.transform = tx ? `translateX(${tx}px)` : ''; if (!RM) document.querySelector('.route-bg').style.transform = `translateX(${(rp - .5) * -5}%)`;
    }
    const pe = $('people'), pr = pe.getBoundingClientRect();
    if (pr.top < innerHeight && pr.bottom > 0) { const p = prog(pe), max = strip.scrollWidth - innerWidth; strip.style.transform = `translate3d(${-p * max}px,0,0)`; if (!RM) pfs.forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--x', clamp((r.left + r.width / 2 - innerWidth / 2) / innerWidth, -1, 1)); }); }
    $('top').classList.toggle('on', scrollY > innerHeight * .4);
    requestAnimationFrame(frame);
  }
  brand(); days(); requestAnimationFrame(frame);
  window.__film = { stage, SC, els };
})();
