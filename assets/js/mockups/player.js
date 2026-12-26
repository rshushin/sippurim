// Plays one project file. A project exports:
//   { id, label, title, situation, built, changed, stack, link?, duration,
//     scenes: [{ at, say, still? }], build({ stage, tl, narrow }) }
// The texts around the drawing are in English unless the project brings its own `ui` (see he.js).
// To add a project: write its file, add its id in home.js, add its card in index.html.
import { Timeline, h } from './timeline.js';

const WIDE = { w: 560, h: 400 };
const NARROW = { w: 340, h: 460 };
const REST = 2;   // seconds the last frame holds before the loop starts again

const ICON = {
  play: 'M5 3.5 L15 10 L5 16.5 Z',
  pause: 'M5 3.5 H8.4 V16.5 H5 Z M11.6 3.5 H15 V16.5 H11.6 Z',
  replay: 'M10 4 A6 6 0 1 0 16 10 H14.2 A4.2 4.2 0 1 1 10 5.8 V8.6 L14.4 5 L10 1.4 Z',
};
const icon = (name) => h('svg', { viewBox: '0 0 20 20', width: 16, height: 16, 'aria-hidden': 'true' }, h('path', { d: ICON[name] }));

export class Player {
  constructor(host, project, { calm = false, onPlay, onComplete } = {}) {
    Object.assign(this, { project, calm, onPlay, onComplete, t: 0, playing: false, raf: 0, last: 0, done: false });
    this.ui = (text) => (project.ui ? project.ui[text] : text);
    const ui = this.ui;
    this.stage = h('div.mk-stage');
    this.view = h('div.mk-view', { role: 'img', dir: 'ltr', 'aria-label': `${ui(project.real ? 'Real screens' : 'Animated mockup')}: ${project.title}. ${project.scenes.map((s) => s.say).join(' ')}` }, this.stage);
    this.caption = h('p.mk-caption');
    this.toggle = h('button.mk-btn', { type: 'button' });
    this.replay = h('button.mk-btn', { type: 'button', 'aria-label': ui('Replay') }, icon('replay'));
    this.dots = project.scenes.map((s, i) => h('button.mk-dot', { type: 'button', 'aria-label': `${ui('Scene')} ${i + 1} ${ui('of')} ${project.scenes.length}: ${s.say}` }));
    host.replaceChildren(this.view, this.caption,
      h('div.mk-controls', this.toggle, this.replay, h('div.mk-dots', this.dots)));

    this.toggle.addEventListener('click', () => (this.playing ? this.pause() : this.play()));
    this.replay.addEventListener('click', () => { this.t = 0; this.play(); });
    this.dots.forEach((d, i) => d.addEventListener('click', () => {
      this.t = this.playing ? project.scenes[i].at : this.endOf(i);
      this.render();
    }));
    this.onVisibility = () => { if (document.hidden) this.stopClock(); else if (this.playing) this.startClock(); };
    document.addEventListener('visibilitychange', this.onVisibility);

    this.resizer = new ResizeObserver(() => this.fit());
    this.resizer.observe(this.view);
    this.fit();
    if (calm) { this.t = this.endOf(0); this.render(); } else this.play();
  }

  /* The frame that stands for a scene when the animation is not running: its end, or `still` if given. */
  endOf(i) { if (this.project.scenes[i].still) return this.project.scenes[i].still; const next = this.project.scenes[i + 1]; return next ? next.at - 0.02 : this.project.duration; }

  fit() {
    const width = this.view.clientWidth;
    if (!width) return;
    const size = width >= 460 ? WIDE : NARROW;
    if (size !== this.size) {
      this.size = size;
      this.view.style.aspectRatio = `${size.w} / ${size.h}`;
      this.stage.style.width = size.w + 'px';
      this.stage.style.height = size.h + 'px';
      this.stage.classList.toggle('narrow', size === NARROW);
      this.stage.replaceChildren();
      this.tl = new Timeline();
      this.project.build({ stage: this.stage, tl: this.tl, narrow: size === NARROW });
    }
    this.stage.style.transform = `scale(${width / size.w})`;
    this.render();
  }

  render() {
    const { scenes, duration } = this.project;
    this.tl.seek(Math.min(this.t, duration));
    let now = 0;
    scenes.forEach((s, i) => { if (this.t >= s.at) now = i; });
    if (now !== this.scene) {
      this.scene = now;
      this.caption.textContent = scenes[now].say;
      this.dots.forEach((d, i) => (i === now ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    }
    if (this.shown !== this.playing) {
      this.shown = this.playing;
      this.toggle.replaceChildren(icon(this.playing ? 'pause' : 'play'), this.ui(this.playing ? 'Pause' : 'Play'));
    }
  }

  play() {
    if (this.t >= this.project.duration) this.t = 0;
    this.playing = true;
    if (this.onPlay) this.onPlay();
    this.startClock();
    this.render();
  }
  pause() { this.playing = false; this.stopClock(); this.render(); }

  startClock() {
    if (this.raf || document.hidden) return;
    this.last = 0;
    const tick = (now) => {
      this.t += this.last ? Math.min((now - this.last) / 1000, 0.1) : 0;
      this.last = now;
      if (this.t >= this.project.duration && !this.done) { this.done = true; if (this.onComplete) this.onComplete(); }
      if (this.t >= this.project.duration + REST) this.t = 0;
      this.render();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  stopClock() { cancelAnimationFrame(this.raf); this.raf = 0; }

  destroy() {
    this.playing = false;
    this.stopClock();
    this.resizer.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
  }
}
