import { h, ease } from './timeline.js';

// World land on a 4 degree grid, one hex bitmask per row (Natural Earth, public domain).
const LAND = 'aa03ff80000c07c0800,2c9e0ff0000217ffce00,fffb2b8f8007f3fffffffc,7fffe986080ffffffffffc,e3ffc300001d7fffffff20,40fff3c00089fffffff0c0,3ffbf001dffffffff800,3fff9000fffffffff000,3fff00007f9bffffe400,3ffe0001c7fdfffe8800,1ffe0000301fffff5800,ff80001fb3fffff0000,3800003ffffffff0000,1800003ffdf3ffe0000,1920007ffef0e700000,600007ffee0c390000,90007fff008180000,3e003fffc04208000,3f8000ff800020000,7f8000ff000274000,7ff000fe000111c00,3ff8007e000040a00,3ff0007f000001000,1ff000ff400007400,fe0007c40001fe00,fc0007c80003fe00,f80007c00003ff00,f80003800003df00,1e000000000000e00,1c000000000000004,18000000000000008,18000000000000000,10000000000000000'
  .split(',').map((row) => BigInt('0x' + row).toString(2).padStart(89, '0'));
const CELL = 6.2;
const place = (lon, lat) => [((lon + 168) / 4 + 0.5) * CELL, ((76 - lat) / 4 + 0.5) * CELL];

// Invented suppliers: [lon, lat, hit by the event]
const PINS = [[120, 31, 1], [114, 25, 1], [127, 36, 1], [103, 15, 0], [78, 20, 0], [35, 33, 0], [10, 50, 0], [22, 47, 0], [-4, 41, 0], [-84, 40, 0], [-100, 24, 0], [-48, -20, 0], [28, -26, 0]];
const RISK = [['Financial', 34], ['ESG', 22], ['Geopolitical', 61], ['Dependency', 88]];
const DIGEST = [['Lotus Castings', 'Sole source for 14 parts', 78], ['Harbor Optics', 'Two open orders', 64], ['Pine Connectors', 'Second source ready', 41]];

