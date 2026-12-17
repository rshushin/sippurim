// Paste a Cal.com or Calendly link here and every "Book a call" button uses it.
// While it is empty the buttons open an email. The address is put together here, so robots don't find it in the page.
const BOOKING_URL = '';
const EMAIL = ['roman.shushin', 'gmail.com'].join('@');

// One file per project in ./mockups/, opened by #project-<id>, and its own page in projects/.
const PROJECTS = {
  cpq: 'sap-cpq-assistant',
  sales: 'sales-data-assistant',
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

// Sends an event to Google Analytics.
const track = (name, props) => { if (window.gtag) window.gtag('event', name, props); };

/* booking */
document.querySelectorAll('[data-book]').forEach((a) => {
  a.href = BOOKING_URL || `mailto:${EMAIL}?subject=Book%20a%2030-minute%20call`;
  if (BOOKING_URL) { a.target = '_blank'; a.rel = 'noopener'; }
  a.addEventListener('click', () => track('booking_click', { place: a.dataset.book }));
});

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
  frame.title = 'Demo: from messy data to clean dashboards';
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
  const [{ Player }, { default: project }] = await Promise.all([
    import('./mockups/player.js'), import(`./mockups/${id}.js`), loadStyles(),
  ]);
  if (wanted !== id) return;   // closed or changed while loading
  if (player) player.destroy();
  $('#project-label').textContent = project.label;
  $('#project-title').textContent = project.title;
  $('#facts').replaceChildren(...[
    ['The situation', project.situation], ['What I built', project.built], ['What changed', project.changed], ['Stack', project.stack],
  ].flatMap(([name, text]) => {
    const h = document.createElement('h3'), p = document.createElement('p');
    h.textContent = name; p.textContent = text;
    return [h, p];
  }));
  for (const [href, text] of [project.link, [`/projects/${PROJECTS[id]}.html`, 'Open as a page']].filter(Boolean)) {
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
