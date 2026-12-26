import { h, pointer, ease } from './timeline.js';

// Workflow names are generic; titles, dates, counts and the website are invented.
const ICONS = {
  clock: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M10 6v4l3 2',
  agent: 'M6 7h8a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM10 3v4M8 11h.01M12 11h.01',
  model: 'M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6z',
  table: 'M4 4h12v12H4zM4 8h12M8 8v8',
  loop: 'M15.5 8A6 6 0 0 0 5 6L3.5 8M3.5 4v4h4M4.5 12A6 6 0 0 0 15 14l1.5-2M16.5 16v-4h-4',
  globe: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M3 10h14M10 3c-3 3-3 11 0 14M10 3c3 3 3 11 0 14',
  check: 'M4 10.5 8 14.5 16 6',
  alert: 'M10 4 17 16H3zM10 8.5v3.5M10 14h.01',
  page: 'M5 3h7l3 3v11H5z',
  flow: 'M2 10h3M15 10h3M5 7h4v6H5zM11 7h4v6h-4zM9 10h2',
  doc: 'M4 3h12v14H4zM7 7h6M7 10h6M7 13h4',
  search: 'M9 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12.6 12.6 16.5 16.5',
  home: 'M3 9l7-6 7 6v8H3z',
  inbox: 'M3 11l2-7h10l2 7v5H3zM3 11h4l1 2h4l1-2h4',
  book: 'M4 4h5a2 2 0 0 1 2 2v11a2 2 0 0 0-2-2H4zM16 4h-3a2 2 0 0 0-2 2v11a2 2 0 0 1 2-2h3z',
  calendar: 'M3 5h14v12H3zM3 9h14M7 3v4M13 3v4',
  if: 'M3 10h5l6-5h3M8 10l6 5h3',
  code: 'M7 4C5 4 5 6 5 8s-1 2-2 2c1 0 2 0 2 2s0 4 2 4M13 4c2 0 2 2 2 4s1 2 2 2c-1 0-2 0-2 2s0 4-2 4',
  split: 'M3 10h5M8 10l7-5M8 10l7 5M8 10h7',
  merge: 'M3 5l6 5-6 5M9 10h8',
  site: 'M3 4h14v12H3zM3 7.5h14M6 11h4M6 13.5h6',
  share: 'M14.5 6a2 2 0 1 0 0-.01M5.5 10a2 2 0 1 0 0-.01M14.5 14a2 2 0 1 0 0-.01M7.3 9.1l5.4-2.2M7.3 10.9l5.4 2.2',
  grid: 'M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z',
  key: 'M3 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0M9 10h8M15 10v3',
  help: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M8 8a2 2 0 1 1 2.5 2c-.5.2-.5.7-.5 1.2M10 14h.01',
  fit: 'M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4',
  plus: 'M10 4v12M4 10h12',
  minus: 'M4 10h12',
  lock: 'M6 9V6a4 4 0 0 1 8 0v3M4 9h12v8H4z',
};
const icon = (name) => h('svg', { viewBox: '0 0 20 20', width: 20, height: 20 }, h('path', { d: ICONS[name] }));

// n8n node types: icon and colour
const TYPES = {
  schedule: ['clock', '#f0a35a'], notion: ['doc', '#e8ecf3'], if: ['if', '#4cc38a'], loop: ['loop', '#5bc8b0'],
  agent: ['agent', '#d6dff2'], code: ['code', '#f59e5b'], http: ['globe', '#7fa3ff'], split: ['split', '#b18cf0'],
  merge: ['merge', '#5bc8e0'], model: ['model', '#d6dff2'], tool: ['book', '#d6dff2'], site: ['site', '#7fa3ff'],
  share: ['share', '#b18cf0'], error: ['alert', '#e58c8c'],
};
const PORTS = { if: ['true', 'false'], loop: ['done', 'loop'], site: ['success', 'error'] };
const HOOKS = [[-40, 'Chat model*'], [0, 'Memory'], [40, 'Tool']];

// The 14 workflows
const WORKFLOWS = ['Trend intake', 'Forward planning', 'Draft production', 'Article regeneration', 'Blog translation', 'Blog images',
  'Rolling scheduling', 'Publish ready posts', 'Archive maintenance', 'Social forward planning', 'Social content generation',
  'Social regeneration', 'Social translation', 'Social images and publishing'];

