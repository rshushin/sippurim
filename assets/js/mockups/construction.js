import { h, pointer, ease } from './timeline.js';

// A Telegram bot on site and a Hebrew desktop app in the office, joined by Google Drive.
// Projects, people, numbers, notes, files and photos are invented.
// AI only reads and sorts: speech to text, diaries, site notes, invoice items to schedule tasks.
// People pick the photos and press send: never show AI looking at photos or choosing them.
const PROJECTS = ['מתחם הרימון', 'מגדלי האלון', 'שדרות התאנה', 'בית הזית'];
const SAID = 'רטיבות בקיר הצפוני. לבדוק את יריעות האיטום.';
const WAVE = [6, 10, 16, 12, 8, 14, 18, 11, 6, 12, 16, 9, 5, 11, 15, 8, 13, 7];
const FOLDERS = ['שטח', 'יומני עבודה', 'לוח זמנים', 'חשבונות', 'יועצים'];
const OLD_FILES = [['jpg', 'גידור, צד הרחוב', 'אתמול'], ['jpg', 'פיר המעלית, קומה 4', 'אתמול']];   // no extensions: the badge says the kind, and right to left they read badly
const NEW_FILES = [['jpg', 'יציקת תקרה, קומה 5', '09:31'], ['ogg', 'הקלטה 09:42', '09:42'], ['txt', 'תמלול 09:42', '09:42']];

// [trade, Sunday to Thursday]; Tuesday's diary is the one on top
const CREW = [
  ['טפסנים', 11, 12, 13, 12, 9],
  ['ברזלנים', 7, 8, 8, 9, 6],
  ['חשמלאים', 3, 3, 4, 4, 3],
  ['אינסטלטורים', 4, 5, 5, 4, 4],
  ['עוזרים כלליים', 6, 7, 7, 7, 6],
];
const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳'];
const LISTS = [['עבודות שבוצעו', ['יציקת תקרה, קומה 5', 'קשירת ברזל, קומה 6'], 'is-done'],
  ['חומרים', ['בטון לתקרה', 'ברזל זיון'], 'is-mat'], ['בעיות', ['חסרים פרופילי אלומיניום', 'תיאום שרוולים, קומה 4'], 'is-issue']];

// site notes and the topics AI puts them under; the first one is the voice note
const GROUPS = [
  ['איטום ורטיבות', [[SAID, true], ['ניסוי המטרה בחזית הדרומית, אין חדירת מים.'], ['שרוולים לצנרת ביוב מוקמו לפי התכנית.']]],
  ['בטיחות באתר', [['חסר מעקה זמני בפיר המעלית, קומה 4.'], ['הגידור פתוח בצד הרחוב, לסגור היום.'], ['תאורה זמנית לא תקינה ליד הרמפה.']]],
  ['שלד ובטון', [['הושלמה יציקת התקרה בקומה 5.'], ['הגיע ברזל לתקרת קומה 6, נבדקה תעודת משלוח.'], ['התקרה בקומה 5 צריכה אשפרה שבוע.']]],
];
// where each note lies before: x and y as parts of the free room, and a tilt (phones show the first two notes of each group)
const SCATTER = [[0.56, 0.02, -5], [0.02, 0.5, 4], [0.34, 0.9, -3], [0.72, 0.6, 6], [0.06, 0.04, 3], [0.4, 0.34, -4], [0.98, 0.28, -2], [0.7, 0.96, 3], [0.18, 0.76, 5]];

// invoice items and schedule tasks rarely share names; the last number is the task an item matches
const INVOICE = [['בטון ב-30 לתקרות', 'בוצע 74%', 1], ['ברזל זיון לקירות', 'בוצע 88%', 0], ['טיח פנים', 'בוצע 9%', 3], ['אבן לחזית דרום', 'בוצע 31%', 2]];
const SCHEDULE = [['שלד: קירות וגרעין', 'מתוכנן 95%'], ['שלד: תקרות 1–8', 'מתוכנן 85%'], ['מעטפת: חיפוי', 'מתוכנן 48%'], ['גמר: טיח', 'מתוכנן 12%']];
const KPIS = [['מתוכנן', 58, '%'], ['בפועל', 51, '%'], ['פיגור', 24, ' ימים']];

