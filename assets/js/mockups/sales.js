import { h, ease } from './timeline.js';

// Invented customers: [name, region, last quarter, this quarter], in thousands.
const DATA = [
  ['Alder Stores', 'North', 420, 268], ['Birch Trade', 'South', 388, 251], ['Cedar Market', 'North', 305, 189],
  ['Dune Retail', 'Center', 296, 201], ['Elm & Sons', 'South', 254, 170], ['Fern Supply', 'Center', 240, 168],
  ['Grove Foods', 'North', 212, 149], ['Hazel Group', 'South', 198, 141], ['Iris Home', 'Center', 176, 127], ['Juniper Shops', 'North', 160, 118],
];
const MAX = 152;

export default {
  id: 'sales',
  label: 'Retail and wholesale · Power BI',
  title: 'Sales assistant on company data',
  situation: 'A sales question meant asking for a report and waiting for someone to build it.',
  built: 'An assistant that answers plain questions from the company’s own sales data and names its source. I built it with a BI partner.',
  changed: 'It is in daily use. Sales staff ask, get a table or a chart, and ask again.',
  stack: 'ERP data, Power BI semantic model',
  duration: 25,
  scenes: [
    { at: 0, say: 'A sales manager asks a question in plain words.' },
    { at: 4, say: 'The assistant shows what it is reading.' },
    { at: 8, say: 'The ten largest drops, as a table and a chart.' },
    { at: 14, say: 'A follow-up question filters the same answer.' },
    { at: 20, say: 'The answer names the report and date behind it.' },
  ],
  build({ stage, tl, narrow }) {
    const q1 = h('span.mk-typed'), q2 = h('span.mk-typed');
    const ask1 = h('div.mk-me', q1), ask2 = h('div.mk-me', q2);
    const steps = ['Reading sales by customer', 'Comparing Q2 with Q3'].map((s) => h('div.sal-step', h('i'), s));
    const step = narrow ? 21 : 20;
    const rows = DATA.map(([name, , a, b], i) => {
      const bar = h('i.sal-bar');
      const row = h('div.sal-row', { style: `top:${i * step}px` }, h('span', name), h('span.num', a), h('span.num', b),
        h('span.sal-track', bar), h('b.num', '-' + (a - b)));
      tl.to(bar, { scaleX: [0, (a - b) / MAX] }, 9 + i * 0.12, 0.9);
      tl.to(row, { opacity: [0, 1] }, 8.6 + i * 0.12, 0.4);
      return row;
    });
    const source = h('div.sal-source', { style: `top:${4 * step + 10}px` }, 'Source: Sales by customer, 14 Sep, 06:00');
    const table = h('div.sal-table', { style: `height:${10 * step}px` }, rows, source);
    const head = h('div.sal-head', h('span', 'Customer'), h('span.num', 'Q2'), h('span.num', 'Q3'), h('span', 'Drop, thousands'));
    stage.append(h('div.mk-app.sal', h('div.mk-bar', 'Ask sales data'), ask1, h('div.sal-steps', steps), h('div.sal-answer', head, table), ask2));

    tl.show(ask1, 0.2, 0.3).type(q1, 'Which customers bought less this quarter than last?', 0.4, 2.6);
    steps.forEach((s, i) => tl.show(s, 4.2 + i * 1.4).cls(s, 'is-done', 5.4 + i * 1.5));
    tl.show(head, 8.2);
    tl.show(ask2, 14, 0.3).type(q2, 'Only the north region.', 14.3, 1.5);
    let place = 0;
    DATA.forEach(([, region], i) => {
      if (region === 'North') tl.to(rows[i], { y: [0, (place++ - i) * step] }, 16.6, 0.9, ease.inOut);
      else tl.to(rows[i], { opacity: [1, 0] }, 16.3, 0.4);
    });
    tl.to(source, { opacity: [0, 1], y: [8, 0] }, 20.4, 0.6);
    tl.cls(source, 'is-lit', 20.4);
  },
};
