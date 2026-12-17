import { h, pointer } from './timeline.js';

// An invented product and an invented spec sheet.
export default {
  id: 'knowledge',
  label: 'Food distribution · NetSuite',
  title: 'Product knowledge assistant',
  situation: 'Product answers sat in two places: the item record in NetSuite and a folder of spec sheets.',
  built: 'An assistant that reads both, answers in plain words and shows which document the answer came from.',
  changed: 'Sales and support ask one question in one place and can check the source. It has saved hundreds of hours.',
  result: ['Hundreds of hours', 'saved'],
  stack: 'NetSuite, search over product documents (RAG)',
  duration: 21,
  scenes: [
    { at: 0, say: 'A sales rep asks about a product.' },
    { at: 4, say: 'Two sources hold the answer: the ERP and the spec sheet.' },
    { at: 9, say: 'The answer arrives with its sources.' },
    { at: 15, say: 'One tap opens the spec sheet at the right line.' },
  ],
  build({ stage, tl }) {
    const q = h('span.mk-typed'), a = h('span.mk-typed');
    const field = (k, v) => h('div', h('span', k), h('b', v));
    const erp = h('div.kno-src', h('span.mk-mono', 'NetSuite item record'), field('Item', 'Oat drink 1 L'), field('Code', 'OD-1000'), field('Shelf life', '270 days'));
    const pdf = h('div.kno-src', h('span.mk-mono', 'Product spec sheet'), field('Allergens', 'None declared'), field('Gluten', 'Below 20 ppm'), field('After opening', '5 days, chilled'));
    const c1 = h('span.mk-chip', 'Item record'), c2 = h('span.mk-chip', 'Spec sheet, page 2');
    const answer = h('div.mk-them', a, h('div.kno-chips', c1, c2));
    const line = h('div.kno-hit', h('span', 'Gluten'), h('b', 'Below 20 ppm, gluten-free'));
    const sheet = h('div.kno-sheet', h('span.mk-mono', 'Spec sheet, page 2'), h('strong', 'Oat drink 1 L'),
      field('Ingredients', 'Water, oats 10%, salt'), field('Allergens', 'None declared'), line, field('Storage', 'Dry, up to 25 °C'), field('After opening', '5 days, chilled'));
    const me = h('div.mk-me', q);
    stage.append(h('div.mk-app.kno', h('div.mk-bar', 'Ask about a product'), me, h('div.kno-srcs', erp, pdf), answer), sheet);

    tl.show(me, 0.2, 0.3).type(q, 'Is the oat drink 1 L gluten-free, and what is its shelf life?', 0.4, 2.8);
    tl.show(erp, 4.2).show(pdf, 4.6);
    tl.cls(erp, 'is-lit', 5.6).cls(pdf, 'is-lit', 6.8);
    tl.show(answer, 9.1, 0.3).type(a, 'Yes, it is gluten-free. Shelf life is 270 days closed, and 5 days in the fridge once opened.', 9.3, 3);
    tl.show(c1, 12.6, 0.4, 6).show(c2, 12.9, 0.4, 6);
    tl.to(sheet, { opacity: [0, 1], y: [50, 0] }, 16.2, 0.8);
    tl.to(stage.querySelector('.mk-app'), { opacity: [1, 0.45] }, 16.2, 0.6);
    tl.cls(line, 'is-lit', 17.4);
    pointer(stage, tl, [{ at: 15.8, to: c2, click: true }], 16.6);
  },
};