// Workflows on a canvas: notes [x, y, w, h, title, colour], nodes [key, name, subtitle, type, x, y] (centres),
// wires [from, port, to, items, route]; the wires with items come first, in the order of the run
const DRAFT = {
  name: 'Draft production', w: 1060, h: 600,
  notes: [[15, 50, 430, 200, 'Find the posts due this week', 'yellow'], [455, 50, 500, 262, 'Write it with the brand guide', 'blue'],
    [15, 340, 425, 250, 'Make the images', 'green'], [450, 340, 390, 250, 'Translate into five languages', 'purple'], [850, 340, 205, 250, 'Save to Notion', 'yellow']],
  nodes: [['t', 'Every 2 hours', 'Schedule', 'schedule', 60, 150], ['g', 'Get planned posts', 'Notion: get many', 'notion', 170, 150],
    ['d', 'Due this week?', 'If', 'if', 280, 150], ['l', 'Loop over posts', 'Loop over items', 'loop', 390, 150],
    ['b', 'Get brand guide', 'Notion: get page', 'notion', 510, 150], ['a', 'Write the article', 'AI Agent', 'agent', 650, 150],
    ['m', 'Chat model', '', 'model', 610, 262], ['k', 'Knowledge base', '', 'tool', 690, 262],
    ['f', 'Format the article', 'Code', 'code', 795, 150], ['c', 'Passes the checks?', 'If', 'if', 900, 150],
    ['p', 'Write image prompts', 'AI Agent', 'agent', 130, 440], ['m2', 'Chat model', '', 'model', 90, 545],
    ['i', 'Make 3 images', 'HTTP Request', 'http', 275, 440], ['u', 'Upload the images', 'HTTP Request', 'http', 380, 440],
    ['s', 'Split by language', 'Split out', 'split', 500, 440], ['r', 'Translate', 'AI Agent', 'agent', 640, 440],
    ['m3', 'Chat model', '', 'model', 600, 545], ['j', 'Merge languages', 'Merge', 'merge', 780, 440],
    ['n', 'Save the drafts', 'Notion: create pages', 'notion', 900, 440], ['x', 'Set to Drafted', 'Notion: update page', 'notion', 1005, 440]],
  wires: [['t', '', 'g', '1 item'], ['g', '', 'd', '12 items'], ['d', 'true', 'l', '4 items'], ['l', 'loop', 'b', '1 item'], ['b', '', 'a', '1 item'],
    ['a', '', 'f', '1 item'], ['f', '', 'c', '1 item'], ['c', 'true', 'p', '1 item', 'wrap'], ['p', '', 'i', '3 items'], ['i', '', 'u', '3 items'],
    ['u', '', 's', '1 item'], ['s', '', 'r', '5 items'], ['r', '', 'j', '5 items'], ['j', '', 'n', '1 item'], ['n', '', 'x', '6 items'],
    ['c', 'false', 'a', '', 'over'], ['m', '', 'a', '', 'sub'], ['k', '', 'a', '', 'sub'], ['m2', '', 'p', '', 'sub'], ['m3', '', 'r', '', 'sub']],
  run: ['t', 'g', 'd', 'l', 'b', 'a', 'f', 'c', 'p', 'i', 'u', 's', 'r', 'j', 'n', 'x'],
  helpers: { a: ['m', 'k'], p: ['m2'], r: ['m3'] },
};
const PUBLISH = {
  name: 'Publish ready posts', w: 820, h: 330,
  notes: [[15, 40, 790, 275, 'Publish what is ready, every morning at eight', 'blue']],
  nodes: [['t', 'Daily at 8:00', 'Schedule', 'schedule', 60, 150], ['g', 'Get ready posts', 'Notion: get many', 'notion', 170, 150],
    ['l', 'Loop over posts', 'Loop over items', 'loop', 280, 150], ['u', 'Upload the images', 'HTTP Request', 'http', 390, 150],
    ['w', 'Create the post', 'WordPress: create', 'site', 500, 150], ['s', 'Share on social', 'HTTP Request', 'share', 610, 150],
    ['n', 'Mark published', 'Notion: update page', 'notion', 725, 150], ['e', 'Tell the team', 'Error branch', 'error', 610, 255]],
  wires: [['t', '', 'g', '1 item'], ['g', '', 'l', '6 items'], ['l', 'loop', 'u', '1 item'], ['u', '', 'w', '3 items'], ['w', 'success', 's', '1 item'],
    ['s', '', 'n', '1 item'], ['w', 'error', 'e', '']],
  run: ['t', 'g', 'l', 'u', 'w', 's', 'n'],
  helpers: {},
};