// [drawing, caption typed on site, mirrored]; the 8 most recent are ticked in advance
const PHOTOS = [[0, 'יציקת תקרה, קומה 5'], [4, 'ברזל לתקרת קומה 6'], [2, 'חזית דרומית'], [5, 'שרוולים, קומה 4'], [3, 'מחיצות, קומה 3'], [6, 'מבט ממערב'],
  [1, 'עבודות עפר'], [7, 'תקרת חניון'], [0, 'עגורן, צד צפון', true], [2, 'פיגומים, חזית מזרחית', true], [6, 'מבט מהרחוב', true], [4, 'ברזל, קומה 5', true]];
const SWAP = [5, 9];   // the project manager unticks one and ticks another

const RECIPIENTS = [['דנה כ׳', 'יזמית', true], ['יוסי ל׳', 'מנהל עבודה', true], ['רותם מ׳', 'מפקח', true], ['מאיה ש׳', 'צוות האתר', true], ['עמית ט׳', 'יועץ איטום', false]];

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
const mic = () => h('svg', { viewBox: '0 0 12 12' }, h('rect', { x: 4, y: 1, width: 4, height: 7, rx: 2 }), h('path', { d: 'M2.5 6a3.5 3.5 0 0 0 7 0M6 9.5V11', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2 }));
const wave = (n, cls = '') => h(`div.con-wave${cls}`, Array.from({ length: n }, (_, i) => h('i', { style: `height:${WAVE[i % WAVE.length]}px` })));

