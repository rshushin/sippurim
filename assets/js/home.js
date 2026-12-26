// One file per project in ./mockups/, opened by #project-<id>, and its own page in projects/.
const PROJECTS = {
  cpq: 'configuration-ai-assistant',
  priority: 'priority-erp-data-warehouse',
  knowledge: 'netsuite-product-assistant',
  construction: 'construction-site-reports',
  supplysignal: 'supplysignal',
  content: 'n8n-content-factory',
};

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const isCalm = () => reduced.matches;
const he = root.lang === 'he';   // /he/ is the same page in Hebrew; its project texts are in mockups/he.js

// Sends an event to Google Analytics.
const track = (name, props) => { if (window.gtag) window.gtag('event', name, props); };

document.querySelectorAll('[data-book]').forEach((a) => a.addEventListener('click', () => track('booking_click', { place: a.dataset.book })));
document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => a.addEventListener('click', () => track('whatsapp_click')));

/* sections fade up as they come into view; without this script they are simply visible */
root.classList.add('js');
const seen = new IntersectionObserver((list) => list.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rise').forEach((el) => seen.observe(el));

/* mobile menu closes after a choice */
const menu = $('.menu');
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });

/* main offer: the demo plays in place on wide screens and opens as its own page on phones */
const phone = matchMedia('(max-width: 760px)');
const demo = $('.demo');
demo.addEventListener('click', (e) => {
  track('demo_open');
  if (isCalm()) demo.hash = 'overview';   // skips the intro film
  if (phone.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const frame = document.createElement('iframe');
  frame.className = 'demo';
  frame.title = he ? 'דמו: מנתונים מבולגנים לדשבורדים נקיים' : 'Demo: from messy data to clean dashboards';
  frame.src = demo.href;
  demo.replaceWith(frame);
  frame.focus();
});

/* project window: cards link to the project's own page, and here they open its animation instead */
document.querySelectorAll('[data-project]').forEach((a) => a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  location.hash = 'project-' + a.dataset.project;
}));
const dialog = $('#project');
let player = null, styles = null, wanted = null;

const loadStyles = () => (styles = styles || new Promise((done) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../css/mockups.css', import.meta.url);
  link.onload = link.onerror = done;
  document.head.append(link);
}));

async function openProject(id) {
  wanted = id;
  const [{ Player }, { default: english }, hebrew] = await Promise.all([
    import('./mockups/player.js'), import(`./mockups/${id}.js`), he && import('./mockups/he.js'), loadStyles(),
  ]);
  if (wanted !== id) return;   // closed or changed while loading
  if (player) player.destroy();
  const project = hebrew ? hebrew.inHebrew(english) : english, ui = (text) => (hebrew ? hebrew.UI[text] : text);
  $('#project-label').textContent = project.label;
  $('#project-title').textContent = project.title;
  $('#facts').replaceChildren(...[
    [ui('The situation'), project.situation], [ui('What I built'), project.built],
    project.how && [project.how[0], project.how[1].map(([name]) => name).join(' · '), 'how'],
    [ui('What changed'), project.changed], [ui('Stack'), project.stack, he && 'ltr'],
  ].filter(Boolean).flatMap(([name, text, cls]) => {
    const h = document.createElement('h3'), p = document.createElement('p');
    h.textContent = name; p.textContent = text;
    if (cls) p.className = cls;
    if (cls === 'ltr') p.dir = 'ltr';
    return [h, p];
  }));
  for (const [href, text] of [project.link, [`${he ? '/he' : ''}/projects/${PROJECTS[id]}.html`, ui('Open as a page')]].filter(Boolean)) {
    const a = document.createElement('a');
    a.href = href; a.textContent = text; a.className = 'link';
    if (project.link && href === project.link[0]) { a.target = '_blank'; a.rel = 'noopener'; }
    $('#facts').append(a);
  }
  if (!dialog.open) {
    root.style.setProperty('--scrollbar', innerWidth - root.clientWidth + 'px');   // keeps the page still while it is locked
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  $('#project-title').focus({ preventScroll: true });
  player = new Player($('#player'), project, { calm: isCalm(), onComplete: () => track('mockup_watched', { project: id }) });
  track('project_open', { project: id });
}

function route() {
  const id = location.hash.replace('#project-', '');
  if (location.hash.startsWith('#project-') && Object.hasOwn(PROJECTS, id)) openProject(id).catch(() => { wanted = null; });
  else { wanted = null; if (dialog.open) dialog.close(); }
}

dialog.addEventListener('close', () => {
  wanted = null;
  if (player) { player.destroy(); player = null; }
  dialog.style.transform = '';
  if (location.hash.startsWith('#project-')) history.replaceState(null, '', location.pathname + location.search);
});
$('#project-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

/* on phones the window is a full-screen sheet: swipe down from the top to close it */
let from = null;
dialog.addEventListener('touchstart', (e) => {
  from = phone.matches && e.touches.length === 1 && dialog.scrollTop <= 0 ? e.touches[0] : null;
}, { passive: true });
dialog.addEventListener('touchmove', (e) => {
  if (!from) return;
  const t = e.touches[0], dy = t.clientY - from.clientY;
  if (dialog.scrollTop > 0 || Math.abs(t.clientX - from.clientX) > Math.max(dy, 24)) { from = null; dialog.style.transform = ''; return; }
  dialog.style.transform = dy > 0 ? `translateY(${dy}px)` : '';
}, { passive: true });
dialog.addEventListener('touchend', (e) => {
  if (!from) return;
  const dy = e.changedTouches[0].clientY - from.clientY;
  from = null;
  if (dy > 120) dialog.close(); else dialog.style.transform = '';
});
dialog.addEventListener('touchcancel', () => { from = null; dialog.style.transform = ''; });

addEventListener('hashchange', route);
route();
