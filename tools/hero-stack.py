"""Draws the layers in the hero. Run from the repo root: python tools/hero-stack.py
It replaces everything between the stack markers in index.html.

From the bottom: the ERP (logos), the checks (dots), the work (eight objects around the AI),
and above them the tiles with what the team gets."""
import re

CX, HW, HH, TH = 280, 240, 120, 22
TOP = {'work': 204, 'checks': 266, 'erp': 382}
U = (HW ** 2 + HH ** 2) ** .5   # one step of 1 on a layer, in pixels along its edge


def n(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.').replace('-0', '0') if abs(v) < .05 else f'{v:.1f}'.rstrip('0').rstrip('.')


def attr(cls):
    return f' class="{cls.strip()}"' if cls.strip() else ''


def pt(layer, a, b, z=0):
    return CX + (a - b) * HW, TOP[layer] + (a + b) * HH - z


def poly(points, cls=''):
    return f'<path{attr(cls)} d="M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in points) + 'Z"/>'


def block(layer, a0, b0, a1, b1, z0, z1, cls=''):
    f = lambda a, b, z: pt(layer, a, b, z)
    return (poly([f(a0, b1, z1), f(a1, b1, z1), f(a1, b1, z0), f(a0, b1, z0)], 'l ' + cls)
            + poly([f(a1, b0, z1), f(a1, b1, z1), f(a1, b1, z0), f(a1, b0, z0)], 'r ' + cls)
            + poly([f(a0, b0, z1), f(a1, b0, z1), f(a1, b1, z1), f(a0, b1, z1)], cls))


LEFT, RIGHT, FLAT = '.894 .447 0 1', '.894 -.447 0 1', '.894 -.447 .894 .447'   # the two front sides and the top


def on(side, x, y):
    return f'matrix({side} {n(x)} {n(y)})'


def slab(layer, name, body=''):
    x, y = pt(layer, 0, 1)
    d = [pt(layer, 0, 1, -TH), pt(layer, 1, 1, -TH), pt(layer, 1, 0, -TH), pt(layer, 0, 0, -TH)]
    return (''.join(poly([(px, py + k) for px, py in d], 'shade') for k in (4, 8, 12)) + block(layer, 0, 0, 1, 1, -TH, 0)
            + f'<text class="name" transform="{on(LEFT, x, y)}" x="14" y="15.5">{name}</text>{body}')


# 1. the ERP, with the logos on the front tiles
LOGO = {(0, 2): ('sap.svg', 58, 28.7), (1, 2): ('netsuite.png', 62, 22.6), (2, 2): ('priority.svg', 66, 16.5),
        (2, 1): ('odoo.svg', 58, 18.5), (2, 0): ('salesforce.svg', 54, 37.8)}
m, cell, gap = .035, .31, .014
tiles = ''
for i, j in sorted(((i, j) for i in range(3) for j in range(3) if i + j > 1), key=sum):
    a0, b0 = m + i * cell, m + j * cell
    tiles += block('erp', a0 + gap / 2, b0 + gap / 2, a0 + cell - gap / 2, b0 + cell - gap / 2, 0, 9)
    if (i, j) in LOGO:
        f, w, h = LOGO[i, j]
        tiles += (f'<image href="images/logos/{f}" transform="{on(FLAT, *pt("erp", a0 + cell / 2, b0 + cell / 2, 9))}" '
                  f'x="{n(-w / 2)}" y="{n(-h / 2)}" width="{n(w)}" height="{n(h)}"/>')
erp = slab('erp', 'Your ERP', tiles)

# 2. the checks between the AI and the ERP: rows of dots, some of them passed. Only the two front edges are visible.
K, full, empty, hot = 22, '', '', ''
for i in range(K):
    for j in range(K):
        if max(i, j) < K - 4:
            continue
        x, y = pt('checks', .045 + i * .91 / (K - 1), .045 + j * .91 / (K - 1))
        oval = f'M{n(x - 4.4)} {n(y)}a4.4 2.2 0 1 0 8.8 0a4.4 2.2 0 1 0 -8.8 0'
        k = (i * 7 + j * 13 + i * j) % 11
        if k == 4:
            hot += oval
        elif k in (0, 2, 5, 7, 9):
            full += oval
        else:
            empty += oval
checks = slab('checks', 'Checks and approvals', f'<path class="dots" d="{empty}"/><path class="dots full" d="{full}"/><path class="dots hot" d="{hot}"/>')


# 3. how the work runs: line drawings of eight things around the AI
class Thing:
    """Draws around a point of the work layer. x runs to the right front, y to the left front, z up, all in pixels."""

    def __init__(self, a, b, cls=''):
        self.a, self.b, self.cls, self.s = a, b, cls, ''

    def at(self, x=0, y=0, z=0):
        return pt('work', self.a + x / U, self.b + y / U, z)

    def box(self, x0, x1, y0, y1, z0, z1, cls=''):
        self.s += block('work', self.a + x0 / U, self.b + y0 / U, self.a + x1 / U, self.b + y1 / U, z0, z1, cls)

    def tube(self, x, y, r, z0, z1, cls=''):
        (cx, c0), (_, c1), rx, ry = self.at(x, y, z0), self.at(x, y, z1), r * 1.265, r * .632
        self.s += (f'<path{attr("r " + cls)} d="M{n(cx - rx)} {n(c1)}V{n(c0)}a{n(rx)} {n(ry)} 0 0 0 {n(2 * rx)} 0V{n(c1)}Z"/>'
                   f'<ellipse{attr(cls)} cx="{n(cx)}" cy="{n(c1)}" rx="{n(rx)}" ry="{n(ry)}"/>')

    def flat(self, side, x, y, z, body):
        self.s += f'<g transform="{on(side, *self.at(x, y, z))}">{body}</g>'

    def done(self, name):
        x, y = self.at()
        c = self.cls
        return (f'<g class="thing {c}"><ellipse class="disc" cx="{n(x)}" cy="{n(y)}" rx="37" ry="18.5"/>{self.s}'
                f'<text class="node" x="{n(x)}" y="{n(y + 30)}">{name}</text></g>')


def order(t):
    for k in range(3):
        t.box(-15, 15, -12, 12, k * 5, k * 5 + 3)
    t.flat(FLAT, -15, 12, 13, '<path class="n" d="M5 7H19M5 13H15M5 19H19"/><path class="n key" d="M5 25H13"/>')


def stock(t):
    for x, y, z in ((-15, -15, 0), (1, -15, 0), (-15, 1, 0), (1, 1, 0), (-8, -8, 14)):
        t.box(x, x + 14, y, y + 14, z, z + 13, 'key' if z else '')
        t.flat(FLAT, x, y + 14, z + 13, '<path class="n" d="M0 7H14"/>')


def plan(t):
    t.box(-21, 21, -2, 2, 0, 36)
    t.flat(LEFT, -21, 2, 36, '<path class="n" d="M0 8H42M14 8V36M28 8V36"/><path class="ink" d="M4 13H18V17H4ZM22 27H37V31H22Z"/><path class="key" d="M11 20H30V24H11Z"/>')


def delivery(t):
    t.box(-19, 10, -9, 9, 5, 28)
    t.box(12, 25, -9, 9, 5, 20)
    t.flat(RIGHT, 25, 9, 20, '<path class="ink" d="M3 3H15V9H3Z"/>')
    t.flat(LEFT, -19, 9, 5, ''.join(f'<circle class="ink" cx="{x}" cy="0" r="4.2"/><circle cx="{x}" cy="0" r="1.500"/>' for x in (6, 16, 37)))


def supplier(t):
    t.box(-20, 6, -14, 12, 0, 17)
    t.tube(-12, -7, 3.2, 17, 48)
    t.tube(-1, -7, 3.2, 17, 41)
    t.box(8, 21, -14, 12, 0, 26)
    t.flat(LEFT, -20, 12, 17, '<path class="ink" d="M4 6H9V11H4ZM13 6H18V11H13Z"/>')
    t.flat(RIGHT, 21, 12, 26, '<path class="ink" d="M4 6H9V11H4ZM15 6H20V11H15ZM4 15H9V20H4ZM15 15H20V20H15Z"/>')


def purchase(t):
    t.box(-2, 2, -15, 15, 0, 38)
    t.flat(RIGHT, 2, 15, 38, '<path class="n" d="M5 7H17M5 13H25M5 18H25M5 23H19"/><circle class="key" cx="21" cy="30" r="4.500"/>')


def invoice(t):
    for x, y, h in ((-9, -9, 20), (9, -5, 12), (-2, 9, 8)):
        for z in range(0, h, 4):
            t.tube(x, y, 8, z, z + 4, 'key' if z + 4 >= h and h == 20 else '')


def production(t):
    t.tube(0, 0, 11, 0, 7)
    t.tube(0, 0, 5, 7, 16)
    x, y = t.at(0, 0, 16)
    arm = [(x, y - 3), (x - 12, y - 25), (x + 12, y - 33), (x + 19, y - 18)]
    d = 'M' + 'L'.join(f'{n(px)} {n(py)}' for px, py in arm)
    t.s += f'<path class="arm" d="{d}"/><path class="arm in" d="{d}"/>'
    t.s += ''.join(f'<circle{" class=" + chr(34) + "key" + chr(34) if i == 1 else ""} cx="{n(px)}" cy="{n(py)}" r="3.4"/>' for i, (px, py) in enumerate(arm[:3]))
    gx, gy = arm[3]
    t.s += f'<path class="n" d="M{n(gx - 4)} {n(gy + 7)}V{n(gy + 1)}H{n(gx + 4)}V{n(gy + 7)}"/>'


LO, MID, HI = .14, .5, .82
THINGS = [('Invoice', LO, LO, invoice), ('Production', LO, MID, production), ('Purchase', MID, LO, purchase),
          ('Order', LO, HI, order), ('Supplier', HI, LO, supplier), ('Stock', MID, HI, stock),
          ('Delivery', HI, MID, delivery), ('Plan', HI, HI, plan)]
POS = {name: (a, b) for name, a, b, _ in THINGS}


def wire(cls, *points):
    return f'<path class="wire {cls}" d="M' + 'L'.join('{} {}'.format(*map(n, pt('work', *p))) for p in points) + '"/>'


work = slab('work', 'How the work really runs')
work += wire('', (LO, LO), (HI, LO), (HI, HI), (LO, HI), (LO, LO)).replace('wire ', 'trace')
work += ''.join(wire('', POS[k], (MID, MID)) for k in ('Production', 'Purchase', 'Stock', 'Delivery'))
work += wire('late', POS['Supplier'], POS['Purchase'], (MID, MID))
r = .092
hub = block('work', MID - r - .03, MID - r - .03, MID + r + .03, MID + r + .03, 0, 4)
for k in range(5):
    o = MID - r + .02 + k * (2 * r - .04) / 4
    for p, q in (((MID + r + .03, o), (MID + r + .062, o)), ((o, MID + r + .03), (o, MID + r + .062))):
        (x1, y1), (x2, y2) = pt('work', *p, 2), pt('work', *q, 2)
        hub += f'<path class="pin" d="M{n(x1)} {n(y1)}L{n(x2)} {n(y2)}"/><ellipse class="pin-end" cx="{n(x2)}" cy="{n(y2)}" rx="2" ry="1.200"/>'
hub += block('work', MID - r, MID - r, MID + r, MID + r, 4, 28, 'solid') + f'<text class="ai" transform="{on(FLAT, *pt("work", MID, MID, 28))}" y="8">AI</text>'
parts = [(2 * MID, hub)]
for name, a, b, draw in THINGS:
    t = Thing(a, b, 'late' if name == 'Supplier' else '')
    draw(t)
    parts.append((a + b, t.done(name)))
things = ''.join(s for _, s in sorted(parts, key=lambda p: p[0]))

# 4. what the team gets: tiles in the air, each tied to the place it comes from
TW, TT = 66, 5


def tile(x, y, name, body):
    d = TW * .5
    face = lambda dy: f'M{n(x - TW)} {n(y + dy)}L{x} {n(y - d + dy)}L{x + TW} {n(y + dy)}L{x} {n(y + d + dy)}Z'
    return (f'<g class="tile"><path class="back" d="{face(-7)}"/>'
            f'<path class="l" d="M{x - TW} {y}L{x} {n(y + d)}v{TT}L{x - TW} {y + TT}Z"/><path class="r" d="M{x + TW} {y}L{x} {n(y + d)}v{TT}L{x + TW} {y + TT}Z"/><path d="{face(0)}"/>'
            f'<g transform="{on(FLAT, x - TW, y)}">{body}<text class="tag" x="68" y="67">{name}</text></g></g>')


bars = '<path class="n" d="M8 50H66"/>' + ''.join(f'<path class="{"key" if i == 4 else "pale"}" d="M{11 + i * 11} 50V{50 - v}h7V50Z"/>' for i, v in enumerate([16, 24, 20, 30, 38]))
table = '<path class="n" d="M8 10H66V50H8ZM8 20H66M8 30H66M8 40H66M27 10V50M46 10V50"/><path class="ink" d="M8 10H66V20H8Z"/><path class="key" d="M46 30H66V40H46Z"/>'
chat = '<path class="pale" d="M8 10H46V22H8Z"/><path class="key" d="M24 28H66V50H24Z"/><path class="white" d="M29 35H60M29 42H50"/>'
draft = '<path class="n" d="M8 12H40M8 20H58M8 28H50"/><path class="ink" d="M8 35H24V38H8Z"/><path class="key" d="M40 36H66V52H40Z"/><path class="white" d="M47 44l4 4 8-8"/>'
TILES = [('Dashboard', 68, 196, bars, 'Order'), ('Report', 142, 118, table, 'Production'), ('Answer', 231, 58, chat, 'Invoice'), ('Draft', 346, 116, draft, 'Purchase')]
air = cords = ''
for i, (name, x, y, body, home) in enumerate(TILES):
    hx, hy = pt('work', *POS[home])
    y0 = y + TW * .5 + TT
    cords += f'<path class="cord" d="M{x} {n(y0)}L{n(hx)} {n(hy - 12)}"/><circle class="dot" cx="{n(hx)}" cy="{n(hy - 12)}" r="3" style="--x:{n(x - hx)}px;--y:{n(y0 - hy + 12)}px;--d:{i * .25}s"/>'
    air += tile(x, y, name, body)


def person(x, y, *to):
    lines = ''.join(f'<path class="cord" d="M{x} {y}L{a} {b}"/>' for a, b in to)
    return (lines, f'<g class="who"><circle cx="{x}" cy="{y}" r="17"/><circle class="head" cx="{x}" cy="{y - 5}" r="4.500"/>'
                   f'<path class="head" d="M{x - 8} {y + 9}c0-11 16-11 16 0Z"/></g>')


(l1, p1), (l2, p2) = person(26, 112, (80, 117), (46, 180)), person(486, 116, (412, 116))

# lines between the layers
links = ''
for x in (CX - HW, CX + HW):
    for hi, lo in (('work', 'checks'), ('checks', 'erp')):
        links += f'<path class="link" d="M{x} {TOP[lo] + HH}V{TOP[hi] + HH + TH}"/>'

sx, sy = pt('work', *POS['Supplier'])
svg = (f'<svg class="iso" viewBox="0 0 560 650" aria-hidden="true">'
       f'<g class="layer">{erp}</g><g class="layer">{checks}</g><g class="links">{links}</g><g class="layer">{work}</g><g class="cords">{l1}{l2}{cords}</g><g class="things">{things}</g>'
       f'<path class="lead-line late" d="M{n(sx - 4.5)} {n(sy - 60)}V200"/>'
       f'<g class="air">{air}{p1}{p2}</g><path class="lead-line" d="M376 50V97"/></svg>')

html = f'''<!-- stack: drawn by tools/hero-stack.py -->
    <div class="stack" role="img" aria-label="Layers. At the bottom your ERP: SAP, NetSuite, Priority, Odoo or Salesforce. Above it, checks and approvals. Then how the work really runs: orders, production, purchases, invoices, stock, plan, deliveries and suppliers, with AI between them. On top, what your team gets: a dashboard, reports, answers and drafts to approve.">
      {svg}
      <p class="note"><i></i><b>Purchase order drafted</b> Waiting for your OK</p>
      <p class="note late"><i></i><b>Part is 10 days late</b> Two orders wait for it</p>
    </div>
    <!-- /stack -->'''

p = 'index.html'
s = open(p, encoding='utf-8', newline='').read()
crlf = '\r\n' in s
s = s.replace('\r\n', '\n')
s, found = re.subn(r'<!-- stack:.*?<!-- /stack -->', lambda _: html, s, flags=re.S)
assert found == 1, 'stack markers not found in index.html'
open(p, 'w', encoding='utf-8', newline='').write(s.replace('\n', '\r\n') if crlf else s)
print('hero redrawn,', len(html), 'characters')
