"""Draws the three layers in the hero. Run from the repo root: python tools/hero-stack.py
It replaces everything between the stack markers in index.html."""
import re

CX, HW, HH, TH = 240, 220, 110, 22
TOP = {'team': 16, 'work': 181, 'erp': 300}


def n(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def pt(layer, a, b, z=0):
    return CX + (a - b) * HW, TOP[layer] + (a + b) * HH - z


def poly(points, cls=''):
    d = 'M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in points) + 'Z'
    return f'<path{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} d="{d}"/>'


def block(layer, a0, b0, a1, b1, z0, z1, cls=''):
    f = lambda a, b, z: pt(layer, a, b, z)
    c = lambda k: (k + ' ' + cls).strip()
    return (poly([f(a0, b1, z1), f(a1, b1, z1), f(a1, b1, z0), f(a0, b1, z0)], c('l'))
            + poly([f(a1, b0, z1), f(a1, b1, z1), f(a1, b1, z0), f(a1, b0, z0)], c('r'))
            + poly([f(a0, b0, z1), f(a1, b0, z1), f(a1, b1, z1), f(a0, b1, z1)], cls))


def plane(layer, a, b, z=0, turned=True):
    """transform that lays flat drawings on a layer, with the origin at (a, b)"""
    x, y = pt(layer, a, b, z)
    m = '.894 -.447 .894 .447' if turned else '.894 .447 -.894 .447'
    return f'matrix({m} {n(x)} {n(y)})'


def slab(layer, name):
    x, y = pt(layer, 0, 1)
    return (block(layer, 0, 0, 1, 1, -TH, 0)
            + f'<text class="name" transform="matrix(.894 .447 0 1 {n(x)} {n(y)})" x="14" y="15.5">{name}</text>')


# 1. the ERP, with the logos on the front tiles
LOGO = {(0, 2): ('sap.svg', 56, 27.7), (1, 2): ('netsuite.png', 58, 21.1), (2, 2): ('priority.svg', 60, 15),
        (2, 1): ('odoo.svg', 54, 17.2), (2, 0): ('salesforce.svg', 52, 36.4)}
m, cell, gap = .035, .31, .014
erp = slab('erp', 'Your ERP')
for i, j in sorted(((i, j) for i in range(3) for j in range(3)), key=sum):
    a0, b0 = m + i * cell, m + j * cell
    erp += block('erp', a0 + gap / 2, b0 + gap / 2, a0 + cell - gap / 2, b0 + cell - gap / 2, 0, 9)
    if (i, j) in LOGO:
        f, w, h = LOGO[i, j]
        erp += (f'<image href="images/logos/{f}" transform="{plane("erp", a0 + cell / 2, b0 + cell / 2, 9)}" '
                f'x="{n(-w / 2)}" y="{n(-h / 2)}" width="{n(w)}" height="{n(h)}"/>')

# 2. how the work runs: five things and the AI between them
NODES = {'Order': (.19, .81), 'Stock': (.49, .86), 'Plan': (.86, .86), 'Delivery': (.86, .49), 'Supplier': (.81, .19)}
HUB = (.6, .6)
work = slab('work', 'How the work really runs')
for name, (a, b) in NODES.items():
    (x1, y1), (x2, y2) = pt('work', a, b), pt('work', *HUB)
    work += f'<path class="wire{" late" if name == "Supplier" else ""}" d="M{n(x1)} {n(y1)}L{n(x2)} {n(y2)}"/>'
h = .118
items = [(sum(HUB), block('work', HUB[0] - .115, HUB[1] - .115, HUB[0] + .115, HUB[1] + .115, 0, 34, 'solid')
          + f'<text class="ai" transform="{plane("work", *HUB, 34)}" y="8">AI</text>')]
for name, (a, b) in NODES.items():
    items.append((a + b, block('work', a - h, b - h, a + h, b + h, 0, 11, 'late' if name == 'Supplier' else '')
                  + f'<text class="node{" late" if name == "Supplier" else ""}" transform="{plane("work", a, b, 11)}" y="4">{name}</text>'))
work += ''.join(s for _, s in sorted(items, key=lambda t: t[0]))

# 3. what the team gets: three small screens lying on the top layer
screen = lambda x, y, w, hh, body: f'<g transform="translate({x} {y})"><rect width="{w}" height="{hh}" rx="5"/><path d="M0 14H{w}"/>{body}</g>'
bars = ''.join(f'<rect class="{"hot" if i == 4 else "bar"}" x="{12 + i * 16}" y="{82 - v}" width="10" height="{v}"/>' for i, v in enumerate([26, 38, 32, 46, 58]))
rows = ''.join(f'<path class="{"warn" if i == 1 else ""}" d="M12 {28 + i * 15}H{[70, 84, 62, 76][i]}"/><circle class="{"warn" if i == 1 else ""}" cx="88" cy="{28 + i * 15}" r="3"/>' for i in range(4))
quote = ('<path d="M14 32H92M14 46H120M14 60H104"/><path class="strong" d="M14 78H58"/>'
         '<rect class="hot" x="146" y="56" width="50" height="26" rx="4"/><path class="check" d="M162 69l6 6 12-13"/>')
team = (slab('team', 'What your team gets')
        + f'<g class="screens" transform="{plane("team", 0, 1)}">' + screen(17, 17, 100, 92, bars) + screen(129, 17, 100, 92, rows) + screen(17, 127, 212, 98, quote) + '</g>')

# lines between the layers
links = ''
for x, sign in ((CX - HW, 'a'), (CX + HW, 'b')):
    for hi, lo in (('work', 'erp'), ('team', 'work')):
        y1, y2 = TOP[lo] + HH, TOP[hi] + HH + TH
        links += f'<path class="link" d="M{x} {y1}V{y2}"/><circle class="dot {sign}" cx="{x}" cy="{y1}" r="3.5" style="--y:{n(y2 - y1)}px"/>'

x, y = pt('work', NODES['Supplier'][0] + h, NODES['Supplier'][1] - h, 11)
svg = (f'<svg class="iso" viewBox="-6 6 540 540" aria-hidden="true">'
       f'<g class="layer">{erp}</g><g class="links">{links}</g><g class="layer">{work}</g>'
       f'<path class="lead-line late" d="M{n(x)} {n(y)}V238"/>'
       f'<g class="layer">{team}</g><path class="lead-line" d="M400 50V{n(TOP["team"] + 80)}"/></svg>')

html = f'''<!-- stack: drawn by tools/hero-stack.py -->
    <div class="stack" role="img" aria-label="Three layers. At the bottom your ERP: SAP, NetSuite, Priority, Odoo or Salesforce. In the middle, how the work really runs: orders, stock, plan, deliveries and suppliers, with AI between them. On top, what your team gets: a dashboard, alerts and drafts to approve.">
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
print('hero redrawn')
