// The interactive pixel savanna: animals wander, react to the cursor and can be clicked.
import { PixelGrid, blit } from './pixel.js';
import { frame } from './animals.js';

const W = 400, H = 190, HORIZON = 110;

const THEMES = {
  day: {
    sky: ['#62bde6', '#7fcbea', '#9fd8ee', '#c1e5ee', '#e2efe6', '#f6efd5'],
    hills: ['#a9c07a', '#8eab62'], ground: '#d9c068', ground2: '#cbb058', ground3: '#bda24c',
    tree: '#5f7134', trunk: '#6b4a2b', cloud: '#ffffff', sun: '#ffe27a', tint: null,
  },
  sunset: {
    sky: ['#3d3a7a', '#62468a', '#a35a8c', '#d8717f', '#f0956c', '#fbc477'],
    hills: ['#93606e', '#76505f'], ground: '#cf9d5c', ground2: '#bf8c50', ground3: '#ad7b45',
    tree: '#3e2c3c', trunk: '#3e2c3c', cloud: '#ffd2b5', sun: '#ffcf6b', tint: 'rgba(255,120,80,0.13)',
  },
  night: {
    sky: ['#070b24', '#0c1333', '#121b42', '#182450', '#1f2d5c', '#283968'],
    hills: ['#24343f', '#1d2b35'], ground: '#4a5747', ground2: '#424e3f', ground3: '#394436',
    tree: '#151e1c', trunk: '#151e1c', cloud: '#3a4670', moon: '#f3efd6', tint: 'rgba(15,25,75,0.42)',
  },
};

function acacia(theme) {
  const g = new PixelGrid(70, 52);
  g.capsule(35, 51, 33, 26, 2.2, theme.trunk, 1.6);
  g.capsule(33, 30, 22, 16, 1.4, theme.trunk, 1);
  g.capsule(34, 29, 46, 15, 1.4, theme.trunk, 1);
  g.ellipse(34, 12, 24, 5, theme.tree);
  g.ellipse(20, 11, 12, 4.5, theme.tree);
  g.ellipse(49, 11, 13, 4.5, theme.tree);
  g.ellipse(34, 9, 15, 3.5, theme.tree);
  g.outline(0.35);
  return g.toCanvas();
}

function cloud(theme, seed) {
  const g = new PixelGrid(48, 16);
  const blobs = [[10, 10, 8, 5], [22, 8, 10, 7], [34, 10, 9, 5], [26, 12, 16, 3.5]];
  for (const [x, y, rx, ry] of blobs) g.ellipse(x + (seed % 3), y, rx, ry, theme.cloud);
  return g.toCanvas();
}

function bush(theme) {
  const g = new PixelGrid(22, 10);
  g.ellipse(7, 6, 6, 4, theme.tree); g.ellipse(14, 5, 7, 4.5, theme.tree);
  g.outline(0.3);
  return g.toCanvas();
}

// Static background (sky gradient bands, hills, ground texture, trees) per theme.
function background(name) {
  const th = THEMES[name];
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const band = Math.ceil(HORIZON / th.sky.length);
  th.sky.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * band, W, band); });
  // dithered seams between bands
  for (let i = 1; i < th.sky.length; i++) {
    c.fillStyle = th.sky[i];
    for (let x = 0; x < W; x += 2) c.fillRect(x + (i % 2), i * band - 1, 1, 1);
  }
  const hill = (col, base, a, f, ph) => {
    c.fillStyle = col;
    for (let x = 0; x < W; x++) {
      const h = Math.round(base + a * Math.sin(x * f + ph) + a * 0.6 * Math.sin(x * f * 2.7 + ph * 2));
      c.fillRect(x, HORIZON - h, 1, h + 1);
    }
  };
  hill(th.hills[0], 14, 6, 0.018, 1.2);
  hill(th.hills[1], 7, 4, 0.031, 4.1);
  c.fillStyle = th.ground; c.fillRect(0, HORIZON, W, H - HORIZON);
  // ground texture: deterministic speckles and strips that get denser near the viewer
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) {
    const y = HORIZON + Math.floor(rnd() ** 0.7 * (H - HORIZON));
    const x = Math.floor(rnd() * W);
    c.fillStyle = rnd() < 0.5 ? th.ground2 : th.ground3;
    c.fillRect(x, y, 1 + Math.floor(rnd() * 3 * ((y - HORIZON) / 60 + 0.3)), 1);
  }
  const tree = acacia(th);
  blit(c, tree, 18, HORIZON - 44);
  blit(c, tree, 290, HORIZON - 40);
  const b = bush(th);
  blit(c, b, 120, HORIZON - 5); blit(c, b, 236, HORIZON - 4); blit(c, b, 370, HORIZON - 6);
  return cv;
}

