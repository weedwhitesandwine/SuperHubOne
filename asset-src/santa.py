"""Draw the Santa look's pictures into assets/looks/santa/ (run from the plugin folder; needs rsvg-convert):
its festive icons (the rest of its library is Minimal's), the hat for the clock and for the dial, the
string of fairy lights the recent pages hang from, the snow lying along the top of the clock card, and the
background (snowflakes over the whole screen) for the Manta and the Nomad. Greyscale only."""
import io, math, os, random, subprocess, sys
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/looks/santa'
os.makedirs(f'{OUT}/icons', exist_ok=True)


def png(svg: str, path: str, w: int, h: int):
    """Render an SVG to a greyscale PNG with transparency, w x h pixels."""
    raw = subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(h)], input=svg.encode(), capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(raw)).convert('RGBA').convert('LA')
    if im.getextrema()[1][0] == 255:
        im = im.convert('L')
    im.save(path, optimize=True)


# ---- icons: Lucide's style at Minimal's size and weight (24-unit box, 1.5 stroke, #202020, 160 px) ----
INK = '#202020'
ICONS = {
    # New note: a present
    'newnote': '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/>'
               '<path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    # Calendar: the 25th
    'calendar': '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'
                f'<text x="12" y="18.6" text-anchor="middle" font-size="7.4" font-family="Inter, Roboto, sans-serif" font-weight="600" fill="{INK}" stroke="none">25</text>',
    # To-do: the nice list, a scroll with ticks
    'todo': '<path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>'
            '<path d="m10 8 1 1 2-2M10 13l1 1 2-2M15 8h1.5M15 13h1.5"/>',
    # Favourites: a tree with a star on top
    'favourites': f'<path d="M12 1.6l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="{INK}"/><path d="M12 8l-5 6h3l-4 5h12l-4-5h3z"/><path d="M12 19v3"/>',
    # Keywords: a gift tag on its string
    'keywords': '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/>'
                '<circle cx="7.5" cy="7.5" r="1.2"/><path d="M6.6 6.6C4.5 4.5 3 6 1.5 3.5"/>',
    # Starred: a bauble with a star
    'starred': f'<path d="M12 2.5v2"/><rect x="10" y="4.5" width="4" height="2.6" rx=".6"/><circle cx="12" cy="14.5" r="7.4"/>'
               f'<path d="M12 10.8l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.3-2.3 1.3.5-2.5-1.8-1.7 2.5-.3z" fill="{INK}"/>',
    # Search: a snowflake under the glass
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 7.5v7M8 9.2l6 3.6M8 12.8l6-3.6" stroke-width="1.2"/>',
}
for name, body in ICONS.items():
    png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="{INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">{body}</svg>',
        f'{OUT}/icons/{name}.png', 160, 160)

# ---- the hat ----------------------------------------------------------------------------------
HAT = ('<path d="M18 72 C24 40 50 12 86 12 C104 12 112 28 108 50 L99 52 C98 38 90 31 81 35 C88 48 92 60 96 72 Z" fill="#666" stroke="#1a1a1a" stroke-width="2.6" stroke-linejoin="round"/>'
       '<path d="M40 40 C52 30 64 26 76 26" fill="none" stroke="#8a8a8a" stroke-width="2"/>'
       '<rect x="8" y="66" width="98" height="22" rx="11" fill="#fff" stroke="#1a1a1a" stroke-width="2.6"/>'
       '<g fill="#b4b4b4"><circle cx="24" cy="77" r="2"/><circle cx="38" cy="73" r="1.8"/><circle cx="52" cy="79" r="2"/><circle cx="66" cy="74" r="1.8"/><circle cx="80" cy="79" r="2"/><circle cx="93" cy="74" r="1.8"/></g>'
       '<circle cx="104" cy="56" r="11" fill="#fff" stroke="#1a1a1a" stroke-width="2.6"/>')
# On the clock's first digit: the hat's 118 x 96 box tipped 16 degrees, in a 158 x 136 picture (20 units of
# room all round). home.tsx places it from the time's font size: the box sits 26 left of and 50 above the
# time at 150 px.
png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 158 136"><g transform="rotate(-16 59 48)">{HAT}</g></svg>', f'{OUT}/hat-clock.png', 474, 408)
# On the dial's crown, in the dial's own units (230 across): x -10..240, y -110..40.
png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -110 250 150"><g transform="rotate(-10 100 4) translate(31.6 -88.4) scale(1.2)">{HAT}</g></svg>', f'{OUT}/hat-dial.png', 500, 300)

