// A small seekable timeline. Every visual is a pure function of time, so a mockup can be
// played, paused, replayed, scrubbed to any scene or frozen on any frame.

export const ease = {
  out: (p) => 1 - Math.pow(1 - p, 4),
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  linear: (p) => p,
};

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const MOVES = ['x', 'y', 'scale', 'scaleX', 'rotate'];

export class Timeline {
  constructor() {
    this.tracks = new Map();   // element -> { property: [segments] }
    this.calls = [];           // functions of progress
    this.classes = [];         // class names that hold for a span of time
  }

  /* to(el, { opacity: [0, 1], y: [10, 0] }, at, duration) */
  to(el, props, at, dur = 0.5, e = ease.out) {
    if (!this.tracks.has(el)) this.tracks.set(el, {});
    const t = this.tracks.get(el);
    for (const [name, [from, to]] of Object.entries(props)) {
      (t[name] = t[name] || []).push({ at, dur, from, to, e });
      t[name].sort((a, b) => a.at - b.at);
    }
    return this;
  }
  show(el, at, dur = 0.5, y = 10) { return this.to(el, { opacity: [0, 1], y: [y, 0] }, at, dur); }
  hide(el, at, dur = 0.35) { return this.to(el, { opacity: [1, 0] }, at, dur); }
  draw(el, at, dur = 0.8) { el.setAttribute('pathLength', 1); return this.to(el, { draw: [1, 0] }, at, dur, ease.inOut); }
  cls(el, name, from, until = Infinity) { this.classes.push({ el, name, from, until }); return this; }
  call(at, dur, f) { this.calls.push({ at, dur, f }); return this; }

  type(el, text, at, dur) {
    return this.call(at, dur, (p) => {
      const n = Math.round(text.length * p);
      if (el.textContent.length !== n) el.textContent = text.slice(0, n);
    }).cls(el, 'is-typing', at, at + dur + 0.3);
  }
  count(el, from, to, at, dur, format = (v) => Math.round(v).toLocaleString('en-US')) {
    return this.call(at, dur, (p) => { el.textContent = format(from + (to - from) * ease.out(p)); });
  }

  seek(t) {
    for (const [el, props] of this.tracks) {
      let move = '';
      for (const name in props) {
        const segs = props[name];
        let s = segs[0];
        for (const q of segs) if (q.at <= t) s = q;
        const v = s.from + (s.to - s.from) * s.e(clamp((t - s.at) / s.dur));
        if (name === 'opacity') el.style.opacity = v;
        else if (name === 'draw') { el.style.strokeDasharray = 1; el.style.strokeDashoffset = v; }
        else if (MOVES.includes(name)) move += name === 'x' ? `translateX(${v}px) ` : name === 'y' ? `translateY(${v}px) ` : name === 'rotate' ? `rotate(${v}deg) ` : `${name}(${v}) `;
      }
      if (move) el.style.transform = move;
    }
    for (const c of this.classes) c.el.classList.toggle(c.name, t >= c.from && t < c.until);
    for (const c of this.calls) c.f(clamp((t - c.at) / c.dur), t);
  }
}

/* h('div.row.is-new', { title: 'x' }, 'text', child) */
export function h(tag, ...rest) {
  const [name, ...classes] = tag.split('.');
  const svg = ['svg', 'path', 'g', 'circle', 'rect', 'line', 'text', 'polyline'].includes(name);
  const el = svg ? document.createElementNS('http://www.w3.org/2000/svg', name) : document.createElement(name);
  if (classes.length) el.setAttribute('class', classes.join(' '));
  for (const r of rest.flat()) {
    if (r == null) continue;
    if (r instanceof Node) el.append(r);
    else if (typeof r === 'object') for (const k in r) el.setAttribute(k, r[k]);
    else el.append(String(r));
  }
  return el;
}

/* Position inside the stage in design pixels, ignoring transforms. */
export function spot(el, stage, fx = 0.5, fy = 0.5) {
  let x = el.offsetWidth * fx, y = el.offsetHeight * fy;
  for (let n = el; n && n !== stage; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  return [x, y];
}

/* An animated pointer. stops: [{ at, to: element | [x, y], click }] */
export function pointer(stage, tl, stops, leaveAt) {
  const el = h('div.mk-pointer', h('svg', { viewBox: '0 0 20 20', width: 20, height: 20 },
    h('path', { d: 'M3 2 L3 16 L7 12.4 L9.6 18 L12.2 16.8 L9.7 11.4 L15 11 Z' })));
  stage.append(el);
  let prev = [stage.clientWidth * 0.82, stage.clientHeight + 10];
  tl.to(el, { opacity: [0, 1] }, stops[0].at - 0.9, 0.3);
  for (const s of stops) {
    const p = Array.isArray(s.to) ? s.to : spot(s.to, stage, s.fx, s.fy);
    tl.to(el, { x: [prev[0], p[0]], y: [prev[1], p[1]] }, s.at - 0.8, 0.8, ease.inOut);
    if (s.click) {
      tl.cls(el, 'is-down', s.at, s.at + 0.2);
      if (!Array.isArray(s.to)) tl.cls(s.to, 'is-pressed', s.at, s.at + 0.25);
    }
    prev = p;
  }
  if (leaveAt) tl.to(el, { opacity: [1, 0] }, leaveAt, 0.3);
}
