// FORMA motion: custom cursor, magnetic buttons, parallax
(() => {
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (fine && !noMotion) {
    const d = document.createElement('div');
    d.id = 'cur-dot';
    const r = document.createElement('div');
    r.id = 'cur-ring';
    document.body.append(d, r);
    document.body.classList.add('cur-on');
    let mx = innerWidth / 2,
      my = innerHeight / 2,
      rx = mx,
      ry = my;
    addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      d.style.transform = `translate(${mx - 4}px,${my - 4}px)`;
    });
    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      r.style.transform = `translate(${rx - 19}px,${ry - 19}px)`;
      requestAnimationFrame(loop);
    })();
    const HOVERABLE = 'a, button, .card, .size-btn, .chip';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(HOVERABLE)) r.classList.add('big');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(HOVERABLE)) r.classList.remove('big');
    });
    document.addEventListener('mousemove', (e) => {
      const b = e.target.closest('.mag');
      document.querySelectorAll('.mag').forEach((m) => {
        if (m !== b) m.style.transform = '';
      });
      if (b) {
        const rc = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - rc.left - rc.width / 2) * 0.22}px,${(e.clientY - rc.top - rc.height / 2) * 0.22}px)`;
      }
    });
    const plx = [...document.querySelectorAll('[data-plx]')];
    if (plx.length) {
      let tick = false;
      const onScroll = () => {
        if (tick) return;
        tick = true;
        requestAnimationFrame(() => {
          const vh = innerHeight;
          plx.forEach((el) => {
            const rc = el.getBoundingClientRect();
            el.style.transform = `translateY(${((rc.top + rc.height / 2 - vh / 2) / vh) * -26}px)`;
          });
          tick = false;
        });
      };
      addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }
})();
