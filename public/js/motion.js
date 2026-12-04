import { autoAnimate } from '/vendor/auto-animate.min.js';

const parents = ['#tbody', '#cat-board', '#jumlah-board', '#pager', '#source-nav', '#source-detail'];
const controls = [];

parents.forEach((selector) => {
  const node = document.querySelector(selector);
  if (!node) return;
  const control = autoAnimate(node, { duration: 180, easing: 'ease-out' });
  if (control) controls.push(control);
});

window.addEventListener('pagehide', () => {
  controls.forEach((control) => control.destroy?.());
  controls.length = 0;
});