function heart(c, x, y, col) {
  c.fillStyle = col;
  c.fillRect(x, y, 2, 1); c.fillRect(x + 3, y, 2, 1);
  c.fillRect(x - 1, y + 1, 7, 2);
  c.fillRect(x, y + 3, 5, 1); c.fillRect(x + 1, y + 4, 3, 1); c.fillRect(x + 2, y + 5, 1, 1);
}

export function createScene(canvas, animals, { onSelect, onHover } = {}) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let theme = 'day';
  const bgCache = {};
  const clouds = {};
  const getBg = n => (bgCache[n] ??= background(n));
  const getClouds = n => (clouds[n] ??= [cloud(THEMES[n], 0), cloud(THEMES[n], 1), cloud(THEMES[n], 2)]);

  const lanes = [126, 186, 150, 172, 136, 160, 180, 144];
  const actors = animals.map((a, i) => ({
    a,
    x: 20 + ((i * 97) % (W - 90)),
    y: lanes[i % lanes.length],
    dir: i % 2 ? -1 : 1,
    state: reduced ? 'idle' : (i % 3 ? 'walk' : 'idle'),
    timer: 2 + (i % 4),
    fi: i,
    blink: 0,
    nextBlink: 1 + Math.random() * 4,
    alert: 0,
  }));
  actors.sort((p, q) => p.y - q.y);

  const cloudPos = [[30, 14, 0.04], [190, 30, 0.025], [320, 8, 0.05]];
  const stars = Array.from({ length: 60 }, (_, i) => [(i * 73) % W, (i * 37) % (HORIZON - 30), i % 5]);
  const fireflies = Array.from({ length: 14 }, (_, i) => ({ x: (i * 53) % W, y: 120 + (i * 17) % 60, p: i }));
  const particles = [];
  let birds = null, birdTimer = 6;
  let mouse = null, hovered = null, time = 0, last = performance.now();

  const spriteBox = act => {
    const cv = frame(act.a, {});
    const b = cv.bounds;
    const hop = hopOffset(act);
    const x0 = act.dir < 0 ? act.x + (cv.width - 1 - b.x1) : act.x + b.x0;
    return { x: x0, y: act.y - cv.height + 1 + b.y0 + hop, w: b.w, h: b.h };
  };
  const hopOffset = act => (act.a.gait === 'hop' && act.state === 'walk')
    ? -Math.round(Math.sin(((act.fi % 8) / 8) * Math.PI) * 9) : 0;

  function pick(mx, my) {
    for (let i = actors.length - 1; i >= 0; i--) {
      const b = spriteBox(actors[i]);
      if (mx >= b.x - 2 && mx <= b.x + b.w + 2 && my >= b.y - 2 && my <= b.y + b.h + 2) return actors[i];
    }
    return null;
  }

  const toWorld = e => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
  };

  canvas.addEventListener('pointermove', e => {
    mouse = toWorld(e);
    const hit = pick(...mouse);
    if (hit !== hovered) {
      hovered = hit;
      canvas.style.cursor = hit ? 'pointer' : 'default';
      if (hit) hit.alert = 1.2;
    }
  });
  canvas.addEventListener('pointerleave', () => { mouse = null; hovered = null; onHover?.(null); });
  canvas.addEventListener('click', e => {
    const [mx, my] = toWorld(e);
    const hit = pick(mx, my);
    if (!hit) return;
    const b = spriteBox(hit);
    for (let i = 0; i < 6; i++) {
      particles.push({ x: b.x + b.w / 2 + (Math.random() - 0.5) * b.w * 0.6, y: b.y + 4, vy: -10 - Math.random() * 14, life: 1.2, delay: i * 0.06 });
    }
    setTimeout(() => onSelect?.(hit.a), 380);
  });

  function update(dt) {
    time += dt;
    for (const act of actors) {
      act.nextBlink -= dt;
      if (act.nextBlink < 0) { act.blink = 0.14; act.nextBlink = 2 + Math.random() * 4; }
      act.blink = Math.max(0, act.blink - dt);
      act.alert = Math.max(0, act.alert - dt);
      const fw = frame(act.a, {}).width;
      if (act === hovered && mouse) {
        act.dir = mouse[0] < act.x + fw / 2 ? -1 : 1;
        act.fi += dt * 2;
        continue;
      }
      act.timer -= dt;
      if (act.timer <= 0 && !reduced) {
        act.state = act.state === 'walk' ? 'idle' : 'walk';
        act.timer = act.state === 'walk' ? 4 + Math.random() * 6 : 2 + Math.random() * 3;
        if (act.state === 'walk' && Math.random() < 0.4) act.dir *= -1;
      }
      if (act.state === 'walk') {
        act.x += act.dir * act.a.speed * 60 * dt;
        act.fi += dt * (act.a.gait === 'hop' ? 7 : 8);
        if (act.x < -12 && act.dir < 0) act.dir = 1;
        if (act.x + fw > W + 12 && act.dir > 0) act.dir = -1;
      } else {
        act.fi += dt * 2.5;
      }
    }
    for (const p of particles) {
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.y += p.vy * dt; p.life -= dt;
    }
    for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
    if (!reduced) {
      birdTimer -= dt;
      if (!birds && birdTimer < 0) birds = { x: -20, y: 20 + Math.random() * 40, n: 3 + Math.floor(Math.random() * 3) };
      if (birds) { birds.x += 28 * dt; if (birds.x > W + 40) { birds = null; birdTimer = 10 + Math.random() * 12; } }
    }
    if (hovered) {
      const b = spriteBox(hovered);
      onHover?.(hovered.a, { x: (b.x + b.w / 2) / W, y: Math.max(0, b.y - 13) / H });
    }
  }

  function draw() {
    const th = THEMES[theme];
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(getBg(theme), 0, 0);
    if (theme === 'night') {
      for (const [x, y, k] of stars) {
        const on = (Math.sin(time * 2 + k * 7 + x) > -0.3);
        ctx.fillStyle = on ? '#fff6d8' : '#8890b8';
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.fillStyle = th.moon; ctx.fillRect(330, 14, 10, 10); ctx.fillRect(329, 16, 12, 6); ctx.fillRect(332, 13, 6, 12);
      ctx.fillStyle = THEMES.night.sky[0]; ctx.fillRect(335, 14, 6, 7);
    } else {
      const sy = theme === 'sunset' ? 76 : 16;
      ctx.fillStyle = th.sun;
      ctx.fillRect(342, sy, 14, 14); ctx.fillRect(340, sy + 3, 18, 8); ctx.fillRect(345, sy - 2, 8, 18);
    }
    const cl = getClouds(theme);
    cloudPos.forEach(([x0, y, v], i) => {
      const x = ((x0 + time * v * 60) % (W + 60)) - 50;
      ctx.globalAlpha = theme === 'night' ? 0.6 : 0.95;
      blit(ctx, cl[i], Math.round(x), y);
      ctx.globalAlpha = 1;
    });
    if (birds) {
      ctx.fillStyle = theme === 'night' ? '#0a0f22' : '#3b3340';
      for (let i = 0; i < birds.n; i++) {
        const bx = Math.round(birds.x - i * 9), by = Math.round(birds.y + Math.abs(i - 1) * 4);
        const flap = Math.sin(time * 10 + i) > 0 ? 1 : 0;
        ctx.fillRect(bx - 2, by - flap, 2, 1); ctx.fillRect(bx, by, 1, 1); ctx.fillRect(bx + 1, by - flap, 2, 1);
      }
    }
    for (const act of actors) {
      const moving = act.state === 'walk' && act !== hovered;
      const cv = frame(act.a, { moving, i: Math.floor(act.fi), blink: act.blink > 0 });
      const b = cv.bounds;
      const hop = moving ? hopOffset(act) : 0;
      // pixel shadow
      ctx.fillStyle = 'rgba(40,30,10,0.22)';
      const sw = Math.round(b.w * (hop ? 0.45 : 0.62));
      const cx = Math.round(act.dir < 0 ? act.x + cv.width - 1 - (b.x0 + b.x1) / 2 : act.x + (b.x0 + b.x1) / 2);
      ctx.fillRect(cx - sw / 2, act.y - 1, sw, 3); ctx.fillRect(cx - sw / 2 + 2, act.y + 2, sw - 4, 1);
      blit(ctx, cv, act.x, act.y - cv.height + 1 + hop, 1, act.dir < 0);
      if (act.alert > 0 && act === hovered) {
        const bx = spriteBox(act);
        const ax = Math.round(bx.x + bx.w / 2), ay = Math.round(bx.y - 10);
        ctx.fillStyle = '#2b2118'; ctx.fillRect(ax - 3, ay - 1, 7, 9);
        ctx.fillStyle = '#ffe27a'; ctx.fillRect(ax - 2, ay, 5, 7);
        ctx.fillStyle = '#2b2118'; ctx.fillRect(ax, ay + 1, 1, 3); ctx.fillRect(ax, ay + 5, 1, 1);
      }
    }
    if (th.tint) { ctx.fillStyle = th.tint; ctx.fillRect(0, 0, W, H); }
    if (theme === 'night') {
      for (const f of fireflies) {
        const x = Math.round(f.x + Math.sin(time * 0.7 + f.p) * 12), y = Math.round(f.y + Math.cos(time * 0.9 + f.p * 2) * 6);
        if (Math.sin(time * 3 + f.p * 5) > 0) { ctx.fillStyle = '#f9ef7a'; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const p of particles) {
      if (p.delay > 0) continue;
      ctx.globalAlpha = Math.min(1, p.life * 1.5);
      heart(ctx, Math.round(p.x), Math.round(p.y), '#e8475f');
      ctx.globalAlpha = 1;
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    if (canvas.isConnected) requestAnimationFrame(loop); // stop once the canvas is removed from the page
  }
  requestAnimationFrame(loop);

  return {
    setTheme(name) { if (THEMES[name]) theme = name; },
    get theme() { return theme; },
  };
}