export default {
  id: 'construction',
  label: 'Construction · Hebrew',
  title: 'Construction supervision reporter',
  situation: 'Each developer gets a weekly status report. Its material was scattered: site photos, voice notes, diaries, a schedule, an invoice.',
  built: 'A Telegram bot for the site and a desktop app for the office, joined by Google Drive. Both in Hebrew.',
  changed: 'AI reads and sorts the material, and the app builds the PDF. A person picks the photos and presses send.',
  result: ['Reports ready', 'at a click'],
  how: ['Where the AI works', [
    ['Voice notes', 'Hebrew speech becomes text'],
    ['Diaries', 'workers, work done, materials, problems'],
    ['Site meetings', 'attendees, decisions, tasks'],
    ['Site notes', 'grouped by topic, with titles'],
    ['Progress', 'invoice items matched to schedule tasks'],
  ]],
  stack: 'Electron, React, Node.js on Google Cloud Functions, Telegram, Google Drive, Gmail, OpenAI (Whisper, GPT)',
  duration: 41,
  scenes: [
    { at: 0, say: 'On site, the supervisor picks a project in Telegram and sends a photo. The bot saves it to Drive.' },
    { at: 5.6, still: 11, say: 'A voice note in Hebrew: AI turns it into text, and the bot replies with the transcript.' },
    { at: 11.6, still: 17.8, say: 'In the office, AI reads the contractor’s diaries and builds the week’s workers table.' },
    { at: 18.2, still: 23.5, say: 'Loose site notes slide into groups, each with a short title.' },
    { at: 23.8, still: 28.7, say: 'AI matches invoice items to schedule tasks. Plain code then works out progress and delay.' },
    { at: 29, say: 'The project manager checks everything and changes the photo choice. People pick the photos, not AI.' },
    { at: 32.6, say: 'One click makes the PDF. It goes out only when the project manager presses send.' },
  ],
  build({ stage, tl, narrow }) {
    const he = { dir: 'rtl', lang: 'he' };

    // 1-2. on site: the bot on the supervisor's phone
    const keys = PROJECTS.map((p) => h('span', p));
    const m0 = h('div.con-bot', h('p', 'לאיזה פרויקט?'), h('div.con-keys', keys));
    const m1 = h('div.con-bot', h('b', 'מתחם הרימון · מצב שטח'), h('p', 'אפשר לשלוח תמונות, טקסט והקלטות.'));
    const m2 = h('div.con-me.is-photo', photo(0, 'con-shot'), h('p', 'יציקת תקרה, קומה 5'));
    const m3 = h('div.con-bot', h('p', '✓ התמונה נשמרה ב-Drive', h('span.con-undo', 'בטל')));
    const played = wave(narrow ? 26 : 18);
    const m4 = h('div.con-me.con-voice', h('span.con-play'), played, h('small', '0:06'));
    const said = h('span'), morph = wave(narrow ? 34 : 22, '.is-morph'), busy = h('small.con-busy', 'מתמלל…');
    const saved = h('span.con-tag', '✓ נשמר כהערת שטח');
    const m5 = h('div.con-bot.con-said', h('div.con-said-t', h('small', 'תמלול'), busy), h('div.con-said-b', morph, said), saved);
    const list = h('div.con-ph-list', m0, m1, m2, m3, m4, m5);
    const chatBox = h('div.con-ph-chat', list);
    const phone = h('div.con-phone', he, h('div.con-ph-top', h('i.con-mark'), h('div', h('b', 'בוט הפיקוח'), h('small', 'בוט')), h('span.con-demo', 'נתונים בדויים')),
      chatBox, h('div.con-ph-in', h('span', 'הודעה'), h('i.con-mic')));

    // Google Drive, where the bot saves and the app reads (not drawn on phones)
    const file = ([kind, name, when], cls = '') => h(`div.con-file${cls}`, h(`span.con-ic.is-${kind}`, kind), h('span', name), h('small', when));
    const newFiles = NEW_FILES.map((f) => file(f));
    const drive = h('div.mk-app.con-drive', he, h('div.mk-bar', h('span', 'Google Drive'), h('small', 'פיקוח › מתחם הרימון')),
      h('div.con-folders', FOLDERS.map((f, i) => h(i ? 'span' : 'span.is-on', f))), OLD_FILES.map((f) => file(f, '.is-old')), newFiles);

    // 3-6. the office app
    const tabs = ['יומנים', 'הערות', 'התקדמות', 'תמונות'].map((t) => h('span', t));
    const make = h('span.con-btn.is-main', 'הפק דוח');
    const head = h('div.con-head', h('strong', 'מתחם הרימון'), h('div.con-tabs', tabs), make);

    // 3. the contractor's diaries become the week's table
    const lines = [h('p', 'טפסנים 13 · ברזלנים 8'), h('p', 'חשמלאים 4, אינסטלטורים 5'), h('p', 'עוזרים ', h('s', '5'), ' 7'),
      h('p', 'יציקת תקרה ק׳ 5 – בוצע'), h('p', 'הגיע בטון + ברזל זיון'), h('p', 'חסרים פרופילי אלומ׳ !!')];
    const sheet = h('div.con-sheet.is-front', h('div.con-sheet-h', h('b', 'יומן עבודה יומי'), h('span', 'יום ג׳ 15.12')), h('small', 'קבלן ראשי · מתחם הרימון'), lines,
      h('svg.con-sign', { viewBox: '0 0 60 16' }, h('path', { d: 'M2 12 C8 2 12 14 18 7 S28 3 31 10 S40 13 44 6 S54 8 58 4' })));
    const diary = h('div.con-diary', ['b3', 'b2', 'b1', 'b0'].map((b) => h(`div.con-sheet.${b}`)), sheet);
    const arrow = narrow ? 'M6 2 V20 M1 15 L6 20 L11 15' : 'M22 6 H3 M8 1 L3 6 L8 11';
    const ai = h('div.con-ai', h('b', 'AI'), h('svg', { viewBox: narrow ? '0 0 12 22' : '0 0 24 12' }, h('path', { d: arrow })));
    const sums = DAYS.map((_, d) => CREW.reduce((s, row) => s + row[d + 1], 0));
    const avg = (a) => Math.round(a.reduce((s, v) => s + v, 0) / a.length);
    const day = (d, v) => h(d === 2 ? 'span.is-today' : 'span', v);
    const avgCells = CREW.map((row) => h('span.avg', avg(row.slice(1))));
    const totals = [...sums.map((_, d) => day(d, '0')), h('span.avg', '0')];
    const crewRows = CREW.map((row, i) => h('div.con-tr', h('span', row[0]), row.slice(1).map((v, d) => day(d, v)), avgCells[i]));
    const totalRow = h('div.con-tr.con-total', h('span', 'סה״כ'), totals);
    const table = h('div.con-table', h('div.con-tr.con-th', h('span', 'מקצוע'), DAYS.map((d, i) => day(i, d)), h('span.avg', 'ממוצע')), crewRows, totalRow);
    const boxes = LISTS.map(([title, items, kind]) => h(`div.con-box.${kind}`, h('b', title), (narrow ? items.slice(0, 1) : items).map((t) => h('span', t))));
    const v3 = h('div.con-view', h('div.con-line', h('b', 'יומני עבודה · 13.12–17.12'), h('span.con-chip', '5 יומנים')),
      h('div.con-dv', diary, ai, h('div', table, h('div.con-boxes', boxes))));

    // 4. loose notes slide into titled groups
    const W = narrow ? 296 : 512, H = narrow ? 300 : 250;
    const notes = [], titles = [];
    GROUPS.forEach(([name, all], g) => {
      const items = narrow ? all.slice(0, 2) : all;
      const left = narrow ? 0 : W - (g + 1) * 164 - g * 10, top = narrow ? g * 94 : 0, width = narrow ? W : 164;
      titles.push(h('div.con-gt', { style: `left:${left}px;top:${top}px;width:${width}px` }, name, h('small', `(${items.length})`)));
      items.forEach(([text, voice], k) => {
        const box = narrow ? { left: k ? 0 : 152, top: top + 28, w: 144, hh: 50 } : { left, top: top + 30 + k * 58, w: 164, hh: 50 };
        const el = h(`div.con-note${voice ? '.is-voice' : ''}`, { style: `left:${box.left}px;top:${box.top}px;width:${box.w}px;height:${box.hh}px` }, voice ? mic() : null, text);
        notes.push({ el, ...box });
      });
    });
    const grouped = h('span.con-chip', 'AI · לפי נושא');
    const v4 = h('div.con-view', h('div.con-line', h('b', `הערות מהשטח · ${notes.length}`), grouped), h('div.con-nv', titles, notes.map((n) => n.el)));

    // 5. AI matches invoice items to schedule tasks; plain code works out the numbers
    const item = ([name, note]) => h('div.con-item', h('b', name), h('small', note));
    const inv = INVOICE.map(item), sch = SCHEDULE.map(item);
    const ROW = narrow ? 44 : 38, TOP = 22, MID = narrow ? 30 : 76, linksH = TOP + 4 * ROW + 2;
    const yOf = (i) => TOP + 6 + i * ROW + (ROW - 6) / 2;
    const links = INVOICE.map(([, , j], i) => h('path', { d: `M${MID} ${yOf(i)} C${MID / 2} ${yOf(i)} ${MID / 2} ${yOf(j)} 0 ${yOf(j)}` }));
    const kpis = KPIS.map(([name, n, unit], i) => {
      const num = h('span', '0');
      tl.count(num, 0, n, 27.2 + i * 0.15, 0.9);
      return h(`div.con-kpi.k${i}`, h('span', name), h('strong', num, unit));
    });
    const matched = h('span.con-chip', 'AI · התאמה'), calcT = h('span.con-calc-t', 'חישוב');
    const v5 = h('div.con-view', h('div.con-line', h('b', 'התקדמות: מתוכנן מול בפועל'), matched),
      h('div.con-match', h('div', h('h4', 'חשבון חלקי #7'), inv), h('svg.con-links', { viewBox: `0 0 ${MID} ${linksH}`, width: MID, height: linksH }, links), h('div', h('h4', 'לוח זמנים'), sch)),
      h('div.con-calc', calcT, kpis));

    // 6. the photos: the 8 most recent are ticked, the project manager changes the choice
    const tiles = PHOTOS.map(([d, cap, flip]) => h('div.con-tile', photo(d, flip ? 'con-photo.is-flip' : 'con-photo'), h('span.con-cap', cap), h('span.con-check')));
    const count = h('span.con-chip.is-count', 'בדוח 8/8');
    const v6 = h('div.con-view', h('div.con-line', h('b', 'תמונות מהשטח · 12'), count), h('div.con-tiles', tiles),
      h('small.con-pnote', 'נבחרו 8 האחרונות. מנהל הפרויקט קובע מה נכנס לדוח.'));

    const app = h('div.mk-app.con', he, h('div.mk-bar', h('span', 'דוחות פיקוח'), h('span.con-demo', 'נתונים בדויים')),
      h('div.con-main', head, v3, v4, v5, v6));

    // 7. page one of the report, then the send window
    const pair = (a, b) => h('div.con-rp-two', [a, b].map(([label, value, cls]) => h('span', h('small', label), h(cls ? `b.${cls}` : 'b', value))));
    const rpBoxes = [['התקדמות', pair(['מתוכנן', '58%', 'is-plan'], ['בפועל', '51%', 'is-act'])], ['פיגור מהתכנון', h('b.is-late', '24 ימים')],
      ['תמהיל דירות', pair(['סה״כ', '32'], ['נמכרו', '6'])], ['פועלים ביום', h('b', '33')]].map(([label, value]) => h('div.con-rp-box', h('small', label), value));
    const rpTable = h('div.con-rp-table', h('div', h('span', 'מקצוע'), DAYS.map((d) => h('span', d)), h('span', 'ממוצע')),
      CREW.slice(0, 3).map((row) => h('div', h('span', row[0]), row.slice(1).map((v) => h('span', v)), h('span', avg(row.slice(1))))));
    const page = h('div.con-page', he,
      h('div.con-rp-head', h('div', h('strong', 'דוח סטטוס שבועי ליזם'), h('span', 'מתחם הרימון, עיר לדוגמה'), h('small', '17.12.2026')), h('i.con-mark')),
      h('div.con-rp-h', '1. סיכום מנהלים'), h('div.con-rp-kpis', rpBoxes),
      h('div.con-rp-h', '2. עבודה באתר'), rpTable,
      LISTS.map(([, items, kind]) => h(`div.con-rp-strip.${kind}`, items[0])),
      h('div.con-rp-h', '3. פיקוח אתר'), h('div.con-rp-photos', [0, 4].map((i) => photo(i))));
    const sent = [];
    const recs = RECIPIENTS.map(([name, role, on]) => {
      const s = h(on ? 'span.con-sent' : 'span', on ? '✓ נשלח' : '');
      if (on) sent.push(s);
      return h(`div.con-rec${on ? '.is-on' : ''}`, h('i'), h('b', name), h('small', role), s);
    });
    const send = h('span.con-btn.is-main', 'שלח');
    const before = h('small', 'עותק יישמר בתיקיית הפרויקט'), after = h('small.con-done', '✓ נשלח. עותק נשמר ב-Drive');
    const mail = h('div.mk-app.con-send', he, h('div.mk-bar', h('span', 'שליחת הדוח'), h('small', '4 נמענים')),
      h('div.con-mail', h('div.con-fld', h('small', 'נושא'), h('span', 'דוח סטטוס שבועי · מתחם הרימון')), h('div.con-fld.is-to', h('small', 'אל')), recs,
        narrow ? null : h('p.con-msg', 'מצורף הדוח השבועי. נשמח לענות על שאלות.'), h('span.con-att', h('i', 'PDF'), 'דוח שבועי 24')),
      h('div.con-foot', send, h('div.con-foot-t', before, after)));

    stage.append(phone, drive, app, page, mail);

    // 1. pick the project, send a photo; the bot saves it to Drive
    tl.show(phone, 0, 0.4, 6).hide(phone, 11.2, 0.35);
    tl.show(drive, 0.3, 0.4, 6).hide(drive, 11.2, 0.35);
    tl.show(m0, 0.3, 0.3);
    pointer(stage, tl, [{ at: 1.3, to: keys[0], click: true }], 1.9);
    tl.cls(keys[0], 'is-on', 1.4);
    tl.show(m1, 1.7, 0.3).show(m2, 2.4, 0.4).show(m3, 3.4, 0.3);
    newFiles.forEach((f, i) => tl.show(f, [3.6, 6.4, 10.2][i], 0.4, 6).cls(f, 'is-new', [3.6, 6.4, 10.2][i], [6.4, 10.2, 99][i]));

    // 2. a voice note; its sound wave turns into a line of text
    tl.show(m4, 5.8, 0.3);
    [...played.children].forEach((bar, i, all) => tl.cls(bar, 'is-played', 6.2 + (i * 1.2) / all.length));
    tl.show(m5, 7.8, 0.3).hide(busy, 8.5, 0.2);
    [...morph.children].forEach((bar, i, all) => tl.to(bar, { opacity: [1, 0], scale: [1, 0.3] }, 8.4 + (i * 1.3) / all.length, 0.25));
    tl.type(said, SAID, 8.4, 1.4).show(saved, 10, 0.3, 4);
    const scrolls = [[2.3, m2], [3.3, m3], [5.7, m4], [7.7, m5]];
    tl.call(0, 1, (_, t) => {   // the chat scrolls so the newest message stays in view
      let y = 0;
      for (const [at, el] of scrolls) {
        const target = Math.max(0, el.offsetTop + el.offsetHeight + 10 - chatBox.clientHeight);
        y += (Math.max(y, target) - y) * ease.out(Math.min(1, Math.max(0, (t - at) / 0.5)));
      }
      list.style.transform = `translateY(${-y}px)`;
    });

    // 3. the diaries
    tl.show(app, 11.5, 0.5, 8);
    const TAB = [11.5, 18.2, 23.8, 29, 99];
    tabs.forEach((t, i) => tl.cls(t, 'is-on', TAB[i], TAB[i + 1]));
    tl.show(v3, 11.7, 0.4, 0).hide(v3, 18, 0.3);
    tl.show(diary, 11.9, 0.5, 12).show(ai, 12.6, 0.4, 0);
    const lit = [13, 13.6, 14.2, 15.2, 15.7, 16.2];
    lines.forEach((l, i) => tl.cls(l, 'is-lit', lit[i]));
    tl.to(table.firstChild, { opacity: [0, 1] }, 12.8, 0.3);
    crewRows.forEach((row, i) => tl.to(row, { opacity: [0, 1] }, [13.1, 13.3, 13.7, 13.9, 14.3][i], 0.35));
    tl.to(totalRow, { opacity: [0, 1] }, 14.7, 0.35);
    [...sums, avg(sums)].forEach((v, i) => tl.count(totals[i], 0, v, 14.7 + i * 0.06, 0.8));
    boxes.forEach((b, i) => tl.show(b, [15.3, 15.8, 16.3][i], 0.4, 6));
    avgCells.forEach((c) => tl.cls(c, 'is-lit', 16.8));

    // 4. the notes
    tl.show(v4, 18.3, 0.4, 0).hide(v4, 23.6, 0.3);
    notes.forEach(({ el, left, top, w, hh }, n) => {
      const [fx, fy, tilt] = SCATTER[n];
      tl.to(el, { opacity: [0, 1] }, 18.5 + n * 0.1, 0.35);
      tl.to(el, { x: [fx * (W - w) - left, 0], y: [fy * (H - hh) - top, 0], rotate: [tilt, 0] }, 20.3 + n * 0.06, 0.9, ease.inOut);
    });
    tl.show(grouped, 20, 0.3, 4);
    titles.forEach((t, g) => tl.show(t, 21 + g * 0.15, 0.4, 6));

    // 5. progress
    tl.show(v5, 23.9, 0.4, 0).hide(v5, 28.8, 0.3);
    inv.forEach((x, i) => tl.show(x, 24.1 + i * 0.08, 0.3, 6));
    sch.forEach((x, i) => tl.show(x, 24.3 + i * 0.08, 0.3, 6));
    tl.show(matched, 24.7, 0.3, 4);
    INVOICE.forEach(([, , j], i) => {
      const at = 25 + i * 0.45;
      tl.draw(links[i], at, 0.5).cls(inv[i], 'is-lit', at).cls(sch[j], 'is-lit', at + 0.35);
    });
    tl.show(calcT, 26.9, 0.3, 4);
    kpis.forEach((k, i) => tl.show(k, 27 + i * 0.12, 0.4, 6));

    // 6. the photos
    tl.show(v6, 29.1, 0.4, 0);
    tiles.forEach((t, i) => tl.to(t, { opacity: [0, 1] }, 29.2 + i * 0.04, 0.3));
    tiles.slice(0, 8).forEach((t, i) => tl.cls(t, 'is-on', 29.6 + i * 0.05, i === SWAP[0] ? 30.6 : Infinity));
    tl.cls(tiles[SWAP[1]], 'is-on', 31.4);
    tl.call(0, 1, (_, t) => {
      const s = `בדוח ${8 - (t >= 30.6) + (t >= 31.4)}/8`;
      if (count.textContent !== s) count.textContent = s;
    });
    pointer(stage, tl, [{ at: 30.6, to: tiles[SWAP[0]], click: true }, { at: 31.4, to: tiles[SWAP[1]], click: true }, { at: 32.4, to: make, click: true }], 32.9);

    // 7. the report, then sending it
    tl.to(app, { opacity: [1, 0.3] }, 32.8, 0.5);
    tl.to(page, { opacity: [0, 1], y: [-26, 0], scale: [1.05, 1] }, 32.9, 1);
    tl.show(mail, 34.4, 0.5, 14);
    pointer(stage, tl, [{ at: 36.4, to: send, click: true }], 37);
    sent.forEach((s, i) => tl.show(s, 36.8 + i * 0.3, 0.3, 4));
    tl.hide(before, 38.1, 0.2).show(after, 38.2, 0.3, 4);
  },
};
