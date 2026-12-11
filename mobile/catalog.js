export { airlines, hasDemoStock, lines, price, products, sizes, stores } from '../src/data';

const artwork = {
  odyssey: [require('./assets/odyssey-0.webp'), require('./assets/odyssey-1.webp'), require('./assets/odyssey-2.webp'), require('./assets/odyssey-3.webp'), require('./assets/odyssey-4.webp')],
  prism: [require('./assets/prism-0.webp'), require('./assets/prism-1.webp'), require('./assets/prism-2.webp'), require('./assets/prism-3.webp'), require('./assets/prism-4.webp')],
  muse: [require('./assets/muse-0.webp'), require('./assets/muse-1.webp'), require('./assets/muse-2.webp'), require('./assets/muse-3.webp')],
  'smart-tag': [require('./assets/smart-tag.webp')],
  'child-carrier': [require('./assets/child-carrier.webp')],
  'cup-holder': [require('./assets/cup-holder.webp')],
};

export function imageFor(item, color = item.image ?? 0) {
  return artwork[item.id][color];
}