export default {
  id: 'supplysignal',
  label: 'Supply chain · SaaS · my own product',
  title: 'SupplySignal',
  situation: 'A port closes or a storm hits, and the buyer hears about it when the supplier calls.',
  built: 'A service that watches world news and disaster feeds and matches each event to your suppliers. Every supplier has a risk score and a dossier.',
  changed: 'Buyers get an email that ranks the affected suppliers by impact.',
  stack: 'React, Tailwind, Leaflet, Python, FastAPI, PostgreSQL',
  link: ['https://supplysignal.app', 'Visit supplysignal.app'],
  duration: 27,
  scenes: [
    { at: 0, say: 'Every supplier on one map, all calm.' },
    { at: 5, say: 'News comes in: a storm closes a port.' },
    { at: 10, still: 14.7, say: 'Suppliers nearby light up, and one risk score climbs.' },
    { at: 15, say: 'Its dossier shows where you are exposed.' },
    { at: 21, say: 'An email ranks the affected suppliers by impact.' },
  ],
  build({ stage, tl, narrow }) {
    let d = '';
    LAND.forEach((row, y) => [...row].forEach((bit, x) => { if (bit === '1') d += `M${((x + 0.5) * CELL).toFixed(1)} ${((y + 0.5) * CELL).toFixed(1)}h0`; }));
    const pins = PINS.map(([lon, lat, hit]) => {
      const [x, y] = place(lon, lat);
      return { x, y, hit, ring: h('circle.sup-ring', { cx: x, cy: y, r: 4 }), dot: h('circle.sup-pin', { cx: x, cy: y, r: 3.6 }) };
    });
    const [px, py] = place(122, 30);
    const zone = h('circle.sup-zone', { cx: px, cy: py, r: 26 });
    // phones get Europe to East Asia, so the pins stay readable
    const box = narrow ? [place(-14, 0)[0], place(0, 70)[1], 264, 168] : [place(-130, 0)[0], 0, 446, 200];
    const map = h('svg.sup-map', { viewBox: box.map((n) => n.toFixed(1)).join(' ') },
      h('path.sup-land', { d }), zone, pins.map((p) => [p.ring, p.dot]).flat());
    const status = h('b', '48 suppliers, all calm');
    const news = h('div.sup-news', h('span.mk-mono', 'News, 2 min ago'), h('b', 'Storm closes a container port in East Asia'));
    const score = h('b', '32'), meter = h('i');
    const card = h('div.sup-card', h('span', 'Lotus Castings'), h('div.sup-score', score, h('span', 'risk score')), h('div.sup-meter', meter));
    const bars = RISK.map(([k]) => h('div.sup-risk', h('span', k), h('i', h('i')), h('b')));
    const file = h('div.sup-file', h('span.mk-mono', 'Supplier dossier'), h('strong', 'Lotus Castings'), bars, h('p', 'Only source for 14 of your parts.'));
    const rows = DIGEST.map(([name, why, n], i) => h('div.sup-row', h('span.sup-n', i + 1), h('span', h('b', name), h('small', why)), h('b', n)));
    const mail = h('div.sup-mail', h('span.mk-mono', 'Email, 07:30'), h('strong', '3 suppliers affected by the port closure'), rows, h('span.sup-link', 'Open in supplysignal.app'));
    stage.append(h('div.mk-app.sup', h('div.mk-bar', 'Supplier map', h('span.sup-status', status)), map, card), news, file, mail);

    pins.forEach((p, i) => tl.to(p.dot, { opacity: [0, 1] }, 0.6 + i * 0.16, 0.4));
    tl.to(news, { opacity: [0, 1], y: [30, 0] }, 5.3, 0.7);
    tl.to(zone, { opacity: [0, 1] }, 6.8, 0.6);
    tl.call(0, 1, (_, t) => {
      zone.setAttribute('r', t < 6.8 ? 8 : 8 + 18 * ease.out(Math.min(1, (t - 6.8) / 1)));
      for (const p of pins) {
        const u = t >= 10.2 && t < 21 && p.hit ? ((t - 10.2) / 1.6) % 1 : 0;
        p.ring.setAttribute('r', 4 + 12 * u);
        p.ring.style.opacity = u ? 1 - u : 0;
      }
      status.textContent = t < 10.2 ? '48 suppliers, all calm' : '3 suppliers near the event';
    });
    pins.filter((p) => p.hit).forEach((p) => tl.cls(p.dot, 'is-hit', 10.2));
    tl.show(card, 10.6).count(score, 32, 78, 11.4, 2.2).to(meter, { scaleX: [0.32, 0.78] }, 11.4, 2.2);
    if (narrow) tl.to(news, { opacity: [1, 0] }, 14.8, 0.4);
    tl.to(file, { opacity: [0, 1], x: [-50, 0] }, 15.2, 0.8);
    bars.forEach((b, i) => {
      tl.to(b.querySelector('i i'), { scaleX: [0, RISK[i][1] / 100] }, 16.2 + i * 0.45, 0.9);
      tl.count(b.lastChild, 0, RISK[i][1], 16.2 + i * 0.45, 0.9);
    });
    tl.cls(bars[3], 'is-lit', 18);
    tl.to(file, { opacity: [1, 0] }, 21, 0.4);
    tl.to(mail, { opacity: [0, 1], y: [60, 0] }, 21.3, 0.9);
    tl.to(stage.querySelector('.mk-app'), { opacity: [1, 0.45] }, 21.3, 0.6);
    if (!narrow) tl.to(news, { opacity: [1, 0] }, 21, 0.4);
    rows.forEach((r, i) => tl.to(r, { opacity: [0, 1] }, 22.2 + i * 0.4, 0.5));
  },
};