// The blog calendar in Notion: [title, status, date]; a title with * is planned by the agent
const ROWS = [
  ['Packing list for a city break', 'Published', 'Jan 5'],
  ['Night trains across Europe', 'Published', 'Jan 8'],
  ['Data abroad on a budget', 'Ready', 'Jan 12'],
  ['First trip with kids', 'Drafted', 'Jan 15'],
  ['*Phone in Japan: what to know', 'Planned', 'Jan 19'],
  ['*City walks with offline maps', 'Planned', 'Jan 22'],
  ['*Window seat or aisle?', 'Planned', 'Jan 26'],
  ['*Five apps for the metro', 'Planned', 'Jan 29'],
];
const TRANSLATIONS = [['DE', 'Handy in Japan: das Wichtigste'], ['IT', 'Il telefono in Giappone'], ['PT', 'Celular no Japão: o essencial'], ['FR', 'Votre téléphone au Japon'], ['ES', 'Tu móvil en Japón']];
const STATUS = { Planned: '', Drafted: 'is-yellow', Ready: 'is-green', Published: 'is-blue', Regenerate: 'is-red' };
const ROW = 26;

const tag = (text, kind = '') => h(`span.cnt-tag${kind && '.' + kind}`, text);
const lang = (code) => tag(code, 'l-' + code.toLowerCase());

// Pictures the workflow makes, drawn as simple shapes
const mountain = (cls) => h(`svg.${cls}`, { viewBox: '0 0 320 140', preserveAspectRatio: 'xMidYMid slice' }, h('rect', { width: 320, height: 140, fill: '#dfe8ff' }),
  h('circle', { cx: 250, cy: 38, r: 16, fill: '#fff' }), h('path', { d: 'M40 118 150 34 q10 -8 20 0 L292 118Z', fill: '#2754c5' }),
  h('path', { d: 'M126 52 150 34 q10 -8 20 0 L194 52 l-10 -5 -9 8 -9 -7 -10 7 -8 -7Z', fill: '#fff' }), h('path', { d: 'M0 112H320V140H0Z', fill: '#1e40af' }),
  h('path', { d: 'M40 124h22M90 130h30M210 126h26', stroke: '#93b4f5', 'stroke-width': 2 }));
const city = () => h('svg.cnt-pic', { viewBox: '0 0 320 140', preserveAspectRatio: 'xMidYMid slice' }, h('rect', { width: 320, height: 140, fill: '#1c2a52' }),
  [[20, 60, 40], [66, 40, 34], [106, 74, 30], [142, 30, 44], [192, 56, 36], [234, 44, 30], [270, 70, 40]].map(([x, y, w]) => h('rect', { x, y, width: w, height: 140 - y, fill: '#2754c5' })),
  [[28, 70], [44, 82], [74, 52], [86, 66], [150, 44], [166, 58], [176, 80], [200, 68], [214, 90], [242, 56], [280, 82], [294, 96]].map(([x, y]) => h('rect', { x, y, width: 6, height: 5, fill: '#fbd38d' })),
  h('path', { d: 'M0 118H320', stroke: '#93b4f5', 'stroke-width': 3 }), h('rect', { x: 120, y: 108, width: 80, height: 10, rx: 4, fill: '#e8eefb' }));

