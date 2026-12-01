(() => {
  const K = Core, $ = id => document.getElementById(id), esc = K.esc, PH = window.PHOTOS;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pitch = K.decode(location.hash), S = pitch ? pitch.S : K.cleanS({}), B = pitch ? pitch.B : null;
  const pic = k => `Pictured: ${PH[k].cap}. Photo: ${PH[k].by}`;

  /* ---- film ---- */
  const SC = [
    { img: 'peak', f: [.5, .45], mist: .8, h1: "Don't just visit. Belong.", p: 'Three valleys of Chamba, Himachal Pradesh, lived with the families who call them home.' },
    { img: 'cabin', f: [.6, .3], mist: .45, h: 'Most people stop at the meadow.', p: 'In season, 700 to 800 visitors a day reach Khajjiar, take the photo and drive back.' },
    { img: 'deodar_wall', f: [.5, .25], mist: .55, h: 'You keep walking.', p: 'One and a half to two and a half kilometres under the deodars, to a village no road reaches.' },
    { img: 'dawn', f: [.5, .6], mist: 1, r: 1, h: 'Wake at 2,100 metres.', p: 'Mystic Village. The sun comes up over Kalatop, the phone goes quiet, and the ridge is the best seat in the house.' },
    { img: 'shepherd_bw', f: [.5, .2], mist: .25, amp: .8, h: 'Here, the host is the hero.', p: 'Gaddi shepherd families open their homes by turns, so every household earns from your stay.' },
    { img: 'flock', f: [.5, .16], mist: .3, amp: .8, h: 'Go out with the herd.', p: 'Leave at first light with someone whose family has walked these ridges for generations.' },
    { img: 'lake', f: [.5, .4], mist: .35, r: 1, h: 'Then down to the water.', p: 'In Saal Valley you sleep in a house built on a water mill whose wooden wheel still grinds the village flour.' },
    { img: 'temple', f: [.5, .6], mist: .2, amp: .8, h: 'A thousand years, still in use.', p: "Chamba's Lakshmi Narayan temples, and the makers of its GI-tagged embroidered rumal." },
    { img: 'snowwalk', f: [.5, .22], mist: .3, snow: 1, r: 1, h: 'Snow remakes the walk in.', p: 'Many of the 35 experiences run all year. Days can shift with the weather, and the village decides what is safe.' },
    { img: 'kailash', f: [.5, .6], mist: .6, h: 'And a valley almost no one has met.', p: 'Dwat Mahadev: 21 village councils, its first homestays being readied. You come to listen.' },
  ];
  $('scenes').innerHTML = SC.map((s, i) => {
    const words = (s.h1 || s.h).split(' ').map(w => `<span class="w"><i>${esc(w)}</i></span>`).join(' '), t = s.h1 ? 'h1' : 'h2';
    return `<div class="sc${s.r ? ' right' : ''}" data-i="${i}"><${t}>${words}</${t}><p>${esc(s.p)}</p>${i ? '' : '<div class="acts"><a class="btn big" data-go="ways" href="#ways">Find your way in</a></div>'}</div>`;
  }).join('');
  const film = document.querySelector('.film'), stageEl = document.querySelector('.stage'), els = [...document.querySelectorAll('.sc')];
  film.style.height = SC.length * 135 + 'vh';
  const stage = Stage.create($('gl'), SC, { reduced: RM });
  stageEl.style.backgroundImage = `url(img/${SC[0].img}.webp)`;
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
  function place() { const r = svg.getBoundingClientRect(), o = svg.parentElement.getBoundingClientRect(); ST.forEach((s, i) => { const x = clamp(s[0] / 1400 * r.width, innerWidth < 760 ? 48 : 90, innerWidth - (innerWidth < 760 ? 48 : 90)); li[i].style.left = x + 'px'; li[i].style.top = (r.top - o.top + s[1] / 460 * r.height + (s[4] > 0 ? 26 : -18 - li[i].offsetHeight)) + 'px'; }); dot.setAttribute('transform', ''); }
  addEventListener('resize', place); place();
  const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

  /* ---- people ---- */
  const PEOPLE = [
    ['flutes', 'wide', 'The valley turns out to meet you', "Fairs here are for the people who live here. If one falls in your week, you are in the crowd."],
    ['gaddi_man', 'mid', 'Walk with a herder', 'Cattle out at first light, milking on the way home. Led by a villager who keeps the herd.'],
    ['procession', 'wide', 'Minjar, July or August', "Chamba's best-known fair fills the streets and the great lawn of the Chaugan."],
    ['dress', 'slim', 'Wear the Gaddi dress', 'Spend a morning in the household routine, chores included.'],
    ['carving', 'mid', 'Read the carved wood', 'Temples, Kathkuni walls and mud houses, with someone from here to explain them.'],
    ['dance', 'wide', 'Stay for the dancing', 'Folk songs at the fire, elders telling the stories their grandparents told them.'],
  ];
  $('strip').innerHTML = PEOPLE.map(p => `<figure class="pf ${p[1]}"><img src="img/${p[0]}.webp" alt="${esc(PH[p[0]].cap)}" loading="lazy"><figcaption><h3>${esc(p[2])}</h3><p>${esc(p[3])}</p></figcaption><small>${esc(pic(p[0]))}</small></figure>`).join('');
  const strip = $('strip'), pfs = [...strip.children];

  /* ---- ways + days ---- */
  $('panels').innerHTML = K.J.map(j => `<button class="pn" role="radio" data-k="${j.k}" aria-checked="false"><img src="img/${j.hero}.webp" alt="" loading="lazy"><div><b>${esc(j.reason)}</b><span>${esc(j.promise)}</span></div></button>`).join('');
  $('len').innerHTML = ['3', '5', '8'].map(n => `<button data-n="${n}">${n} days</button>`).join('');
  function days() {
    const P = K.plan(S);
    document.querySelectorAll('.pn').forEach(b => { const on = b.dataset.k === S.j; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('#len button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === S.len));
    $('daysT').textContent = (B && B.ttl) || P.j.title; $('daysP').textContent = `${P.days.length} days, ${P.days.length - 1} nights. ${P.j.pace}.${B && B.price ? ' ' + B.price : ''}`;
    $('reelDays').innerHTML = P.days.map(d => `<article class="dy"><img src="img/${d.ph}.webp" alt="" loading="lazy"><div class="dy-in"><span class="dy-n" aria-hidden="true">${d.num}</span><span class="v">Day ${d.num}, ${esc(d.valley)}</span><h3>${esc(d.h)}</h3><ul class="sl">${d.slots.map(s => `<li><b>${K.SL[s.s]}</b><span>${esc(s.t)}</span></li>`).join('')}<li><b>Tonight</b><span>${esc(d.stayT)}</span></li></ul>${d.leave ? `<p class="nt">${esc(d.leave)}</p>` : ''}${d.check ? `<p class="nt">To confirm: ${esc(d.check)}</p>` : ''}</div><small>${esc(pic(d.ph))}</small></article>`).join('');
    contact();
  }
  $('panels').addEventListener('click', e => { const b = e.target.closest('.pn'); if (b) { S = { ...S, j: b.dataset.k }; days(); } });
  $('panels').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = K.J.findIndex(j => j.k === S.j); S = { ...S, j: K.J[(i + d + K.J.length) % K.J.length].k }; days(); document.querySelector('.pn[aria-checked=true]').focus(); });
  $('len').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const y = $('days').offsetTop; S = { ...S, len: b.dataset.n }; days(); scrollTo({ top: y }); } });

  /* ---- operator branding ---- */
  function contact() {
    const P = K.plan(S), co = B && B.co, em = (B && B.em) || 'info@notonmap.com';
    const sub = encodeURIComponent(`Chamba, ${P.days.length} days: ${P.j.reason}`), body = encodeURIComponent(`Hello,\n\nWe would like to plan this trip: ${(B && B.ttl) || P.j.title}, ${P.days.length} days, ${K.MONTHS[S.month]}.\n\n`);
    $('cta').href = `mailto:${encodeURIComponent(em).replace('%40', '@')}?subject=${sub}&body=${body}`;
    $('cta').textContent = co ? `Plan this with ${co}` : 'Plan my trip';
    const host = B && K.hostOf(B.web);
    if (co && !host) $('cta2').hidden = true; else { $('cta2').hidden = false; $('cta2').textContent = host || 'WhatsApp NotOnMap'; $('cta2').href = host ? 'https://' + host : 'https://wa.me/919599066404'; $('cta2').rel = 'noopener'; }
    $('cta2').style.display = $('cta2').hidden ? 'none' : '';
    $('joinP').textContent = `${P.j.promise} Choose 3, 5 or 8 days.`;
  }
  function brand() {
    const r = document.documentElement.style;
    if (B) { r.setProperty('--a1', B.c1); r.setProperty('--on1', K.onC(B.c1)); r.setProperty('--a2', K.lum(B.c2) > .16 ? B.c2 : '#E0A23B'); r.setProperty('--hd', B.font === 'sans' ? 'Mukta, system-ui, sans-serif' : 'Rozha, Georgia, serif'); document.body.classList.toggle('sans', B.font === 'sans'); }
    const el = $('brand');
    if (B && (B.co || B.logo)) { el.textContent = ''; if (B.logo) { const i = new Image(); i.src = B.logo; i.alt = B.co || 'Logo'; el.append(i); } else el.textContent = B.co; document.title = (B.ttl || "Chamba: Don't just visit. Belong.") + (B.co ? ' | ' + B.co : ''); }
    $('fBrand').textContent = (B && B.co) || 'NotOnMap, Chamba';
    $('fNote').textContent = (B && B.co ? (B.credit ? 'Ground partner: NotOnMap, Chamba. ' : '') : '') + 'Draft offer, November 2026. Figures, names and travel times are being confirmed with the valleys.';
    if (B && B.co) document.querySelector('footer a[href="studio.html"]').style.display = 'none', document.querySelector('footer a[href^="mailto"]').style.display = B.credit ? '' : 'none';
  }
  $('good').innerHTML = K.GOOD.map(g => `<li>${esc(g)}</li>`).join('');
  addEventListener('hashchange', () => { const p = K.decode(location.hash); if (p) { ({ S, B } = p); brand(); days(); } });
  document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); $(a.dataset.go).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });

  /* ---- loop ---- */
  let prev = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    const t = target(); pos = RM || Math.abs(t - pos) > 1.6 ? t : pos + (t - pos) * (1 - Math.exp(-dt * 7));
    const fr = film.getBoundingClientRect();
    if (fr.bottom > 0) {
      if (stage) stage.draw(pos, now / 1000); else stageEl.style.backgroundImage = `url(img/${SC[Math.min(SC.length - 1, Math.floor(pos + .2))].img}.webp)`;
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
      ST.forEach((s, i) => li[i].classList.toggle('on', q.x >= s[0] - 12)); if (!RM) document.querySelector('.route-bg').style.transform = `translateX(${(rp - .5) * -5}%)`;
    }
    const pe = $('people'), pr = pe.getBoundingClientRect();
    if (pr.top < innerHeight && pr.bottom > 0) { const p = prog(pe), max = strip.scrollWidth - innerWidth; strip.style.transform = `translate3d(${-p * max}px,0,0)`; if (!RM) pfs.forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--x', clamp((r.left + r.width / 2 - innerWidth / 2) / innerWidth, -1, 1)); }); }
    $('top').classList.toggle('on', scrollY > innerHeight * .4);
    requestAnimationFrame(frame);
  }
  brand(); days(); requestAnimationFrame(frame);
  window.__film = { stage, SC, els };
})();
