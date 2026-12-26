import { h } from './timeline.js';

// Companies and times are invented.
const CHECKS = ['Every write confirmed', 'Every run logged', 'Daily field check'];
const TABLES = ['Sales', 'Customers', 'Orders', 'Invoices'];
const PLANS = ['2× a day', '8× a day', 'nightly + weekly'];

export default {
  id: 'priority',
  label: 'BI consultancy · Priority ERP',
  title: 'Priority ERP to data warehouse',
  situation: 'A BI consultancy serves companies that each run their own Priority ERP. Every report starts with getting that data out.',
  built: 'n8n loads that copy Priority data into a SQL database for Power BI, mostly only what changed.',
  changed: 'Reports refresh up to eight times a day. A failed or late load sends an email. It has saved hundreds of hours.',
  result: ['Hundreds of hours', 'saved'],
  stack: 'Priority ERP, n8n (JavaScript), SQL Server, Azure SQL, MySQL, Power BI',
  duration: 27,
  scenes: [
    { at: 0, say: 'Three client companies, each with its own Priority and its own schedule.' },
    { at: 5, say: 'n8n copies only what changed since the last run.' },
    { at: 11, say: 'Every table write is confirmed and logged. A failed table fails the run.' },
    { at: 16, say: 'The SQL database fills and Power BI refreshes.' },
    { at: 21, say: 'If a load fails or does not run on time, an email goes out.' },
  ],
  build({ stage, tl, narrow }) {
    const W = narrow ? 340 : 560, H = narrow ? 460 : 400;
    const box = (cls, [x, y, w, hh], ...kids) => h(`div.pri-box.${cls}`, { style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, ...kids);
    const erpAt = narrow ? [[20, 54, 94, 74], [123, 54, 94, 74], [226, 54, 94, 74]] : [[30, 74, 118, 74], [30, 178, 118, 74], [30, 282, 118, 74]];
    const stgAt = narrow ? [90, 160, 160, 60] : [212, 178, 130, 74];
    const whAt = narrow ? [20, 310, 146, 130] : [402, 74, 128, 178];
    const tileAt = narrow ? [176, 310, 144, 130] : [402, 266, 128, 90];
    const chkAt = narrow ? [90, 230, 160, 0] : [212, 266, 130, 0];

    const erps = erpAt.map((p, i) => box('pri-erp', p, h('b', 'Company ' + 'ABC'[i]), h('span', 'Priority'), h('span.pri-plan', PLANS[i])));
    const stg = box('pri-stg', stgAt, h('b', 'n8n'), h('span', 'only what changed'));
    const wh = box('pri-wh', whAt, h('b', 'SQL database'), TABLES.map((t) => h('div.pri-table', h('span', t), h('i', h('i')))));
    const time = h('strong', '08:05');
    const bars = [38, 56, 46, 70, 62, 84].map((v) => h('i', { style: `height:${v}%` }));
    const tile = box('pri-tile', tileAt, h('span', 'Power BI · Sales'), h('div.pri-bars', bars), h('span.pri-time', 'Updated ', time));
    const mail = h('div.pri-mail', h('i'), h('div', h('b', 'Company B: the 16:00 load did not run'), h('span', 'Email to the team, 16:15')));
    const checks = h('div.pri-checks', { style: `left:${chkAt[0]}px;top:${chkAt[1]}px;width:${chkAt[2]}px` }, CHECKS.map((c) => h('div', h('i'), c)));

    const ends = erpAt.map(([x, y, w, hh], i) => narrow
      ? [[x + w / 2, y + hh], [stgAt[0] + 40 + i * 40, stgAt[1]]]
      : [[x + w, y + hh / 2], [stgAt[0], stgAt[1] + 17 + i * 20]]);
    const curve = ([[x1, y1], [x2, y2]]) => narrow
      ? `M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`
      : `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
    const inPaths = ends.map((e) => h('path', { d: curve(e) }));
    const outPath = h('path', { d: narrow
      ? 'M250 190 H300 V296 H93 V310' : 'M342 215 H402' });
    const dots = Array.from({ length: 9 }, () => h('circle', { r: 3.5 }));
    const outDots = Array.from({ length: 3 }, () => h('circle', { r: 3.5 }));
    stage.append(h('div.mk-app.pri', h('div.mk-bar', 'Scheduled loads'),
      h('svg.pri-lines', { viewBox: `0 0 ${W} ${H}`, width: W, height: H }, inPaths, outPath, dots, outDots), erps, stg, checks, wh, tile, mail));

    erps.forEach((e, i) => tl.show(e, 0.5 + i * 0.9, 0.6));
    inPaths.forEach((p, i) => tl.draw(p, 5.2 + i * 0.25));
    tl.show(stg, 5.6);
    const flow = (list, paths, from, to, speed) => list.forEach((d, i) => {
      const path = paths[i % paths.length], len = path.getTotalLength(), shift = Math.floor(i / paths.length) / (list.length / paths.length);
      tl.call(0, 1, (_, t) => {
        const on = t >= from && t < to, u = ((t - from) * speed + shift) % 1, p = path.getPointAtLength(len * Math.max(0, u));
        d.style.opacity = on ? Math.min(1, u * 8, (1 - u) * 8) : 0;
        d.setAttribute('cx', p.x); d.setAttribute('cy', p.y);
      });
    });
    flow(dots, inPaths, 6.4, 11.4, 0.55);
    tl.show(checks, 11.2);
    [...checks.children].forEach((c, i) => tl.cls(c, 'is-done', 12 + i * 1.1));
    tl.show(wh, 5.6).show(tile, 5.6);
    tl.draw(outPath, 15.2, 0.8);
    flow(outDots, [outPath], 16, 20, 0.6);
    wh.querySelectorAll('.pri-table i i').forEach((b, i) => tl.to(b, { scaleX: [0, 1] }, 16.4 + i * 0.5, 1.2));
    bars.forEach((b, i) => tl.to(b, { opacity: [0.35, 1] }, 19 + i * 0.1, 0.5));
    tl.call(19.2, 0.01, (p) => { time.textContent = p >= 1 ? '14:05' : '08:05'; });
    tl.cls(tile, 'is-lit', 19.2, 21.2);

    // a load that fails or does not run sends an email
    tl.cls(erps[1], 'is-late', 21.5);
    tl.show(mail, 22.2, 0.5, 12);
  },
};
