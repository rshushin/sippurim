import { h, pointer } from './timeline.js';

// Redrawn from the real product's screens, in other colours. Projects, numbers, works and photos are invented.
// The interface is Hebrew because the real product is.
const PROJECTS = [['מגדלי האלון', 92], ['מתחם הרימון', 51], ['שדרות התאנה', 23], ['בית הזית', 7]];
const KPIS = [
  ['התקדמות בפועל', 51, '%', 'מתוכנן 58%'],
  ['פיגור מהלו״ז', 24, ' ימים', 'בשלב המעטפת'],
  ['משימות פתוחות', 7, '', '2 דחופות'],
  ['פועלים ביום', 33, '', 'ממוצע שבועי'],
];
// [phase, planned, actual]
const PHASES = [['חפירה ודיפון', 100, 100], ['יסודות', 100, 100], ['שלד', 90, 82], ['מעטפת', 48, 35], ['גמר', 12, 0]];
// [trade, Sunday to Thursday]
const CREW = [
  ['טפסנים', 11, 12, 13, 12, 9],
  ['ברזלנים', 7, 8, 8, 9, 6],
  ['חשמלאים', 3, 3, 4, 4, 3],
  ['אינסטלטורים', 4, 5, 5, 4, 4],
  ['עוזרים כלליים', 6, 7, 7, 7, 6],
];
const DONE = ['יציקת תקרה, קומה 5', 'קשירת ברזל לקירות, קומה 6', 'טיח פנים, קומה 2'];
const ISSUES = ['עיכוב באספקת חלונות', 'תיאום שרוולים לחשמל, קומה 4'];
const TASKS = [['השלמת מעקות בטיחות, קומה 4', 'היום', true], ['בדיקת לחץ בצנרת, קומה 3', 'עד 22.12', false]];
const PICKED = [0, 1, 3, 4, 5, 7];

// Line drawings of site photos, 90x66
const C = { sky: '#dcefeb', dust: '#c2a47a', sand: '#ead9b5', wall: '#c9cfd1', dark: '#5f7180', glass: '#8fb8cf', crane: '#e3a32f', rebar: '#9b6744', brick: '#ddd3c4' };
const r = (x, y, w, hh, fill, extra = {}) => h('rect', { x, y, width: w, height: hh, fill, ...extra });
const ln = (d, stroke, w = 1.2) => h('path', { d, fill: 'none', stroke, 'stroke-width': w });
const grid = (x, y, cols, rows, w, hh, gap, fill) => {
  const out = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) out.push(r(x + i * (w + gap), y + j * (hh + gap), w, hh, fill));
  return out;
};
const crane = (x) => [ln(`M${x} 8 V56 M${x - 6} 11 H${x + 44} M${x + 30} 11 V24`, C.crane, 2), r(x + 27, 24, 6, 4, C.dark)];
const SCENES = [
  () => [r(0, 0, 90, 66, C.sky), r(0, 54, 90, 12, C.dust), ln('M36 54 V24 H80 V54 M36 34 H80 M36 44 H80 M47 24 V54 M58 24 V54 M69 24 V54', C.dark), ...crane(16)],
  () => [r(0, 0, 90, 66, C.sky), r(0, 30, 90, 36, C.dust), ...grid(4, 20, 9, 1, 6, 12, 4, C.sand), r(30, 46, 20, 9, C.crane), ln('M48 47 L62 36 L72 46', C.crane, 2.4), h('circle', { cx: 34, cy: 57, r: 3, fill: C.dark }), h('circle', { cx: 46, cy: 57, r: 3, fill: C.dark })],
  () => [r(0, 0, 90, 66, C.sky), r(10, 12, 70, 54, C.wall), ...grid(15, 17, 6, 5, 7, 6, 3.6, C.glass), ln('M8 12 V66 M82 12 V66 M8 30 H82 M8 48 H82', C.crane, 1)],
  () => [r(0, 0, 90, 66, C.brick), ln('M0 11 H90 M0 22 H90 M0 33 H90 M0 44 H90 M0 55 H90 M15 0 V11 M45 0 V11 M75 0 V11 M30 11 V22 M60 11 V22 M15 22 V33 M75 22 V33 M30 55 V66 M60 55 V66', '#bcb1a1', 0.8), r(30, 18, 30, 26, '#fff'), r(33, 21, 24, 20, C.glass)],
  () => [r(0, 0, 90, 66, C.sky), h('path', { d: 'M0 22 H90 V66 H0 Z', fill: C.sand }), ln('M0 30 H90 M0 40 H90 M0 52 H90 M8 22 L0 34 M24 22 L12 66 M40 22 L34 66 M56 22 L58 66 M72 22 L80 66 M86 22 L90 30', C.rebar, 1.1)],
  () => [r(0, 0, 90, 66, C.wall), r(8, 0, 4, 66, '#d26a4a'), r(15, 0, 4, 66, '#4f86c6'), r(22, 0, 3, 66, '#e3a32f'), r(58, 0, 18, 66, '#e2e6e8'), h('circle', { cx: 40, cy: 20, r: 4, fill: C.dark }), h('circle', { cx: 40, cy: 42, r: 4, fill: C.dark })],
  () => [r(0, 0, 90, 66, C.sky), r(0, 56, 90, 10, C.dust), r(8, 26, 30, 30, C.wall), r(46, 16, 36, 40, C.wall), ...grid(12, 30, 3, 3, 6, 5, 3.5, C.glass), ...grid(50, 20, 4, 4, 6, 5, 3.4, C.glass), ...crane(70).slice(0, 1)],
  () => [r(0, 0, 90, 66, '#e7ebec'), h('path', { d: 'M0 26 H90 V66 H0 Z', fill: '#cfd5d8' }), ln('M0 34 H90 M0 44 H90 M0 57 H90 M14 26 L4 66 M30 26 L24 66 M46 26 L45 66 M62 26 L66 66 M78 26 L86 66', '#aab2b7', 0.9)],
];
const photo = (i, cls = 'con-photo') => h(`svg.${cls}`, { viewBox: '0 0 90 66', preserveAspectRatio: 'xMidYMid slice' }, SCENES[i]());

