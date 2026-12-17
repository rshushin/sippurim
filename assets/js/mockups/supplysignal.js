import { h, ease, pointer } from './timeline.js';

// Real screens of the product, taken from its public demo (sample suppliers and events) at 1400x1000.
// The map screen lies underneath; the two others cover only the part that changes after a click.
const shot = (name, x, y, w, height) => h('img', {
  src: new URL(`../../../images/supplysignal/${name}.webp`, import.meta.url).href,
  alt: '', width: w, height, style: `left:${x}px;top:${y}px`,
});

// What the camera shows: [left edge, top edge, zoom], in points of the screen
const VIEWS = {
  wide: { all: [0, 0, 0.4], event: [933, 400, 1.2], list: [0, 44, 0.55], risk: [306, 48, 1.07], linked: [306, 586, 1.15] },
  narrow: { all: [310, 0, 0.46], event: [1038, 330, 0.94], list: [0, 440, 1], risk: [319, 44, 0.94], linked: [319, 480, 0.94] },
};

export default {
  id: 'supplysignal',
  label: 'Supply chain · SaaS · my own product',
  title: 'SupplySignal',
  real: true,
  situation: 'A port closes or a storm hits, and the buyer hears about it when the supplier calls.',
  built: 'A service that watches world news and disaster feeds and matches each event to your suppliers. Every supplier has a risk score and a dossier.',
  changed: 'Buyers get an email that ranks the affected suppliers by impact.',
  stack: 'React, Tailwind, Leaflet, Python, FastAPI, PostgreSQL',
  link: ['https://supplysignal.app', 'Visit supplysignal.app'],
  duration: 27,
  scenes: [
    { at: 0, say: 'The real product, in its public demo with sample data.' },
    { at: 5, say: 'News comes in: a typhoon closes ports near Shenzhen.' },
    { at: 9.2, say: 'The event shows which countries and goods it hits.' },
    { at: 14, say: 'One supplier is in that city. Its page shows six risk scores.' },
    { at: 22, say: 'The typhoon is already on its list of threats.' },
  ],
  build({ stage, tl, narrow }) {
    const v = VIEWS[narrow ? 'narrow' : 'wide'];
    const event = shot('event', 1040, 198, 360, 750);
    const supplier = shot('supplier', 0, 44, 680, 904);
    const mark = h('div.sup-mark');
    const screen = h('div.sup-screen', shot('map', 0, 0, 1400, 1000), event, supplier, mark);
    stage.append(h('div.sup', screen));

    const at = ([x, y, z]) => ({ x: -x * z, y: -y * z, scale: z });
    const move = (from, to, t, dur = 1.4) => {
      const a = at(v[from]), b = at(v[to]);
      tl.to(screen, { x: [a.x, b.x], y: [a.y, b.y], scale: [a.scale, b.scale] }, t, dur, ease.inOut);
    };
    // a point of the screen, as seen in a view
    const seen = (view, x, y) => [(x - v[view][0]) * v[view][2], (y - v[view][1]) * v[view][2]];

    move('all', 'event', 5);
    tl.to(event, { opacity: [0, 1] }, 9.3, 0.3);
    pointer(stage, tl, [{ at: 9.2, to: seen('event', 1230, 494), click: true }], 12.6);
    move('event', 'list', 14);
    tl.to(supplier, { opacity: [0, 1] }, 16.8, 0.3);
    pointer(stage, tl, [{ at: 16.7, to: seen('list', 130, 660), click: true }], 17.6);
    move('list', 'risk', 17.8);
    move('risk', 'linked', 22);
    tl.to(mark, { opacity: [0, 1] }, 23.6, 0.5);
  },
};
