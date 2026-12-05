{
  const scene = document.getElementById('scene');
  const svg = document.getElementById('pond');
  const bubble = document.getElementById('bubble');
  const fly = document.getElementById('fly');
  const tongue = document.getElementById('tongue');
  const frogImg = document.getElementById('frogimg');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const draw = () => {
    const W = scene.clientWidth, H = scene.clientHeight;
    const P = Math.max(4, Math.round(H / 72));
    const C = Math.ceil(W / P), R = Math.ceil(H / P);
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const out = [];
    const r = (x, y, w, h, c) => out.push(`<rect x="${x * P}" y="${y * P}" width="${w * P}" height="${h * P}" class="${c}"/>`);
    const top = Math.round(R * 0.62);
    // stars (night only) and sun or moon
    for (let i = 0; i < C / 3; i++) r(Math.floor(rnd() * C), Math.floor(rnd() * top * 0.7), 1, 1, 'st');
    const sx = Math.round(C * 0.09), sy = Math.round(R * 0.2), sr = 6;
    for (let dy = -sr; dy <= sr; dy++) { const h = Math.floor(Math.sqrt(sr * sr - dy * dy) + 0.3); r(sx - h, sy + dy, h * 2 + 1, 1, 'sun'); }
    // clouds
    [[0.25, 0.12], [0.42, 0.26], [0.92, 0.36]].forEach(([fx, fy]) => {
      const x = Math.round(C * fx), y = Math.round(R * fy);
      r(x - 5, y, 11, 2, 'cl'); r(x - 3, y - 1, 6, 1, 'cl'); r(x - 1, y - 2, 4, 1, 'cl'); r(x + 3, y - 1, 3, 1, 'cl');
    });
    // far hills and the near bank
    for (let x = 0; x < C; x++) {
      const hh = Math.round(4 + 3 * Math.sin(x / 9) + 2 * Math.sin(x / 4.3 + 1));
      r(x, top - hh - 3, 1, hh + 3, 'hl');
      const bh = 2 + (Math.sin(x / 2.7) > 0.6 ? 1 : 0);
      r(x, top - bh, 1, bh, 'bk');
      if (rnd() < 0.28) r(x, top - bh - 1, 1, 1, 'gr');
    }
    // water and ripples
    r(0, top, C, R - top, 'wt');
    for (let i = 0; i < C * (R - top) / 70; i++) r(Math.floor(rnd() * C), top + 2 + Math.floor(rnd() * (R - top - 2)), 2 + Math.floor(rnd() * 3), 1, 'rp');
    // lily pads, pixel by pixel
    const pad = (cx, cy, rx, ry, flower, notch) => {
      const inside = (dx, dy) => (dx / rx) ** 2 + (dy / ry) ** 2 <= 1 && !(notch && dy < 0 && dx >= 1 && dx <= 1 - dy * 1.6);
      for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
        if (!inside(dx, dy)) continue;
        const edge = !inside(dx + 1, dy) || !inside(dx - 1, dy) || !inside(dx, dy + 1) || !inside(dx, dy - 1);
        r(cx + dx, cy + dy, 1, 1, edge ? 'o' : dy < -ry * 0.25 ? 'ph' : 'p');
      }
      if (flower) { const fx = cx - Math.round(rx * 0.5), fy = cy - 1; r(fx - 1, fy, 3, 1, 'fl'); r(fx, fy - 1, 1, 3, 'fl'); r(fx, fy, 1, 1, 'fc'); }
    };
    [[0.12, 0.74, 8, 0], [0.22, 0.91, 11, 1], [0.8, 0.9, 10, 0], [0.91, 0.73, 7, 1], [0.03, 0.98, 11, 0], [0.98, 0.98, 10, 0]].forEach(([fx, fy, rx, f]) => pad(Math.round(C * fx), Math.round(R * fy), rx, Math.max(3, Math.round(rx * 0.34)), f, 0));
    const brx = Math.round(H * 0.47 / P);
    pad(Math.round(C / 2), Math.round(R * 0.85), brx, Math.max(3, Math.round(brx * 0.2)), 0);
    // reeds on both banks
    const reeds = (x0, dir) => { for (let i = 0; i < 5; i++) { const x = x0 + dir * i * 2, h = 9 + Math.floor(rnd() * 9); r(x, top - h + 2, 1, h, 'rd'); if (i % 2 === 0) r(x - 0, top - h - 1, 2, 3, 'ct'); } };
    reeds(2, 1); reeds(C - 3, -1);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = out.join('');
  };
  const pondObserver = new ResizeObserver(draw);
  pondObserver.observe(scene);

  const say = (text) => { bubble.textContent = text; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); };
  const quotes = [
    "I have a 3 o'clock. It's a fly.",
    'Per my last ribbit...',
    "Let's circle back. Around the pond.",
    'Synergy is two frogs on one lily pad.',
    'Q4 goal: more flies, fewer features.',
    "I'd love to chat, but I'm in back-to-back naps.",
    'Small apps. Big pond.',
    'Welcome to Aboba. My door is always open. I don\'t have a door.'
  ];
  const gulps = ['Delicious. Expensing that.', 'That counts as a business lunch.', 'Protein-led growth.', 'Fly acquired. Integration complete.', 'Mm. Synergy.'];
  let qi = 0, gi = 0, flies = 0, busy = false;
  document.getElementById('ceo').addEventListener('click', () => say(quotes[qi++ % quotes.length]));

  fly.addEventListener('click', () => {
    if (busy) return;
    busy = true;
    const s = scene.getBoundingClientRect(), f = fly.getBoundingClientRect(), m = frogImg.getBoundingClientRect();
    const mx = m.left + m.width * 0.5 - s.left, my = m.top + m.height * 0.6 - s.top;
    const tx = f.left + f.width / 2 - s.left, ty = f.top + f.height / 2 - s.top;
    const len = Math.hypot(tx - mx, ty - my), ang = Math.atan2(ty - my, tx - mx);
    const h = tongue.offsetHeight;
    Object.assign(tongue.style, { left: mx + 'px', top: my - h / 2 + 'px', width: len + 'px' });
    const eat = () => {
      fly.classList.add('gone');
      flies++;
      document.querySelectorAll('[data-flies]').forEach(el => el.textContent = flies);
      say(gulps[gi++ % gulps.length]);
    };
    if (reduce.matches) { eat(); } else {
      tongue.animate([{ transform: `rotate(${ang}rad) scaleX(0)` }, { transform: `rotate(${ang}rad) scaleX(1)`, offset: 0.5 }, { transform: `rotate(${ang}rad) scaleX(0)` }], { duration: 360, easing: 'ease-out' });
      setTimeout(eat, 180);
    }
    setTimeout(() => { busy = false; fly.classList.remove('gone'); fly.classList.add('back'); }, 1500);
  });
}