export default {
  id: 'construction',
  label: 'Construction · Hebrew',
  title: 'Construction supervision reporter',
  situation: 'A supervisor came back from site with notes and photos, then wrote the report by hand.',
  built: 'A Hebrew tool that tracks each project’s progress, crews and open issues, and builds the weekly report.',
  changed: 'Site visits turn into a report the same day.',
  stack: 'Electron, React, OpenAI models',
  duration: 24,
  scenes: [
    { at: 0, say: 'Each project opens on its progress against the plan.' },
    { at: 5, say: 'The week on site: crews by trade, works done and issues.' },
    { at: 10.5, say: 'The supervisor picks the photos for the report.' },
    { at: 15, say: 'One click builds the weekly report, ready to send.' },
  ],
  build({ stage, tl }) {
    // sidebar with the projects
    const projects = PROJECTS.map(([name, pct], i) => h(`div.con-proj${i === 1 ? '.is-on' : ''}`,
      h('b', name), h('small', 'עיר לדוגמה'), h('span.con-meter', h('i', { style: `width:${pct}%` })), h('em', `${pct}%`)));
    const side = h('aside.con-side', h('div.con-logo', h('i'), 'פיקוח בנייה'), h('span.con-side-t', 'פרויקטים פעילים'), projects);

    const main = h('span.con-btn.is-main', 'הפק דוח שבועי');
    const head = h('div.con-head', h('strong', 'מתחם הרימון, עיר לדוגמה'), h('div.con-btns', main, h('span.con-btn', 'שלח דוח')));

    // 1. progress
    const kpis = KPIS.map(([name, n, unit, note], i) => {
      const num = h('span', '0');
      tl.count(num, 0, n, 1.2 + i * 0.15, 0.9);
      return h(`div.con-kpi.k${i}`, h('span', name), h('strong', num, unit), h('small', note));
    });
    const phases = PHASES.map(([name, plan, done], i) => {
      const at = 2.4 + i * 0.25, pv = h('b', '0%'), dv = h('b', '0%');
      const bars = h('span.con-bars', h('i.p', { style: `width:${plan}%` }), h('i.d', { style: `width:${done}%` }));
      tl.to(bars.children[0], { scaleX: [0, 1] }, at, 0.9).to(bars.children[1], { scaleX: [0, 1] }, at + 0.15, 0.9);
      tl.count(dv, 0, done, at + 0.15, 0.9, (v) => Math.round(v) + '%').count(pv, 0, plan, at, 0.9, (v) => Math.round(v) + '%');
      return h('div.con-phase', h('span', name), h('small', 'בפועל ', dv, ' · מתוכנן ', pv), bars);
    });
    const v1 = h('div.con-view', h('div.con-kpis', kpis),
      h('div.con-panel', h('div.con-panel-t', h('b', 'התקדמות לפי שלבים'), h('small.con-legend', h('i.p'), 'מתוכנן', h('i.d'), 'בפועל')), phases));

    // 2. the week on site
    const days = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳'];
    const sums = days.map((_, d) => CREW.reduce((s, row) => s + row[d + 1], 0));
    const avg = (a) => Math.round(a.reduce((s, v) => s + v, 0) / a.length);
    const totalCells = [...sums, avg(sums)].map(() => h('span', '0'));
    const avgCells = CREW.map((row) => h('span.avg', avg(row.slice(1))));
    const rows = [
      h('div.con-tr.con-th', h('span', 'מקצוע'), days.map((d) => h('span', d)), h('span.avg', 'ממוצע')),
      ...CREW.map((row, i) => h('div.con-tr', h('span', row[0]), row.slice(1).map((v) => h('span', v)), avgCells[i])),
      h('div.con-tr.con-total', h('span', 'סה״כ'), totalCells.slice(0, 5), h('span.avg', totalCells[5])),
    ];
    [...sums, avg(sums)].forEach((v, i) => tl.count(totalCells[i], 0, v, 7.4 + i * 0.08, 0.8));
    const list = (title, items, kind) => h(`div.con-box.${kind}`, h('b', title), items.map((t) => h('span', t)));
    const boxes = [list('עבודות שבוצעו', DONE, 'is-done'), list('בעיות והערות', ISSUES, 'is-issue')];
    const v2 = h('div.con-view', h('div.con-line', h('b', 'סיכום שבועי · 6.12–10.12'), h('span.con-chip', 'מזג אוויר: בהיר, 22°')),
      h('div.con-table', rows), h('div.con-boxes', boxes));

    // 3. photos for the report
    const count = h('span.con-chip.is-count', 'בדוח 0/8');
    const tiles = SCENES.map((_, i) => h('div.con-tile', photo(i), h('span.con-check')));
    const tasks = TASKS.map(([text, due, urgent]) => h('div.con-task', h('span', text), h('small', 'עד לביצוע: ', due), urgent ? h('em', 'דחוף') : null));
    const v3 = h('div.con-view', h('div.con-line', h('b', 'תיעוד מהשטח · 8 תמונות'), count), h('div.con-tiles', tiles),
      h('div.con-tasks', h('b', 'משימות פתוחות'), tasks));

    const app = h('div.mk-app.con', { dir: 'rtl', lang: 'he' }, h('div.mk-bar', h('span', 'דוחות פיקוח'), h('span.con-demo', 'נתונים בדויים')),
      h('div.con-shell', side, h('div.con-main', head, v1, v2, v3)));

    // 4. the weekly report
    const block = (title, ...kids) => h('div.con-block', h('b', title), ...kids);
    const blocks = [
      block('התקדמות', h('p', 'בפועל 51%, מתוכנן 58%. השלד מתקדם, המעטפת בפיגור של 24 ימים.')),
      block('באתר השבוע', h('p', 'ממוצע של 33 פועלים ביום. יציקת התקרה בקומה 5 הושלמה.')),
      block('תמונות', h('div.con-photos', [0, 3, 4, 5].map((i) => photo(i, 'con-thumb')))),
      block('לטיפול', h('p', 'שתי משימות דחופות ועיכוב באספקת חלונות.')),
    ];
    const ready = h('span.con-ready', 'מוכן לשליחה');
    const page = h('div.con-page', { dir: 'rtl', lang: 'he' }, h('div.con-title', h('strong', 'דוח שבועי #24'), ready),
      h('small.con-sub', 'מתחם הרימון · 6.12–10.12.26'), blocks);
    stage.append(app, page);

    // timing
    projects.forEach((p, i) => tl.show(p, 0.2 + i * 0.15, 0.4, 6));
    tl.cls(projects[1], 'is-lit', 0.8);
    tl.show(head, 0.4, 0.4, 6);
    kpis.forEach((k, i) => tl.show(k, 0.8 + i * 0.15));
    tl.show(v1.lastChild, 2, 0.5);
    tl.hide(v1, 5);

    tl.show(v2, 5.3, 0.5);
    rows.forEach((row, i) => tl.to(row, { opacity: [0, 1] }, 5.6 + i * 0.22, 0.4));
    avgCells.forEach((c) => tl.cls(c, 'is-lit', 7.4));
    boxes.forEach((b, i) => tl.show(b, 8.3 + i * 0.5));
    tl.hide(v2, 10.6);

    tl.show(v3, 10.9, 0.5);
    tiles.forEach((t, i) => tl.to(t, { opacity: [0, 1] }, 11.1 + i * 0.08, 0.4));
    const ticks = PICKED.map((i, k) => { tl.cls(tiles[i], 'is-on', 11.9 + k * 0.4); return 11.9 + k * 0.4; });
    tl.call(0, 1, (_, t) => { const n = ticks.filter((at) => t >= at).length; const s = `בדוח ${n}/8`; if (count.textContent !== s) count.textContent = s; });
    tasks.forEach((x, i) => tl.show(x, 13.5 + i * 0.3));

    pointer(stage, tl, [{ at: 16, to: main, click: true }], 17);
    tl.to(app, { opacity: [1, 0.6] }, 16.5, 0.6);
    tl.to(page, { opacity: [0, 1], y: [50, 0] }, 16.5, 0.8);
    blocks.forEach((b, i) => tl.show(b, 17.4 + i * 0.9));
    tl.show(ready, 21.4, 0.4, 6);
  },
};
