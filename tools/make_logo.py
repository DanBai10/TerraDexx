"""Draws the TerraDexx logo and tab icon as crisp pixel-art SVGs (Python standard library only).

Run from the project folder:  python tools/make_logo.py
Writes:
  assets/logo.svg  the full logo: a paw-print planet over a ribbon with TERRA (green) and DEXX (orange)
  assets/icon.svg  the planet alone, for the browser tab and other small places

Both get a soft 3D look: a 2px shadow edge down-right and a little shine on the letters.
"""
import os

ASSETS = os.path.join(os.path.dirname(__file__), '..', 'assets')

INK = '#13263a'
OCEAN, OCEAN_D, OCEAN_L = '#3fa9d6', '#2a7fb3', '#a9def3'
LAND, LAND_D = '#7cc07a', '#4f8f4d'
SUN = '#f2a541'

FONT = {  # 3x5 pixel letters
    'T': ['###', '.#.', '.#.', '.#.', '.#.'],
    'E': ['###', '#..', '##.', '#..', '###'],
    'R': ['##.', '#.#', '##.', '#.#', '#.#'],
    'A': ['.#.', '#.#', '###', '#.#', '#.#'],
    'D': ['##.', '#.#', '#.#', '#.#', '##.'],
    'X': ['#.#', '#.#', '.#.', '#.#', '#.#'],
}


def mix(c, to, t):
    a = [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(to[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02x%02x%02x' % tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


class Grid:
    """A small grid of pixels; None is transparent."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = [[None] * w for _ in range(h)]

    def cells(self):
        for y in range(self.h):
            for x in range(self.w):
                yield x, y

    def fill(self, test, c, on=None):
        for x, y in self.cells():
            if test(x + 0.5, y + 0.5) and (on is None or self.px[y][x] in on):
                self.px[y][x] = c

    def rect(self, x, y, w, h, c):
        self.fill(lambda px, py: x <= px < x + w and y <= py < y + h, c)

    def ellipse(self, cx, cy, rx, ry, c, on=None):
        self.fill(lambda px, py: ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1, c, on)

    def stamp(self, src, ox, oy):
        for x, y in src.cells():
            if src.px[y][x] is not None:
                self.px[y + oy][x + ox] = src.px[y][x]

    def text(self, s, x, y, c):
        for ch in s:
            for dy, row in enumerate(FONT[ch]):
                for dx, bit in enumerate(row):
                    if bit == '#':
                        self.px[y + dy][x + dx] = c
            x += len(FONT[ch][0]) + 1

    def outline(self, col):
        """Adds a 1px outline around everything that isn't already the outline colour."""
        add = []
        for x, y in self.cells():
            if self.px[y][x] is None and any(
                    0 <= x + dx < self.w and 0 <= y + dy < self.h and self.px[y + dy][x + dx] not in (None, col)
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                add.append((x, y))
        for x, y in add:
            self.px[y][x] = col

    def svg(self, title):
        rects = []
        for y in range(self.h):
            x = 0
            while x < self.w:
                c, start = self.px[y][x], x
                while x < self.w and self.px[y][x] == c:
                    x += 1
                if c is not None:
                    rects.append(f'<rect x="{start}" y="{y}" width="{x - start}" height="1" fill="{c}"/>')
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w * 8}" '
                f'height="{self.h * 8}" shape-rendering="crispEdges"><title>{title}</title>{"".join(rects)}</svg>\n')


def text_width(s):
    return sum(len(FONT[ch][0]) for ch in s) + len(s) - 1


def planet():
    """24x24 planet whose land is a paw print (no outline yet)."""
    g = Grid(24, 24)
    cx = cy = 11.5
    r = 10.2
    g.fill(lambda x, y: (x - cx) ** 2 + (y - cy) ** 2 <= r * r, OCEAN)
    lit = lambda x, y: (x - cx - 3) ** 2 + (y - cy - 3) ** 2 <= (r + 1.5) ** 2  # noqa: E731
    g.fill(lambda x, y: not lit(x, y), OCEAN_D, on=[OCEAN])
    s = 1.25
    g.ellipse(11.5, 11.2 + 2.2 * s, 3.2 * s, 2.5 * s, LAND, on=[OCEAN, OCEAN_D])
    for dx, dy in ((-3.6, -1.2), (-1.3, -3.4), (1.3, -3.4), (3.6, -1.2)):
        g.ellipse(11.5 + dx * s, 11.2 + dy * s, 1.15 * s, 1.5 * s, LAND, on=[OCEAN, OCEAN_D])
    g.fill(lambda x, y: (x - 14.5) ** 2 + (y - 14.5) ** 2 > 11.7 ** 2, LAND_D, on=[LAND])
    return g


def full_logo():
    tw = text_width('TERRADEXX')
    rw, rh = tw + 4, 9  # ribbon: 1px border + 1px padding around 5px letters
    w = max(24, rw) + 2
    g = Grid(w, 28)
    g.stamp(planet(), (w - 24) // 2, 0)
    rx, ry = (w - rw) // 2, 18
    g.rect(rx, ry, rw, rh, INK)
    g.text('TERRA', rx + 2, ry + 2, LAND)
    g.text('DEXX', rx + 2 + text_width('TERRA') + 1, ry + 2, SUN)
    g.outline(INK)
    return g


def icon():
    g = planet()
    g.outline(INK)
    return g


def soft_3d(g, depth=2):
    """A shadow edge going down-right, a shine on the planet's top-left rim and on the bottom of letters' tops."""
    out = Grid(g.w + depth, g.h + depth)
    for k in range(depth, 0, -1):
        t = 0.55 + 0.1 * (depth - k)
        for x, y in g.cells():
            if g.px[y][x] is not None:
                out.px[y + k][x + k] = mix(g.px[y][x], '#000000', t)
    for x, y in g.cells():
        c = g.px[y][x]
        if c is None:
            continue
        out.px[y][x] = c
        above = g.px[y - 1][x] if y > 0 else None
        if c == OCEAN and above in (None, INK) and x < g.w // 2 + 2:
            out.px[y][x] = OCEAN_L
        if c in (LAND, SUN) and above == INK and y > g.h // 2:
            out.px[y][x] = mix(c, '#ffffff', 0.45)
    return out


if __name__ == '__main__':
    for name, grid, title in (('logo', full_logo(), 'TerraDexx'), ('icon', icon(), 'TerraDexx icon')):
        path = os.path.join(ASSETS, f'{name}.svg')
        with open(path, 'w', encoding='utf-8') as f:
            f.write(soft_3d(grid).svg(title))
        print('wrote', f'assets/{name}.svg')
