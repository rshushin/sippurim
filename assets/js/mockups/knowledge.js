import { h, pointer } from './timeline.js';

// The product, stock, price, scores, certificate, supplier page and report are invented.
const ICONS = {
  search: 'M9 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12.6 12.6 16.5 16.5',
  home: 'M3 9l7-6 7 6v8H3z',
  star: 'M10 3l2.1 4.4 4.9.6-3.6 3.3.9 4.8L10 13.8 5.7 16.1l.9-4.8L3 8l4.9-.6z',
  recent: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M10 6v4l3 2',
  help: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M8 8a2 2 0 1 1 2.5 2c-.5.2-.5.7-.5 1.2M10 14h.01',
  lock: 'M6 9V7a4 4 0 0 1 8 0v2M4.5 9h11v8h-11z',
};
const icon = (name) => h('svg', { viewBox: '0 0 20 20', width: 20, height: 20 }, h('path', { d: ICONS[name] }));

// The item record: [label, value]; the one with * holds part of the answer
const FIELDS = [['Item name/number', 'NG-2040-M'], ['Display name', 'Nitrile gloves, blue, M'], ['Item category', 'Disposable gloves'],
  ['*Base price', '$14.90 / box'], ['Units type', 'Box of 100'], ['Storage', 'Dry, below 30 °C']];   // the price on the left, where the certificate does not cover it
const STOCK = [['Central warehouse', '1,240', '1,180', 'Jan 21'], ['North depot', '320', '300', 'Jan 23']];
const CERT = [['Product', 'Nitrile gloves, powder-free'], ['*Sizes', 'S, M, L, XL'], ['Colour', 'Blue'],
  ['*Food contact', 'Suitable for all food types'], ['Valid until', 'Dec 2027']];
const WEB = [['Material', 'Nitrile, powder-free'], ['*Thickness', '0.08 mm at the fingertips'], ['Length', '240 mm'], ['Sizes', 'XS to XL']];
const MISSED = [['Shelf life of the black aprons?', '3×'], ['Is the BX-12 box recyclable?', '2×'], ['Pallet size for the 5 L bags?', '2×']];

const RANKED = [['NG-2040-M · NetSuite item', 0.92, true], ['cert-NG-2040.pdf · page 1', 0.81], ['NG-2040-L · NetSuite item', 0.64]];

