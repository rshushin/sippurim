import { h, pointer } from './timeline.js';

// Invented headlines, scores and posts.
const FEED = [['News', 'Airport queues grow before the holidays', 41], ['Search', 'Does my phone work in Japan?', 92], ['Travel', 'New night trains across Europe', 78], ['News', 'One airline changes its seat sizes', 23]];
const STEPS = [
  ['Trends', 'M3 14 8 9l3 3 6-7M13 5h4v4'],
  ['Plan', 'M3 5h14v12H3zM3 9h14M7 3v4M13 3v4'],
  ['Write', 'M4 16l1-4 9-9 3 3-9 9zM11 6l3 3'],
  ['Translate', 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M3 10h14M10 3c-5 5-5 9 0 14M10 3c5 5 5 9 0 14'],
  ['Review', 'M10 3.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M4 17c0-6 12-6 12 0'],
  ['Publish', 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M10 6v4l3 2'],
];
// The calendar, week by week: [title, channel]; a title with * fills a gap
const PLAN = [
  ['Week 1', ['Packing list', 'Blog'], ['Travel quiz', 'Social'], ['Metro map', 'Social']],
  ['Week 2', ['*Phone in Japan', 'Blog'], ['Photo tip', 'Social'], ['*Japan quiz', 'Social']],
  ['Week 3', ['City walks', 'Blog'], ['*Window seat', 'Social'], ['Food story', 'Social']],
  ['Week 4', ['*Night trains', 'Blog'], ['Travel quiz', 'Social'], ['*Sleeper tip', 'Social']],
];
const LANGS = ['English', 'Spanish', 'French', 'Portuguese', 'Italian', 'German'];

// The publishing workflow: [label, icon, wide x, wide y, narrow x, narrow y]
const NODES = [
  ['Daily at 8:00', 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M10 6v4l3 2', 34, 96, 36, 70],
  ['Find ready posts', 'M9 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12.6 12.6 16.5 16.5', 97, 96, 108, 70],
  ['Check the date', 'M3 5h14v12H3zM3 9h14M7 3v4M13 3v4', 160, 96, 180, 70],
  ['Each post', 'M15.5 8A6 6 0 0 0 5 6L3.5 8M3.5 4v4h4M4.5 12A6 6 0 0 0 15 14l1.5-2M16.5 16v-4h-4', 223, 96, 252, 70],
  ['Get the image', 'M3 4h14v12H3zM3 13l4-4 4 4 2-2 4 4M13 7.5h.01', 286, 40, 252, 156],
  ['Upload it', 'M10 13V4M6.5 7.5 10 4l3.5 3.5M4 13v3h12v-3', 349, 40, 180, 156],
  ['Create the post', 'M5 3h7l3 3v11H5zM10 8v6M7 11h6', 412, 40, 108, 156],
  ['Mark live', 'M4 10.5 8 14.5 16 6', 470, 40, 36, 156],
  ['On error', 'M10 4 17 16H3zM10 8.5v3.5M10 14h.01', 349, 134, 108, 238],
  ['Note the error', 'M4 16l1-4 9-9 3 3-9 9zM11 6l3 3', 412, 134, 180, 238],
];
// wires in the order they light up, then the quiet ones
const WIRES = {
  wide: ['M34 96H97', 'M97 96H160', 'M160 96H223', 'M223 96H249V40H286', 'M286 40H349', 'M349 40H412', 'M412 40H470', 'M470 40H496V204H191V96H204', 'M349 134H412', 'M412 134H496'],
  narrow: ['M36 70H108', 'M108 70H180', 'M180 70H252', 'M252 70V156', 'M252 156H180', 'M180 156H108', 'M108 156H36', 'M36 156H8V304H284V70H271', 'M108 238H180', 'M180 238H284'],
};

export default {
  id: 'content',
  label: 'Travel eSIM · n8n and Notion',
  title: 'Content factory',
  situation: 'A travel eSIM provider needed a steady flow of blog and social posts in six languages.',
  built: 'Two AI agents, one for the blog and one for social, working through fourteen n8n workflows.',
  changed: 'The team runs it all from one Notion calendar and can overrule any step.',
  stack: 'n8n, Notion, WordPress, Postiz, Claude and GPT models',
  duration: 33,
  scenes: [
    { at: 0, still: 5.5, say: 'Every morning it reads the feeds and scores each topic.' },
    { at: 6, still: 11.5, say: 'It looks four weeks ahead in Notion and fills the gaps in the calendar.' },
    { at: 12, say: 'Each post is written, illustrated and translated into five more languages.' },
    { at: 18.5, still: 21.5, say: 'The team reviews it in Notion and sets the status: Ready, or Regenerate with a note.' },
    { at: 24.5, say: 'Every morning at eight, this workflow publishes whatever is ready.' },
  ],
  build({ stage, tl, narrow }) {
    const icon = (d) => h('svg', { viewBox: '0 0 20 20', width: 20, height: 20 }, h('path', { d }));
    const steps = STEPS.map(([name, d]) => h('div.cnt-step', h('i', icon(d)), h('span', name)));

    const feed = FEED.map(([from, text, n]) => h('div.cnt-item', h('span.cnt-from', from), h('b', text), h('span.cnt-score', h('i'), h('em', String(n)))));
    const trends = h('div.cnt-view', h('span.mk-mono', 'Topics today'), feed);

    const crumb = (...parts) => h('div.cnt-crumb', parts.flatMap((t, i) => (i ? [h('i', '/'), t] : [t])));
    const tag = (text, kind = '') => h(`span.cnt-tag${kind && '.' + kind}`, text);
    const fill = [];
    const slot = ([text, channel]) => {
      const gap = text[0] === '*', card = h('div.cnt-card', h('b', gap ? text.slice(1) : text), tag(channel, channel === 'Blog' ? 'is-blue' : ''));
      if (gap) { card.classList.add('is-new'); fill.push(card); }
      return h('div.cnt-slot', card);
    };
    const plan = h('div.cnt-view', crumb('Notion', 'Content calendar'),
      h('div.cnt-board', PLAN.map(([week, ...cards]) => h('div', h('span.cnt-week', week, h('i', '3')), cards.map(slot)))));

    const photo = h('svg.cnt-photo', { viewBox: '0 0 160 120' }, h('rect', { width: 160, height: 120 }), h('circle.sun', { cx: 118, cy: 34, r: 13 }),
      h('path.hill', { d: 'M8 100 62 40 q8 -8 16 0 L132 100Z' }), h('path.snow', { d: 'M48 56 62 40 q8 -8 16 0 L92 56 l-8 -4 -7 7 -7 -6 -8 6 -6 -6Z' }), h('path.sea', { d: 'M0 100H160V120H0Z' }));
    const title = h('strong', '');
    const lines = [100, 94, 98, 62].map((w) => h('i.cnt-line', { style: `width:${w}%` }));
    const langs = LANGS.map((l) => tag(l));
    const state = tag('Drafted');
    const options = [tag('Drafted'), tag('Ready', 'is-green'), tag('Regenerate', 'is-red')].map((t) => h('div', t));
    const menu = h('div.cnt-menu', options);
    const prop = (name, ...value) => h('div.cnt-prop', h('span', name), h('div', value.flat()));
    const post = h('div.cnt-view', crumb('Notion', 'Content calendar', 'Week 2'), title,
      prop('Status', state, menu), prop('Channel', tag('Blog', 'is-blue')), prop('Publish', 'Monday, 08:00'), prop('Languages', langs),
      h('div.cnt-body', photo, h('div', lines)));

    // the n8n canvas
    const at = narrow ? 4 : 2, paths = WIRES[narrow ? 'narrow' : 'wide'];
    const nodes = NODES.map((n, i) => h(i > 7 ? 'div.cnt-node.is-spare' : 'div.cnt-node', { style: `left:${n[at]}px;top:${n[at + 1]}px` }, h('i', icon(n[1])), h('span', n[0])));
    const lit = paths.slice(0, 8).map((d) => h('path.is-lit', { d }));
    const live = tag('Ready');
    const flow = h('div.cnt-view.cnt-flow', h('svg.cnt-wires', paths.map((d, i) => h(i > 7 ? 'path.is-spare' : 'path', { d })), lit), h('div.cnt-run', h('span.mk-mono', 'Publish ready posts'), live), nodes);

    const row = h('div.cnt-steps', steps);
    stage.append(h('div.mk-app.cnt', h('div.mk-bar', 'Content factory', h('span', '14 workflows')), row, trends, plan, post, flow));

    // the line of workflows lights up as the work moves along it
    [[0, 0.4, 5.6], [1, 6.2, 11.6], [2, 12.2, 16], [3, 16, 18.4], [4, 18.6, 22.4], [5, 24.7, 31.4]].forEach(([i, from, to]) => {
      tl.cls(steps[i], 'is-on', from, to).cls(steps[i], 'is-done', to);
    });

    feed.forEach((f, i) => {
      tl.show(f, 0.7 + i * 0.5);
      tl.to(f.querySelector('i'), { scaleX: [0, FEED[i][2] / 100] }, 2.8 + i * 0.25, 0.9);
      tl.to(f.querySelector('em'), { opacity: [0, 1] }, 3 + i * 0.25, 0.4);
      tl.cls(f, FEED[i][2] > 60 ? 'is-kept' : 'is-dropped', 4.5);
    });
    tl.hide(trends, 5.7);
    tl.show(plan, 6.1);
    fill.forEach((c, i) => tl.to(c, { opacity: [0, 1], scale: [0.7, 1] }, 7.8 + i * 0.55, 0.5));
    tl.hide(plan, 11.7);

    tl.show(post, 12.1);
    tl.type(title, 'Does my phone work in Japan?', 12.5, 1.1);
    lines.forEach((l, i) => tl.to(l, { scaleX: [0, 1] }, 13.5 + i * 0.25, 0.5));
    tl.to(photo, { opacity: [0, 1], scale: [0.96, 1] }, 14.7, 0.8);
    langs.forEach((l, i) => tl.to(l, { opacity: [0, 1], y: [8, 0] }, 16 + i * 0.3, 0.4));
    pointer(stage, tl, [{ at: 19.9, to: state, click: true }, { at: 21.6, to: options[1], click: true }], 22.5);
    tl.to(menu, { opacity: [0, 1], y: [-6, 0] }, 20, 0.3).hide(menu, 21.9, 0.2);
    tl.cls(options[1], 'is-over', 21.2, 22);
    tl.call(21.7, 0.01, (p) => { state.textContent = p >= 1 ? 'Ready' : 'Drafted'; }).cls(state, 'is-green', 21.7);
    tl.hide(post, 24.1);

    tl.show(flow, 24.6);
    nodes.slice(0, 8).forEach((n, i) => {
      const t = 25.4 + i * 0.65;
      tl.cls(n, 'is-on', t, t + 0.65).cls(n, 'is-done', t + 0.65);
      tl.draw(lit[i], t + 0.3, i === 7 ? 0.9 : 0.4);
    });
    tl.call(31.3, 0.01, (p) => { live.textContent = p >= 1 ? 'Published' : 'Ready'; }).cls(live, 'is-green', 0, 31.3).cls(live, 'is-blue', 31.3);
  },
};