/* An n8n canvas: a world of sticky notes, nodes and wires, seen through a camera */
function canvas(spec, narrow) {
  const W = narrow ? 316 : 536, H = narrow ? 364 : 304;
  const by = Object.fromEntries(spec.nodes.map((n) => [n[0], n]));
  const half = (n) => (n[3] === 'agent' ? 60 : n[3] === 'model' || n[3] === 'tool' ? 20 : 25);
  const out = (n, port) => {
    const ports = PORTS[n[3]], dy = ports ? (ports.indexOf(port) === 1 ? 10 : -10) : 0;
    return [n[4] + half(n), n[5] + dy];
  };
  const els = {};
  for (const n of spec.nodes) {
    const [key, name, sub, type, x, y] = n, [ic, colour] = TYPES[type];
    const kind = type === 'schedule' ? 'trigger' : type === 'agent' ? 'wide' : type === 'model' || type === 'tool' ? 'sub' : 'plain';
    const box = h('div.n8-box', { style: `--c:${colour}` }, icon(ic), h('i.n8-ok', icon('check')));
    if (kind !== 'sub') box.append(h('i.n8-in'));
    if (kind === 'sub') box.append(h('i.n8-top'));
    else if (PORTS[type]) PORTS[type].forEach((p, i) => box.append(h(`i.n8-out.is-${i ? 'low' : 'high'}`), h(`span.n8-port.is-${i ? 'low' : 'high'}`, p)));
    else box.append(h('i.n8-out'));
    if (kind === 'wide') {
      box.append(h('div', h('b', name), h('small', sub)));
      HOOKS.forEach(([dx, label]) => box.append(h('i.n8-hook', { style: `left:${60 + dx}px` }), h('span.n8-hook-name', { style: `left:${60 + dx}px` }, label)));
    }
    els[key] = h(`div.n8-node.is-${kind}`, { style: `left:${x}px;top:${y}px` }, kind === 'trigger' ? h('span.n8-bolt') : null, box,
      kind === 'wide' ? null : h('div.n8-label', h('b', name), sub ? h('small', sub) : null));
  }
  const base = [], lit = [], counts = [];
  for (const [from, port, to, items, route] of spec.wires) {
    const a = by[from], b = by[to];
    let d, mx, my;
    if (route === 'sub') d = `M${a[4]} ${a[5] - 20}V${b[5] + 25}`;
    else {
      const [sx, sy] = out(a, port), ex = b[4] - half(b), ey = b[5];
      if (route === 'wrap') {
        const ym = sy + 172, r = 26;
        d = `M${sx} ${sy}C${sx + r} ${sy} ${sx + r} ${ym} ${sx} ${ym}H${ex}C${ex - r} ${ym} ${ex - r} ${ey} ${ex} ${ey}`; mx = (sx + ex) / 2; my = ym - 6;
      } else if (route === 'over') {
        const top = 84, r = 30;
        d = `M${sx} ${sy}C${sx + r} ${sy} ${sx + r} ${top} ${sx} ${top}H${ex - 4}C${ex - r - 10} ${top} ${ex - r} ${ey} ${ex} ${ey}`;
      } else {
        const c = Math.max(26, (ex - sx) / 2);
        d = `M${sx} ${sy}C${sx + c} ${sy} ${ex - c} ${ey} ${ex} ${ey}`;
        [mx, my] = port ? [ex - 16, ey - 6] : [(sx + ex) / 2, Math.min(sy, ey) - 6];   // past the port's own label
      }
    }
    base.push(h(`path${route === 'sub' ? '.is-sub' : ''}`, { d }));
    if (items) {
      lit.push(h('path.is-lit', { d }));
      counts.push(h('span.n8-count', { style: `left:${mx}px;top:${my}px` }, items));
    }
  }
  const notes = spec.notes.map(([x, y, w, hh, title, colour]) => h(`div.n8-note.is-${colour}`, { style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, h('b', title)));
  const world = h('div.n8-world', { style: `width:${spec.w}px;height:${spec.h}px` }, notes, h('svg.n8-wires', { width: spec.w, height: spec.h }, base, lit), counts, Object.values(els));
  const toast = h('div.n8-toast', icon('check'), 'Workflow executed successfully');
  const head = h('div.cnt-head', h('div.cnt-path', narrow ? null : [h('span', 'Content factory'), h('i', '/')], h('b', spec.name)),
    narrow ? null : h('div.cnt-switch', h('span.is-here', 'Editor'), h('span', 'Executions')), h('span.cnt-live', h('i'), 'Published'));
  const zoom = h('div.n8-zoom', ['fit', 'plus', 'minus'].map((i) => h('span', icon(i))));
  const view = h('div.cnt-view.cnt-n8n', head, h('div.n8-canvas', world, zoom, toast));

  // the camera: which point of the world is in the middle, and how close
  const fit = Math.min((W - 24) / spec.w, (H - 24) / spec.h);
  const frame = (cx, cy, s) => [W / 2 - s * cx, H / 2 - s * cy, s];
  const overview = frame(spec.w / 2, spec.h / 2, fit);
  let cam = overview;
  const move = (tl, to, at, dur) => { tl.to(world, { x: [cam[0], to[0]], y: [cam[1], to[1]], scale: [cam[2], to[2]] }, at, dur, ease.inOut); cam = to; };
  const near = (key, s) => {   // a frame on a node, kept inside the world
    const n = by[key], vw = W / s, vh = H / s;
    const cx = Math.min(Math.max(n[4], vw / 2 - 10), spec.w - vw / 2 + 10);
    const cy = Math.max(n[5] + 45, vh / 2 - 10);
    return frame(cx, cy, s);
  };
  const start = (tl, f) => { tl.to(world, { x: [f[0], f[0]], y: [f[1], f[1]], scale: [f[2], f[2]] }, 0, 0.01); cam = f; };
  return { view, els, lit, counts, toast, move, near, overview, start };
}

/* Runs the nodes one after another: each lights up, then its wire and item count. With follow, the camera goes along at that scale. */
function run(tl, wf, spec, start, step, follow) {
  spec.run.forEach((k, i) => {
    const t = start + i * step;
    if (follow) wf.move(tl, wf.near(k, follow), t - 0.15, Math.min(0.5, step));
    tl.cls(wf.els[k], 'is-on', t, t + step).cls(wf.els[k], 'is-done', t + step);
    (spec.helpers[k] || []).forEach((m) => tl.cls(wf.els[m], 'is-on', t + 0.1, t + step).cls(wf.els[m], 'is-done', t + step));
    if (i < spec.run.length - 1) {
      tl.draw(wf.lit[i], t + step - 0.1, 0.3);
      tl.to(wf.counts[i], { opacity: [0, 1] }, t + step + 0.1, 0.3);
    }
  });
  return start + spec.run.length * step;
}

export default {
  id: 'content',
  label: 'Travel eSIM · n8n and Notion',
  title: 'Content factory',
  situation: 'A travel eSIM provider needed a steady flow of blog and social posts in six languages.',
  built: 'Two AI agents, one for the blog and one for social, working through fourteen n8n workflows.',
  changed: 'The team runs it all from one Notion calendar and can overrule any step.',
  stack: 'n8n, Notion, WordPress, Postiz, Claude and GPT models',
  duration: 44.5,
  scenes: [
    { at: 0, still: 6, say: 'Fourteen n8n workflows run the factory, from the morning news to publishing.' },
    { at: 6.5, still: 12, say: 'It looks four weeks ahead in Notion and fills the gaps in the calendar.' },
    { at: 12.5, still: 23.5, say: 'For each post, one workflow writes the article, makes the images and translates it.' },
    { at: 24, say: 'The drafts come back to Notion, one row for each language.' },
    { at: 29, still: 32, say: 'The team reviews it in Notion and sets the status: Ready, or Regenerate with a note.' },
    { at: 34.5, say: 'Every morning at eight, n8n publishes what is ready: the article, its images and every language.' },
  ],
  build({ stage, tl, narrow }) {
    // the browser tabs
    const tabs = [h('span.cnt-tab', icon('flow'), 'n8n'), h('span.cnt-tab', icon('doc'), 'Notion'), h('span.cnt-tab', icon('globe'), 'Travel notes')];
    const bar = h('div.cnt-tabs', tabs, h('span.cnt-meta', '14 workflows · 2 agents'));
    tl.call(0, 0.01, (p, t) => {
      const open = t >= 38.8 ? 2 : (t >= 6.5 && t < 12.5) || (t >= 24 && t < 34.5) ? 1 : 0;
      tabs.forEach((tab, i) => tab.classList.toggle('is-here', i === open));
    });

    // 1. n8n: all the workflows
    const cards = WORKFLOWS.map((name, i) => h('div.n8-wf', h('div', h('b', name), h('small', i < 2 ? 'Last run today, 06:00' : `Last updated ${i % 3 + 2} days ago`)),
      h('span.n8-badge', h('i'), h('em.is-pub', 'Published'), h('em.is-run', 'Running'))));
    const list = h('div', cards);
    const home = h('div.cnt-view.n8-home', h('nav', ['home', 'grid', 'key', 'help'].map(icon)),
      h('div', h('b.n8-h', 'Overview'), h('small.n8-sub', 'Workflows, credentials and executions'),
        h('div.n8-tabs', h('span.is-here', 'Workflows ', h('em', '14')), h('span', 'Credentials'), h('span', 'Executions')), h('div.n8-list', list)));

    // 3 and 6. n8n: drafting and publishing
    const draft = canvas(DRAFT, narrow), publish = canvas(PUBLISH, narrow);

    // 2, 4 and 5. Notion: the blog calendar
    const side = narrow ? null : h('div.cnt-side',
      h('div.cnt-ws', h('i', 'C'), h('b', 'Content team')),
      [['search', 'Search'], ['home', 'Home'], ['inbox', 'Inbox']].map(([i, t]) => h('div', icon(i), t)),
      h('small', 'Production'),
      [['book', 'Brand knowledge'], ['globe', 'Blog calendar'], ['calendar', 'Social calendar'], ['page', 'Guidebook']].map(([i, t]) => h(t === 'Blog calendar' ? 'div.is-here' : 'div', icon(i), t)));
    const row = (name, status, code, date, cls = '') => h(`div.cnt-row${cls}`, h('span.cnt-name', icon('page'), h('span', name)), h('span', tag(status, STATUS[status])), h('span', lang(code)), h('span.cnt-date', date));
    const rows = ROWS.map(([name, status, date], i) => {
      const el = row(name.replace('*', ''), status, 'EN', date);
      el.style.top = i * ROW + 'px';
      return el;
    });
    const subs = TRANSLATIONS.map(([code, name], k) => {
      const el = row(name, 'Drafted', code, 'Jan 19', '.is-sub');
      el.style.top = (5 + k) * ROW + 'px';
      return el;
    });
    const slide = h('div', rows, subs);
    const table = h('div.cnt-table', h('div.cnt-row.cnt-thead', h('span', 'Aa  Name'), h('span', 'Status'), h('span', 'Lang'), h('span.cnt-date', 'Publish')), h('div.cnt-rows', slide));
    const lines = [100, 94, 98, 88, 62].map((w) => h('i.cnt-line', { style: `width:${w}%` }));
    const state = tag('Drafted', 'is-yellow');
    const options = [tag('Drafted', 'is-yellow'), tag('Ready', 'is-green'), tag('Regenerate', 'is-red')].map((t) => h('div', t));
    const menu = h('div.cnt-menu', options);
    const prop = (name, ...value) => h('div.cnt-prop', h('span', name), h('div', value.flat()));
    const peek = h('div.cnt-peek', h('div.cnt-top', h('span', '» Blog calendar'), h('span', 'Open as page')), h('strong', 'Phone in Japan: what to know'),
      prop('Status', state, menu), prop('Language', lang('EN')), prop('Translations', TRANSLATIONS.map(([code]) => lang(code))), prop('Publish', 'Jan 19, 08:00'),
      h('div.cnt-body', mountain('cnt-photo'), h('div', lines)));
    const main = h('div.cnt-main', h('div.cnt-top', h('span', 'Production', h('i', '/'), 'Blog calendar'), narrow ? null : h('span', 'Edited just now')),
      h('div.cnt-title', icon('globe'), 'Blog calendar'), h('div.cnt-views', h('span', icon('table'), 'Table'), h('b', 'New')), table);
    const notion = h('div.cnt-view.cnt-notion', side, main, peek);

    // 6. the website
    const title = h('h4', 'Phone in Japan: what to know');
    const pills = ['EN', 'DE', 'IT', 'PT', 'FR', 'ES'].map((c) => h('span', c));
    const address = h('span', 'yoursite.com/blog/phone-in-japan');
    const para = (ws) => h('div.cnt-para', ws.map((w) => h('i', { style: `width:${w}%` })));
    const hero = mountain('cnt-pic');
    const page = h('div.cnt-page', h('div.cnt-site-nav', h('b', h('i'), 'Travel notes'), narrow ? null : h('span', 'Guides', h('em', 'Destinations'), h('em', 'Help'))),
      h('article', h('span.cnt-kicker', 'Travel tips'), title, h('p.cnt-by', 'Jan 19 · 4 min read'), h('div.cnt-langs', pills), hero,
        para([100, 96, 99, 70]), city(), para([98, 100, 84])));
    const site = h('div.cnt-view.cnt-site', h('div.cnt-url', icon('lock'), address), h('div.cnt-scroll', page));

    stage.append(h('div.mk-app.cnt', bar, home, notion, draft.view, publish.view, site));

    // 1. the list of workflows; the morning ones run
    [[0, 0.8, 2.3], [1, 1.9, 3.3]].forEach(([i, from, to]) => tl.cls(cards[i], 'is-running', from, to));
    const listHeight = narrow ? 298 : 238;
    tl.to(list, { y: [0, -(WORKFLOWS.length * 46 - 6 - listHeight)] }, 3.4, 2.4, ease.inOut);
    tl.hide(home, 6.2, 0.3);

    // 2. the calendar fills four weeks ahead
    tl.show(notion, 6.5, 0.4, 6);
    rows.slice(4).forEach((r, i) => {
      const t = 7.8 + i * 0.75;
      tl.show(r, t, 0.4, 6).cls(r, 'is-new', t, t + 1.6);
    });
    tl.hide(notion, 12.2, 0.3);

    // 3. the drafting workflow: the whole of it, then close up while it runs, then the whole again
    draft.start(tl, draft.overview);
    tl.show(draft.view, 12.5, 0.4, 6);
    const done = run(tl, draft, DRAFT, 15.1, 0.44, narrow ? 0.9 : 1);
    draft.move(tl, draft.overview, done + 0.2, 0.9);
    tl.show(draft.toast, done + 0.6, 0.4, 6);
    tl.hide(draft.view, 23.8, 0.3);

    // 4. the drafts in Notion, one row per language
    tl.show(notion, 24.1, 0.4, 6);
    const first = rows[4].querySelector('.cnt-tag');
    tl.call(0, 0.01, (p, t) => {
      const s = t >= 32.2 ? 'Ready' : t >= 24.6 ? 'Drafted' : 'Planned';
      if (first.textContent !== s) { first.textContent = s; first.className = 'cnt-tag ' + STATUS[s]; }
    });
    tl.cls(rows[4], 'is-focus', 24.5, 34.5);
    tl.to(slide, { y: [0, -4 * ROW] }, 24.9, 0.7);
    rows.slice(5).forEach((r) => tl.to(r, { y: [0, 5 * ROW] }, 25.4, 0.6));
    subs.forEach((r, k) => {
      const t = 25.9 + k * 0.4;
      tl.show(r, t, 0.4, 6).cls(r, 'is-new', t, t + 1.4);
    });

    // 5. a person reads it and sets the status
    const away = narrow ? 340 : 330;
    tl.to(peek, { x: [away, 0] }, 29.2, 0.55).to(peek, { x: [0, away] }, 33.8, 0.45);
    lines.forEach((l, i) => tl.to(l, { scaleX: [0, 1] }, 29.5 + i * 0.12, 0.4));
    pointer(stage, tl, [{ at: 30.4, to: state, click: true }, { at: 32.1, to: options[1], click: true }], 33);
    tl.to(menu, { opacity: [0, 1], y: [-6, 0] }, 30.5, 0.3).hide(menu, 32.4, 0.2);
    tl.cls(options[1], 'is-over', 31.7, 32.5);
    tl.call(32.2, 0.01, (p) => { state.textContent = p >= 1 ? 'Ready' : 'Drafted'; state.className = 'cnt-tag ' + (p >= 1 ? 'is-green' : 'is-yellow'); });
    tl.hide(notion, 34.2, 0.3);

    // 6. at eight, n8n publishes; the article goes live with its images, in every language
    publish.start(tl, narrow ? publish.near('t', 0.85) : publish.overview);
    tl.show(publish.view, 34.5, 0.4, 6);
    const live = run(tl, publish, PUBLISH, 35.1, 0.4, narrow ? 0.85 : 0);
    tl.show(publish.toast, live + 0.1, 0.4, 6);
    tl.hide(publish.view, 38.6, 0.3);
    tl.show(site, 38.8, 0.4, 6);
    tl.to(hero, { opacity: [0, 1], scale: [0.97, 1] }, 39.3, 0.6);
    const down = narrow ? -150 : -210;
    tl.to(page, { y: [0, down] }, 40.2, 1, ease.inOut).to(page, { y: [down, 0] }, 41.6, 0.8, ease.inOut);
    pointer(stage, tl, [{ at: 43.1, to: pills[1], click: true }], 44.2);
    tl.call(43.2, 0.01, (p) => {
      const de = p >= 1;
      title.textContent = de ? 'Handy in Japan: das Wichtigste' : 'Phone in Japan: what to know';
      address.textContent = de ? 'yoursite.com/de/blog/handy-in-japan' : 'yoursite.com/blog/phone-in-japan';
      pills.forEach((pill, i) => pill.classList.toggle('is-here', i === (de ? 1 : 0)));
    });
  },
};
