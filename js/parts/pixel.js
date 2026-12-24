// TerraDexx — tiny pixel-art rasteriser.
// Animals are drawn from simple shapes (ellipses, capsules, polygons) onto a
// low-resolution grid with no anti-aliasing, then get an automatic outline.
// The result is upscaled with nearest-neighbour so it stays crisp.

export class PixelGrid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.px = new Array(w * h).fill(null);
  }

  get(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.px[y * this.w + x];
  }

  set(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.px[y * this.w + x] = c;
  }

  // Paint every pixel whose centre passes `test`, inside a bounding box.
  // opts.on: only paint over pixels that already have this colour (or one of an array).
  fill(x0, y0, x1, y1, test, c, opts = {}) {
    const on = opts.on == null ? null : [].concat(opts.on);
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(this.w - 1, Math.ceil(x1)); y1 = Math.min(this.h - 1, Math.ceil(y1));
    if (opts.minY != null) y0 = Math.max(y0, opts.minY);
    if (opts.maxY != null) y1 = Math.min(y1, opts.maxY);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!test(x + 0.5, y + 0.5)) continue;
        if (on && !on.includes(this.px[y * this.w + x])) continue;
        this.px[y * this.w + x] = c;
      }
    }
    return this;
  }

  rect(x, y, w, h, c, opts) {
    return this.fill(x, y, x + w - 1, y + h - 1, () => true, c, opts);
  }

  ellipse(cx, cy, rx, ry, c, opts) {
    return this.fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1,
      (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c, opts);
  }

  circle(cx, cy, r, c, opts) {
    return this.ellipse(cx, cy, r, r, c, opts);
  }

  // A thick line with round ends whose radius can taper from r0 to r1.
  capsule(x0, y0, x1, y1, r0, c, r1 = r0, opts) {
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1;
    const r = Math.max(r0, r1);
    return this.fill(Math.min(x0, x1) - r - 1, Math.min(y0, y1) - r - 1,
      Math.max(x0, x1) + r + 1, Math.max(y0, y1) + r + 1, (x, y) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len2;
        t = Math.max(0, Math.min(1, t));
        const px = x0 + dx * t, py = y0 + dy * t;
        const rad = r0 + (r1 - r0) * t;
        return (x - px) ** 2 + (y - py) ** 2 <= rad * rad;
      }, c, opts);
  }

  // A path of capsules through several points, tapering along its length.
  path(points, r0, r1, c, opts) {
    const n = points.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * (i / n), b = r0 + (r1 - r0) * ((i + 1) / n);
      this.capsule(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], a, c, b, opts);
    }
    return this;
  }

  poly(points, c, opts) {
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    return this.fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i], [xj, yj] = points[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, c, opts);
  }

  // Recolour pixels with a callback: fn(x, y, colour) -> new colour | undefined.
  map(fn) {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x;
        const c = this.px[i];
        if (c == null) continue;
        const n = fn(x, y, c);
        if (n !== undefined) this.px[i] = n;
      }
    }
    return this;
  }

  // Adds a dark outline around the silhouette, tinted from the neighbouring colour.
  outline(strength = 0.45) {
    const out = this.px.slice();
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.px[y * this.w + x] != null) continue;
        const n = this.get(x, y - 1) ?? this.get(x - 1, y) ?? this.get(x + 1, y) ?? this.get(x, y + 1);
        if (n != null) out[y * this.w + x] = shade(n, -strength);
      }
    }
    this.px = out;
    return this;
  }

  // Bounding box of the painted pixels.
  bounds() {
    let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.px[y * this.w + x] == null) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  toCanvas() {
    const cv = document.createElement('canvas');
    cv.width = this.w; cv.height = this.h;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.px.length; i++) {
      const c = this.px[i];
      if (c == null) continue;
      const [r, g, b] = hex(c);
      img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }
}

const hexCache = new Map();
export function hex(c) {
  let v = hexCache.get(c);
  if (!v) {
    const n = parseInt(c.slice(1), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    hexCache.set(c, v);
  }
  return v;
}

// Lighten (amt > 0) or darken (amt < 0) a hex colour.
export function shade(c, amt) {
  const [r, g, b] = hex(c);
  const f = v => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

// Draws a sprite canvas onto a context at an integer scale, optionally mirrored.
export function blit(ctx, sprite, x, y, scale = 1, flip = false) {
  ctx.imageSmoothingEnabled = false;
  const w = sprite.width * scale, h = sprite.height * scale;
  if (flip) {
    ctx.save();
    ctx.translate(Math.round(x + w), Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, 0, 0, w, h);
    ctx.restore();
  } else {
    ctx.drawImage(sprite, Math.round(x), Math.round(y), w, h);
  }
}
