export const price = 'BDT X,XXX'

export const sizes = {
  Cabin: [54, 35, 21],
  Medium: [65, 44, 26],
  Large: [75, 49, 30],
}

export const lines = [
  { id: 'odyssey', name: 'Odyssey Executive', short: 'Odyssey', tagline: 'The art of travelling well.', description: 'A clean hard shell, smooth-rolling wheels and a considered interior for the journeys you make most.', image: 0, colors: ['Navy','Black','Olive','Sand','Burgundy'], tones: ['#384962','#24242a','#626449','#c4ac85','#6b373d'], trips: ['weekend','business','family','student'] },
  { id: 'prism', name: 'Prism Statement', short: 'Prism', tagline: 'Travel in full colour.', description: 'Gradient shells inspired by the colours you find when you go somewhere new.', image: 1, colors: ['Sunset','Lagoon','Dune','Twilight','Graphite'], tones: ['#ec986e','#499b98','#b7896d','#8173ac','#66666d'], trips: ['weekend','family','student'] },
  { id: 'muse', name: 'Muse Limited Editions', short: 'Muse', tagline: 'Carry a piece of the story.', description: 'Numbered pre-order drops with illustrated panels inspired by places and stories worth keeping.', image: 0, colors: ['Dhaka skyline','Mountains','Heritage','Sea turtle'], tones: ['#b29683','#8f9c69','#a25f56','#659983'], trips: ['weekend','family'], preorder: true },
]

export const accessories = [
  { id: 'smart-tag', name: 'Smart Tag', short: 'Accessories', description: 'A Kai plush with a tracker.', colors: ['Purple'], tones: ['#7040D8'], trips: ['weekend','business','family','student'] },
  { id: 'child-carrier', name: 'Child Carrier', short: 'Accessories', description: 'A ride-on seat accessory for family trips.', colors: ['Navy'], tones: ['#384962'], trips: ['family'] },
  { id: 'cup-holder', name: 'Cup Holder', short: 'Accessories', description: 'A place for your drink between stops.', colors: ['Black'], tones: ['#24242a'], trips: ['weekend','business','family','student'] },
]

// Replace each placeholder with the price approved for that product.
export const productPrices = {
  odyssey: price,
  prism: price,
  muse: price,
  'smart-tag': price,
  'child-carrier': price,
  'cup-holder': price,
}

export const products = [...lines, ...accessories].map(item => ({ ...item, price: productPrices[item.id] }))
export const imageFor = (item, index = item.image ?? 0) => '/media/' + item.id + (lines.some(line => line.id === item.id) ? '-' + index : '') + '.webp'

export const features = [
  ['Adaptive Suspension', 'Cushioned wheels for uneven surfaces.'],
  ['Quick Swap wheels', 'Replaceable wheel modules.'],
  ['Weigh Sense', 'Built-in scale.'],
  ['GPS tracker', 'Tracking concept for finding your bag.'],
  ['Touch Lock', 'Fingerprint access concept.'],
  ['TSA-accepted lock', 'Proposed lock specification.'],
  ['ReShell', 'Shell designed around recycled materials.'],
  ['Corner protection', 'Replaceable corner guards.'],
  ['Customizable panel', 'Choose a finish on supported bags.'],
  ['Washable interior', 'Removable lining for easy care.'],
]

export const airlines = [
  { name: 'Biman Bangladesh Airlines', limit: [55, 36, 23] },
  { name: 'US-Bangla Airlines', limit: [55, 35, 20] },
  { name: 'Air Astra', limit: [55, 35, 25] },
]

export const stores = [
  { id: 'gulshan', name: 'Gulshan', kind: 'KAIROS Experience Studio', area: 'Gulshan, Dhaka', stock: [true,true,false,true,true,true] },
  { id: 'bashundhara', name: 'Bashundhara City', kind: 'KAIROS Experience Studio', area: 'Panthapath, Dhaka', stock: [true,false,false,true,false,true] },
  { id: 'apex', name: 'Selected Apex outlets', kind: 'KAIROS Corners', area: 'Bangladesh · proposed locations', stock: [false,true,false,false,true,true] },
]

export function hasDemoStock(store, productId, size, colourIndex) {
  const productIndex = products.findIndex(item => item.id === productId)
  if (!store?.stock[productIndex]) return false
  if (!size) return true
  const sizeIndex = Object.keys(sizes).indexOf(size)
  const storeIndex = stores.indexOf(store)
  return (sizeIndex + colourIndex + storeIndex) % 4 !== 3
}
