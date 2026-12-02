/* Short looping clip from the teaser film: picks the vertical cut on portrait phones, plays only while on screen. */
(() => {
  const v = document.getElementById('clipV'), btn = document.getElementById('clipP');
  if (!v) return;
  const tall = matchMedia('(orientation: portrait) and (max-width: 760px)').matches;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tall) { v.poster = v.dataset.tallPoster; document.getElementById('clipFull').href = 'film/chamba-vertical.mp4?v=e6c8418'; }
  v.src = tall ? v.dataset.tall : v.dataset.wide;

  let wanted = !RM, seen = false;
  const sync = () => { if (wanted && seen) v.play().catch(() => { wanted = false; label(); }); else v.pause(); label(); };
  const label = () => { btn.hidden = false; btn.textContent = wanted ? 'Pause clip' : 'Play clip'; };
  btn.addEventListener('click', () => { wanted = !wanted; sync(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: .25 }).observe(v);
  label();
})();
