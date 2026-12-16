import { h, ease } from './timeline.js';

// Invented site visit. The interface is Hebrew because the real product is.
// [finding, floor, trade, severity 0-2]
const NOTES = [
  ['סדק בקיר המסדרון', 2, 'שלד', 1],
  ['חסר מעקה במדרגות', 3, 'בטיחות', 2],
  ['רטיבות בתקרה', 1, 'אינסטלציה', 1],
  ['כבל חשוף ליד המעלית', 2, 'חשמל', 2],
  ['אריח שבור בכניסה', 1, 'גמר', 0],
];
const SEVERITY = [['חמור', 2], ['בינוני', 2], ['קל', 1]];
const photo = (i) => h('svg.con-photo', { viewBox: '0 0 34 26', width: 34, height: 26 },
  h('rect', { x: 0.5, y: 0.5, width: 33, height: 25, rx: 3 }),
  h('path', { d: ['M16 3 L13 10 L18 14 L14 23', 'M6 21 V11 M6 21 L28 9 M14 17 V9 M22 12 V5', 'M9 6 Q17 15 25 6 M17 13 V18', 'M4 8 Q12 20 18 11 T30 16', 'M4 13 H30 M17 3 V23 M17 13 L26 20'][i] }));

export default {
  id: 'construction',
  label: 'Construction · Hebrew',
  title: 'Construction supervision reporter',
  situation: 'A supervisor came back from site with notes and photos, then wrote the report by hand.',
  built: 'A Hebrew tool that sorts findings by floor and trade, tracks open issues and puts the report together.',
  changed: 'Site visits turn into a report the same day.',
  stack: 'Electron, React, OpenAI models',
  duration: 24,
  scenes: [
    { at: 0, say: 'Notes and photos from a site visit come in, in Hebrew.' },
    { at: 5, say: 'Findings sort themselves by floor and trade.' },
    { at: 11, say: 'Open issues are counted by severity.' },
    { at: 17, say: 'The report builds section by section, ready to send.' },
  ],
  build({ stage, tl, narrow }) {
    const rowH = narrow ? 48 : 44, headH = 26;
    const rows = NOTES.map(([text, , trade], i) => {
      const tag = h('span.con-trade', trade);
      tl.to(tag, { opacity: [0, 1] }, 8 + i * 0.2, 0.4);
      return h('div.con-row', photo(i), h('span', text), tag);
    });
    const floors = [1, 2, 3].map((f) => h('div.con-floor', `קומה ${f}`));
    const list = h('div.con-list', floors, rows);
    const bars = SEVERITY.map(([name, n]) => h('div.con-sev', h('span', name), h('i', h('i')), h('b', n)));
    const total = h('strong');
    const dash = h('div.con-dash', h('b', 'ליקויים פתוחים'), total, bars);
    const block = (title, ...kids) => h('div.con-block', h('b', title), ...kids);
    const blocks = [
      block('סיכום הביקור', h('p', 'נבדקו שלוש קומות. נמצאו חמישה ליקויים, שניים מהם חמורים.')),
      block('ממצאים לפי קומה', [1, 2, 3].map((f) => h('p', `קומה ${f}: ` + NOTES.filter((n) => n[1] === f).map((n) => n[0]).join(', ')))),
      block('תמונות', h('div.con-photos', NOTES.map((_, i) => photo(i)))),
    ];
    const ready = h('span.con-ready', 'מוכן לשליחה');
    const page = h('div.con-page', h('div.con-title', h('strong', 'דוח פיקוח'), ready), blocks);
    stage.append(h('div.mk-app.con', { dir: 'rtl', lang: 'he' }, h('div.mk-bar', 'ביקור באתר'), list, dash), page);
    page.setAttribute('dir', 'rtl'); page.setAttribute('lang', 'he');

    // where each row sits before and after the grouping
    let y = 0;
    const target = {};
    [1, 2, 3].forEach((f, fi) => {
      floors[fi].style.top = y + 'px'; y += headH;
      NOTES.forEach((n, i) => { if (n[1] === f) { target[i] = y; y += rowH; } });
    });
    const scale = Math.min(1, (stage.clientHeight - 44) / y);
    list.style.transform = `scale(${scale})`;
    rows.forEach((r, i) => {
      const start = i * (rowH + 8);
      tl.to(r, { opacity: [0, 1] }, 0.6 + i * 0.75, 0.5);
      tl.to(r, { y: [start, target[i]] }, 5.6 + i * 0.15, 1.1, ease.inOut);
    });
    floors.forEach((f, i) => tl.to(f, { opacity: [0, 1] }, 6.6 + i * 0.2, 0.5));
    if (narrow) tl.to(list, { opacity: [1, 0.08] }, 11, 0.5);
    tl.show(dash, narrow ? 11.3 : 0.3, 0.6).cls(dash, 'is-lit', 11.3);
    tl.count(total, 0, NOTES.length, 11.4, 0.8);
    bars.forEach((b, i) => {
      tl.to(b.querySelector('i i'), { scaleX: [0, SEVERITY[i][1] / 2] }, 12.2 + i * 0.5, 0.9);
      tl.count(b.lastChild, 0, SEVERITY[i][1], 12.2 + i * 0.5, 0.7);
    });
    tl.to(page, { opacity: [0, 1], y: [50, 0] }, 17.2, 0.8);
    tl.to(stage.querySelector('.mk-app'), { opacity: [1, 0.4] }, 17.2, 0.6);
    blocks.forEach((b, i) => tl.show(b, 18.2 + i * 1.2));
    tl.show(ready, 22.2, 0.4, 6);
  },
};
