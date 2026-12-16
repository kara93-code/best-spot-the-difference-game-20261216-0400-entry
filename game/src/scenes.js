// The six corners of Lantern Row and every change hiding in them.
// Each scene is painted twice from the same code: the left picture with no
// changes, the right picture with every `key` below switched on. A change is
// a small, plausible market event — a lantern swapped, a cat slipped away, a
// price board rewritten — never a random object pasted in. Coordinates are
// in the 600x440 picture space both canvases share; `r` is the forgiving
// click radius around the change, and `label` is what the found-log records.

export const PICTURE_WIDTH = 600;
export const PICTURE_HEIGHT = 440;

export const SCENES = [
  {
    id: 'gate',
    name: 'The Lantern Gate',
    pip: 'Gate',
    timeLimit: 150,
    intro: 'The market gate at dusk. Seven small things are about to change.',
    differences: [
      { key: 'gate-lantern', x: 104, y: 74, r: 34, label: 'a gate lantern turned teal' },
      { key: 'gate-number', x: 300, y: 152, r: 32, label: 'the gate plaque now reads 9' },
      { key: 'gate-window', x: 516, y: 168, r: 32, label: 'an upstairs window went dark' },
      { key: 'gate-flag', x: 452, y: 198, r: 32, label: 'a bunting flag came down' },
      { key: 'gate-jars', x: 128, y: 292, r: 34, label: 'a pickle jar was sold' },
      { key: 'gate-basket', x: 92, y: 344, r: 34, label: 'the bicycle basket lost its blooms' },
      { key: 'gate-cat', x: 478, y: 352, r: 36, label: 'the crate cat slipped away' },
    ],
  },
  {
    id: 'noodles',
    name: 'Noodle Stall Row',
    pip: 'Noodles',
    timeLimit: 150,
    intro: 'Steam, chili oil and a queue that never shortens. Eight changes.',
    differences: [
      { key: 'noodle-awning', x: 392, y: 142, r: 36, label: 'an awning stripe changed colour' },
      { key: 'noodle-menu', x: 262, y: 202, r: 34, label: 'the soup price rose to 17' },
      { key: 'noodle-lantern', x: 528, y: 196, r: 32, label: 'the corner lantern was taken in' },
      { key: 'noodle-hat', x: 300, y: 218, r: 32, label: "the cook's hat band turned red" },
      { key: 'noodle-steam', x: 178, y: 272, r: 34, label: 'the broth pot stopped steaming' },
      { key: 'noodle-bowls', x: 452, y: 286, r: 34, label: 'a fourth bowl joined the stack' },
      { key: 'noodle-chili', x: 352, y: 292, r: 32, label: 'the chili jar turned green' },
      { key: 'noodle-stool', x: 370, y: 398, r: 34, label: 'a stool was repainted blue' },
    ],
  },
  {
    id: 'carts',
    name: 'Fruit & Flower Carts',
    pip: 'Carts',
    timeLimit: 165,
    intro: 'Two carts, one signpost, and a bird with opinions. Nine changes.',
    differences: [
      { key: 'cart-umbrella', x: 452, y: 132, r: 38, label: 'an umbrella panel turned violet' },
      { key: 'cart-bird', x: 300, y: 150, r: 32, label: 'the signpost bird flew off' },
      { key: 'cart-arrow', x: 300, y: 206, r: 32, label: 'the sign arrow flipped round' },
      { key: 'cart-scale', x: 258, y: 232, r: 32, label: 'the scale needle swung over' },
      { key: 'cart-oranges', x: 110, y: 272, r: 34, label: 'the top orange was bought' },
      { key: 'cart-melon', x: 222, y: 292, r: 34, label: 'a melon lost its stripes' },
      { key: 'cart-flowers', x: 470, y: 300, r: 36, label: 'the marigolds turned pink' },
      { key: 'cart-bucket', x: 520, y: 382, r: 34, label: 'a flower bucket was carried off' },
      { key: 'cart-crate', x: 86, y: 392, r: 34, label: 'the crate stencil now reads 9' },
    ],
  },
  {
    id: 'teahouse',
    name: 'The Tea House Balcony',
    pip: 'Tea House',
    timeLimit: 165,
    intro: 'Curtains, cups and quiet watchers above the street. Nine changes.',
    differences: [
      { key: 'tea-sign', x: 300, y: 132, r: 34, label: 'the sign cup turned gold' },
      { key: 'tea-curtain', x: 140, y: 150, r: 36, label: 'a curtain changed to plum' },
      { key: 'tea-window-cat', x: 462, y: 150, r: 34, label: 'the window cat left its sill' },
      { key: 'tea-bulb', x: 392, y: 202, r: 30, label: 'a balcony bulb went out' },
      { key: 'tea-plant', x: 238, y: 232, r: 32, label: 'the balcony flowers turned white' },
      { key: 'tea-towel', x: 340, y: 246, r: 32, label: 'the rail towel lost its stripe' },
      { key: 'tea-lantern', x: 72, y: 262, r: 34, label: 'the door lantern stretched long' },
      { key: 'tea-pot', x: 150, y: 356, r: 34, label: 'the teapot turned celadon' },
      { key: 'tea-cup', x: 452, y: 362, r: 32, label: 'a tea cup was cleared away' },
    ],
  },
  {
    id: 'workshop',
    name: "The Lantern Maker's Workshop",
    pip: 'Workshop',
    timeLimit: 180,
    intro: 'Where every lantern in the row is born. Ten changes, smaller now.',
    differences: [
      { key: 'shop-bulb', x: 210, y: 84, r: 30, label: 'a workshop bulb went out' },
      { key: 'shop-clock', x: 300, y: 128, r: 32, label: 'the wall clock jumped ahead' },
      { key: 'shop-lantern-colour', x: 150, y: 196, r: 34, label: 'a shelf lantern turned jade' },
      { key: 'shop-lantern-gone', x: 438, y: 196, r: 34, label: 'a shelf lantern was sold' },
      { key: 'shop-scissors', x: 356, y: 262, r: 30, label: 'the hanging scissors were taken down' },
      { key: 'shop-sign', x: 512, y: 286, r: 34, label: 'the door sign flipped to SHUT' },
      { key: 'shop-frame', x: 210, y: 330, r: 34, label: 'a lantern frame became a star' },
      { key: 'shop-crane', x: 392, y: 344, r: 30, label: 'the paper crane vanished' },
      { key: 'shop-paint', x: 300, y: 348, r: 30, label: 'a paint jar turned indigo' },
      { key: 'shop-paper', x: 96, y: 352, r: 34, label: 'a paper roll turned scarlet' },
    ],
  },
  {
    id: 'river',
    name: 'River Steps at Closing',
    pip: 'River',
    timeLimit: 180,
    intro: 'Last light on the water. Eleven changes before the row goes dark.',
    differences: [
      { key: 'river-moon', x: 92, y: 72, r: 34, label: 'the crescent moon flipped' },
      { key: 'river-window', x: 528, y: 158, r: 32, label: 'a riverside window went dark' },
      { key: 'river-lamp', x: 300, y: 142, r: 32, label: 'the bridge lamp went out' },
      { key: 'river-fireflies', x: 520, y: 250, r: 36, label: 'most of the fireflies drifted off' },
      { key: 'river-shutter', x: 110, y: 272, r: 36, label: 'a stall shutter rolled halfway down' },
      { key: 'river-sign', x: 300, y: 286, r: 32, label: 'the pier sign now reads 8' },
      { key: 'river-crates', x: 398, y: 318, r: 34, label: 'a crate joined the stack' },
      { key: 'river-rope', x: 248, y: 338, r: 32, label: 'the rope coil was taken away' },
      { key: 'river-boat', x: 468, y: 314, r: 34, label: 'the boat lantern turned red' },
      { key: 'river-duck', x: 150, y: 386, r: 34, label: 'the river duck paddled off' },
      { key: 'river-reflection', x: 210, y: 402, r: 36, label: 'a lantern reflection faded out' },
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, scene) => sum + scene.differences.length, 0);