export default {
  id: 'knowledge',
  label: 'Food-industry supplies · NetSuite',
  title: 'Product knowledge assistant',
  situation: 'Product answers sat in NetSuite and in a library of supplier documents.',
  built: 'A private RAG assistant over both, with live stock and prices from NetSuite.',
  changed: 'Every answer shows its source. Unanswered questions went from 39% to about 5%.',
  result: ['35% fewer', 'wrong answers'],
  how: ['RAG techniques used in this project', [
    ['Hybrid search', 'meaning and keywords together'],
    ['Query expansion', 'adds the code and category'],
    ['Reranking', 'similarity, shared words, a code boost'],
    ['Contextual headers', 'a short summary on every item'],
    ['Corrective RAG', 'if unsure, checks the supplier and retries'],
    ['Document filter', 'keeps invoices and marketing out'],
  ]],
  stack: 'NetSuite, SharePoint, n8n, Supabase (pgvector), OpenAI embeddings, Claude',
  duration: 41,
  scenes: [
    { at: 0, say: 'Someone on the team asks about a product in the private chat.' },
    { at: 4, still: 10.2, say: 'Query expansion, hybrid search and reranking find the best matches. A confidence check comes last.' },
    { at: 10.5, still: 15.9, say: 'The top matches: the item in NetSuite, with live stock and price, and its certificate.' },
    { at: 16.5, say: 'The answer arrives with its sources.' },
    { at: 22, still: 26.8, say: 'One tap opens the item in NetSuite, at the right fields.' },
    { at: 27.2, still: 35.5, say: 'Low confidence starts corrective RAG: it checks the supplier’s website and tries again.' },
    { at: 35.7, say: 'What it still cannot answer goes into a weekly report.' },
  ],
  build({ stage, tl, narrow }) {
    // the assistant: a private chat page
    const q = h('span.mk-typed'), a = h('span.mk-typed'), q2 = h('span.mk-typed'), a2 = h('span.mk-typed');
    const me = h('div.mk-me', q), me2 = h('div.mk-me', q2);
    const c1 = h('span.mk-chip', 'NetSuite · NG-2040-M, live'), c2 = h('span.mk-chip', 'Certificate, page 1'), c3 = h('span.mk-chip', 'Supplier website');
    const answer = h('div.mk-them', a, h('div.kno-chips', c1, c2)), answer2 = h('div.mk-them', a2, h('div.kno-chips', c3));
    const status = (text) => h('div.kno-status', h('i'), h('i'), h('i'), text);
    const s1 = status('Searching NetSuite and the documents'), s2 = status('Searching NetSuite and the documents');
    const s3 = status('Low confidence. Corrective RAG: checking the supplier’s website');
    const slot2 = h('div.kno-slot', s2, s3, answer2);
    const msgs = h('div', me, h('div.kno-slot', s1, answer), me2, slot2);
    const chat = h('div.mk-app.kno', h('div.mk-bar', 'Product assistant', h('span.kno-lock', icon('lock'), 'Signed in, two-step')), msgs);

    // how it searched: the RAG steps
    const adds = ['+ NG-2040', '+ disposable gloves', '+ food contact'].map((t) => h('span.mk-add', t));
    const vec = h('b', '0'), key = h('b', '0');
    const ranked = RANKED.map(([label, score, boost]) => {
      const fill = h('i');
      return { fill, score, row: h('div.kno-hitrow', h('span', label, boost ? h('em', 'code boost') : null), h('i', fill), h('b', score.toFixed(2))) };
    });
    const conf = h('span.kno-conf', 'High · 0.86');
    const step = (n, name, ...kids) => h('div.mk-step', h('h4', h('span.mk-mono', n), name), h('div', ...kids));
    const steps = [
      step('01', 'Query expansion', h('div.mk-q', 'NG-2040-M · food · boxes · price'), adds),
      step('02', 'Hybrid search', h('div.kno-lanes', h('div', vec, 'by meaning (vectors)'), h('div', key, 'by keyword and code'))),
      step('03', 'Reranking', h('small', '60% similarity · 40% shared words · code boost'), ranked.map((r) => r.row)),
      step('04', 'Confidence check', conf, h('span', 'Answer from these sources')),
    ];
    const rag = h('div.mk-app.kno-rag', h('div.mk-bar', 'How it searched', h('span', 'Supabase · pgvector')), h('div.mk-steps', steps));

    // NetSuite: the item record
    const cells = FIELDS.map(([label, value]) => h(label[0] === '*' ? 'div.ns-field.is-key' : 'div.ns-field', h('span', label.replace('*', '')), h('b', value)));
    const price = cells[3], name = cells[1];
    const tabs = narrow ? ['Transactions', 'Lists', 'Reports'] : ['Activities', 'Transactions', 'Lists', 'Reports', 'Documents'];
    const stockRows = STOCK.map(([where, on, avail, next]) => h('div.ns-tr', h('span', where), h('span', on), h('span.ns-avail', avail), narrow ? null : h('span', next)));
    const free = stockRows.map((row) => row.querySelector('.ns-avail'));
    const stock = h('div.ns-table', h('div.ns-tr.ns-th', h('span', 'Location'), h('span', 'On hand'), h('span', 'Available'), narrow ? null : h('span', 'Next delivery')), stockRows);
    const record = h('div.mk-app.ns',
      h('div.ns-top', h('i.ns-mark'), h('div.ns-search', icon('search'), 'Search'), h('span.ns-role', narrow ? null : 'Read-only', icon('help'))),
      h('div.ns-nav', icon('home'), icon('star'), icon('recent'), tabs.map((t) => h('span', t))),
      h('div.ns-page',
        h('div.ns-type', h('span', 'Inventory Item'), narrow ? null : h('em', 'List', h('i', '|'), 'Search', h('i', '|'), 'Customize')),
        h('div.ns-title', 'NG-2040-M Nitrile gloves, blue, M'),
        h('div.ns-buttons', h('b', 'Edit'), h('span', 'Back'), h('span', 'Actions ▾')),
        h('div.ns-group', 'Primary Information'), h('div.ns-fields', cells),
        h('div.ns-subtabs', ['Sales / Pricing', 'Inventory', 'Purchasing', narrow ? null : 'Accounting', 'Files'].filter(Boolean).map((t) => h(t === 'Inventory' ? 'span.is-here' : 'span', t))),
        stock));

    // the certificate from the document library, a PDF
    const rows = (list) => list.map(([label, value]) => h(label[0] === '*' ? 'div.kno-hit' : 'div', h('span', label.replace('*', '')), h('b', value)));
    const certRows = rows(CERT), hits = certRows.filter((r) => r.classList.contains('kno-hit'));
    const pdf = h('div.kno-pdf', h('div.kno-pdf-bar', h('span', 'cert-NG-2040.pdf'), h('span', '1 / 2')),
      h('div.kno-page', h('span.mk-mono', 'Certificate of conformity'), h('strong', 'NG-2040 gloves'), certRows, h('small', 'Page 1')));

    // the supplier's product page, in a browser
    const webRows = rows(WEB), thick = webRows[1];
    const glove = h('svg', { viewBox: '0 0 100 120' },
      [[22, 18, 12, 44], [36, 8, 12, 52], [50, 10, 12, 50], [64, 20, 11, 42], [22, 46, 53, 46]].map(([x, y, w, hh]) => h('rect', { x, y, width: w, height: hh, rx: Math.min(w / 2, 12) })),
      h('rect', { x: 8, y: 52, width: 12, height: 36, rx: 6, transform: 'rotate(-30 14 70)' }), h('rect.cuff', { x: 26, y: 88, width: 45, height: 24, rx: 4 }));
    const web = h('div.mk-app.kno-site', h('div.kno-url', h('span', h('i'), h('i'), h('i')), h('div', icon('lock'), 'supplier.example/gloves/ng-2040')),
      h('div.kno-site-body', h('div.kno-pic', glove),
        h('div', h('span.mk-mono', 'Disposable gloves'), h('strong', 'Nitrile glove, blue'), h('small', 'Powder-free · Box of 100'), h('div.kno-specs', webRows))));

    // the weekly report of questions without an answer
    const missed = MISSED.map(([text, n]) => h('div', h('span', text), h('b', 'asked ' + n)));
    const report = h('div.kno-report', h('div.kno-report-head', h('span.mk-mono', 'Weekly report · Jan 13–17'), h('strong', 'Questions without an answer')),
      missed, h('small', 'Sent to the team, Monday 8:00'));

    stage.append(chat, rag, record, pdf, web, report);

    // 1. the question
    tl.show(me, 0.2, 0.3).type(q, 'Is NG-2040-M OK for food? How many boxes do we have, and at what price?', 0.4, 2.8);
    tl.show(s1, 3.4, 0.3, 4).hide(s1, 16.6, 0.2);

    // 2. how it searched: expand the question, search two ways, rerank, check confidence
    tl.hide(chat, 4, 0.3).show(chat, 16.5, 0.3, 0);
    tl.show(rag, 4.2, 0.4, 8).hide(rag, 10.3, 0.3);
    steps.forEach((s, i) => tl.to(s, { opacity: [0.3, 1] }, [4.5, 6.1, 7.4, 8.8][i], 0.4).cls(s, 'is-on', [4.5, 6.1, 7.4, 8.8][i], [6.1, 7.4, 8.8, 99][i]));
    adds.forEach((t, i) => tl.show(t, 5 + i * 0.3, 0.3, 4));
    tl.count(vec, 0, 18, 6.2, 0.9).count(key, 0, 7, 6.4, 0.9);
    ranked.forEach(({ row, fill, score }, i) => tl.show(row, 7.6 + i * 0.25, 0.3, 4).to(fill, { scaleX: [0, score] }, 7.7 + i * 0.25, 0.8));
    tl.show(conf, 9.1, 0.3, 4);

    // 3. the top matches: the item in NetSuite, read live, then its certificate
    tl.show(record, 10.7, 0.4, 8).hide(record, 16.3, 0.3);
    tl.cls(name, 'is-lit', 11.5, 12.3).cls(price, 'is-lit', 12.3, 16.4);
    for (const cell of free) tl.cls(cell, 'is-lit', 12.7, 16.4);
    tl.to(pdf, { opacity: [0, 1], x: [40, 0] }, 13.3, 0.5).hide(pdf, 16.3, 0.3);
    tl.cls(hits[0], 'is-lit', 14.1).cls(hits[1], 'is-lit', 14.8);

    // 4. the answer, with where it came from
    tl.show(answer, 16.8, 0.3).type(a, 'Yes, it is certified for food contact. 1,480 boxes are available, at $14.90 a box.', 17, 2.8);
    tl.show(c1, 20, 0.4, 6).show(c2, 20.3, 0.4, 6);

    // 5. one tap opens the item at the fields the answer used
    pointer(stage, tl, [{ at: 22.7, to: c1, click: true }], 23.5);
    tl.show(record, 23.1, 0.5, 8).hide(record, 27, 0.3);
    tl.cls(price, 'is-found', 23.9);   // its own class: the same class twice on one element would cancel the first
    for (const cell of free) tl.cls(cell, 'is-found', 24.1);

    // 6. low confidence: corrective RAG checks the supplier's website, then tries again
    tl.call(27.3, 0.5, (p) => {   // scroll just enough for the second question and its answer
      const room = slot2.offsetTop + slot2.offsetHeight + 14 - chat.clientHeight;
      msgs.style.transform = `translateY(${-Math.max(0, room) * p}px)`;
    });
    tl.show(me2, 27.5, 0.3).type(q2, 'And how thick are they?', 27.7, 1.2);
    tl.show(s2, 29.1, 0.3, 4).hide(s2, 29.9, 0.2).show(s3, 30, 0.3, 4).hide(s3, 33.4, 0.1);
    tl.hide(chat, 31.6, 0.3).show(chat, 33.6, 0.3, 0);
    tl.show(web, 31.8, 0.4, 8).hide(web, 33.4, 0.3);
    tl.cls(thick, 'is-lit', 32.5);
    tl.show(answer2, 33.8, 0.3).type(a2, '0.08 mm at the fingertips. I found it on the supplier’s website.', 33.9, 1.2);
    tl.show(c3, 35.1, 0.4, 6);

    // 7. what it still cannot answer goes to the team once a week
    tl.to(chat, { opacity: [1, 0.35] }, 35.8, 0.4);
    tl.show(report, 36, 0.5, 16);
    missed.forEach((m, i) => tl.cls(m, 'is-lit', 36.9 + i * 0.45));
  },
};