# ---- fairy lights: one gentle sag, 960 x 84 units; home.tsx hangs the pages on the same curve --------
# wire: M20,12 Q480,96 940,12, so at t (0..1): x = 20 + 920 t, y = 12 + 168 t (1 - t)
bulbs = []
for i in range(24):
    t = 0.02 + i * 0.0417
    x, y = 20 + 920 * t, 12 + 168 * t * (1 - t)
    lit = i % 2 == 0
    bulbs.append(f'<g transform="translate({x:.1f} {y - 1:.1f}) rotate({(i % 3 - 1) * 14})"><rect x="-2.5" y="0" width="5" height="5" rx="1" fill="#2a2a2a"/>'
                 f'<ellipse cx="0" cy="12" rx="4.25" ry="6.25" fill="{"#2a2a2a" if lit else "#fff"}" stroke="#2a2a2a" stroke-width="1.5"/></g>')
png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 84"><path d="M20 12 Q480 96 940 12" fill="none" stroke="#2a2a2a" stroke-width="2"/>{"".join(bulbs)}</svg>',
    f'{OUT}/lights.png', 1920, 168)

# ---- snow lying along the top of the clock card -------------------------------------------------------
def snowtop(W: float, path: str, R: float = 28, T: float = 24, H: float = 56, seed: int = 25):
    """A white drift of snow along the card's top edge, W device units wide (the card's width), H tall. The
    card's top border is at y = T. The drift's top is a row of rounded lumps (like the snow caps of the
    mockup), it follows the card's rounded corners a little way down and hangs a few drips over the edge.
    home.tsx draws it T above the card's top."""
    rnd = random.Random(seed)
    end = 6  # the drift ends this far in from each side, part way down the corner

    def border(x):
        d = min(x, W - x)
        return T + (R - math.sqrt(max(0.0, R * R - (R - d) ** 2)) if d < R else 0)

    def taper(x):
        return max(0.0, min(1.0, (min(x, W - x) - end) / 34))

    drips = [(rnd.uniform(0.06, 0.94) * W, rnd.uniform(5, 9), rnd.uniform(9, 14)) for _ in range(int(W / 110))]

    def hang(x):  # how far it hangs below the border
        return (2.5 + sum(depth * math.exp(-((x - cx) / wid) ** 2) for cx, depth, wid in drips)) * taper(x)

    # top: lumps 34 to 64 wide standing 4 to 8 tall on a base 5 above the border
    xs = [end]
    while xs[-1] < W - end - 40:
        xs.append(xs[-1] + rnd.uniform(34, 64))
    xs[-1] = W - end
    pts = [(x, border(x) - 5 * taper(x)) for x in xs]
    d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}'
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        c = math.hypot(x1 - x0, y1 - y0)
        h = rnd.uniform(4, 8) * min(taper(x0) + 0.35, taper(x1) + 0.35, 1)
        r = (c * c / 4 + h * h) / (2 * h)
        d += f' A{r:.1f},{r:.1f} 0 0 1 {x1:.1f},{y1:.1f}'
    bx = [end + (W - 2 * end) * k / 400 for k in range(401)]
    d += ' L' + ' '.join(f'{x:.1f},{border(x) + hang(x):.1f}' for x in reversed(bx)) + ' Z'
    png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {H}"><path d="{d}" fill="#fff" stroke="#9a9a9a" stroke-width="1.6" stroke-linejoin="round"/></svg>',
        path, round(W * 2), H * 2)


snowtop(932, f'{OUT}/snowtop-manta.png')
snowtop(690, f'{OUT}/snowtop-nomad.png')

# ---- background: snowflakes scattered over the whole screen (the card, buttons and pages hide those behind them)
FLAKE = '<g stroke="#bbbbbb" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M0 -10V10M-8.7 -5L8.7 5M-8.7 5L8.7 -5"/><path d="M-3 -8L0 -5L3 -8M-3 8L0 5L3 8"/></g>'


def background(W: int, H: int, path: str, seed: int = 12):
    """One flake in each cell of a loose grid, nudged about at random, sizes 8 to 15."""
    rnd = random.Random(seed)
    cell = 92
    flakes = []
    for r in range(math.ceil(H / cell)):
        for c in range(math.ceil(W / cell)):
            x = (c + rnd.uniform(0.15, 0.85)) * cell + (cell / 2 if r % 2 else 0) * 0.5
            y = (r + rnd.uniform(0.15, 0.85)) * cell
            if x < W - 6 and y < H - 6:
                s = rnd.uniform(8, 15)
                flakes.append(f'<g transform="translate({x:.1f} {y:.1f}) rotate({rnd.uniform(0, 30):.0f}) scale({s / 24:.3f})">{FLAKE}</g>')
    png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#fff"/>{"".join(flakes)}</svg>', path, W * 2, H * 2)


background(1024, 1365, f'{OUT}/bg-manta.png')
background(702, 936, f'{OUT}/bg-nomad.png')
print('santa pictures written')
