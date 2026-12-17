import { h, pointer } from './timeline.js';

// All names, numbers and products here are invented.
const ASK = 'Quote an X-300 like order 4512, with a second inspection head.';
const ROWS = [
  ['Stage', '300 mm, standard'],
  ['Inspection head', 'Head A, high resolution'],
  ['Second head', 'Head A, high resolution'],
  ['Power module', 'Standard'],
  ['Software', 'Inspection suite 5'],
];
const PRICES = [['X-300 base machine', 412000], ['Second inspection head', 68000], ['High-power module', 14500], ['Inspection suite 5', 22000]];
const money = (v) => '$' + Math.round(v).toLocaleString('en-US');

export default {
  id: 'cpq',
  label: 'Semiconductor equipment · SAP',
  title: 'Configure-price-quote assistant',
  situation: 'Each machine has options that only work together in certain ways. Sales had to wait for engineering to confirm a quote.',
  built: 'A seller starts fresh or clones a shipped order. The assistant checks every option against the SAP configuration rules, offers alternatives, prices the machine and writes the quotation. I led the backend, working with a partner firm.',
  changed: 'Sellers see a rule conflict while they configure, next to an option that works. The estimated saving is $3 million a year.',
  result: ['$3M a year', 'estimated saving'],
  stack: 'SAP ECC, Python, FastAPI, React, PostgreSQL with pgvector, OpenAI models',
  duration: 27,
  scenes: [
    { at: 0, say: 'The seller asks for a quote in plain words.' },
    { at: 4, say: 'The shipped order is cloned into a new configuration.' },
    { at: 9, still: 13.1, say: 'A rule conflict shows up, with an option that fixes it.' },
    { at: 15, say: 'The price builds line by line.' },
    { at: 21, say: 'Quote ready, every line checked against the rules.' },
  ],
  build({ stage, tl }) {
    const text = h('span.mk-typed'), send = h('span.mk-send', 'Send');
    const chip = h('span.mk-chip', 'Cloned from order 4512');
    const rows = ROWS.map(([k, v]) => h('div.cpq-row', h('span.cpq-k', k), h('span.cpq-v', v), h('span.cpq-s')));
    const value = rows[3].children[1];
    const use = h('span.mk-send', 'Use high-power module');
    const alert = h('div.cpq-alert', h('span', 'A second head needs the high-power module.'), use);
    const lines = PRICES.map(([k]) => h('div.cpq-line', h('span', k), h('b')));
    const total = h('b', '$0');
    const doc = h('div.cpq-doc', h('span.mk-mono', 'Quotation Q-1087'), h('strong', 'X-300, two inspection heads'),
      PRICES.map(([k, v]) => h('div.cpq-line', h('span', k), h('b', money(v)))),
      h('div.cpq-line.cpq-sum', h('span', 'Total'), h('b', money(516500))), h('div.cpq-ok', 'All 5 options pass the rules'));
    stage.append(h('div.mk-app.cpq', h('div.mk-bar', 'New quote'), h('div.cpq-ask', text, send),
      h('div.cpq-body', h('div.cpq-tree', h('div.cpq-head', h('b', 'Configuration'), chip), rows, alert),
        h('div.cpq-price', h('div.cpq-head', h('b', 'Price')), lines, h('div.cpq-line.cpq-sum', h('span', 'Total'), total)))), doc);

    tl.type(text, ASK, 0.4, 2.6);
    tl.show(stage.querySelector('.cpq-tree .cpq-head'), 4.1);
    rows.forEach((r, i) => tl.show(r, 4.7 + i * 0.5, 0.5, 8).cls(r, 'is-ok', i === 3 ? 13.6 : 5.6 + i * 0.5));
    tl.cls(rows[2], 'is-new', 6.2);
    tl.cls(rows[3], 'is-bad', 9.6, 13.6);
    tl.call(13.6, 0.01, (p) => { value.textContent = p >= 1 ? 'High-power' : 'Standard'; });
    tl.show(alert, 10.3).hide(alert, 14.1);
    tl.show(stage.querySelector('.cpq-price'), 4.7);
    let sum = 0;
    const steps = PRICES.map(([, v], i) => {
      const at = 15.4 + i * 1.1, from = sum;
      sum += v;
      tl.show(lines[i], at, 0.4, 6).count(lines[i].lastChild, 0, v, at, 0.8, money);
      return { at, from, to: sum };
    });
    tl.call(0, 1, (_, t) => {
      let v = 0;
      for (const s of steps) if (t >= s.at) v = s.from + (s.to - s.from) * Math.min(1, (t - s.at) / 0.9);
      total.textContent = money(v);
    });
    tl.to(doc, { opacity: [0, 1], y: [60, 0] }, 21.3, 0.9);
    tl.to(stage.querySelector('.mk-app'), { opacity: [1, 0.45] }, 21.3, 0.6);
    pointer(stage, tl, [{ at: 3.5, to: send, click: true }, { at: 13.3, to: use, click: true }], 14.6);
  },
};
