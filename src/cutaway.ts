// Percentages measured on the 4:3 cutaway. Each wing occupies 44% of the
// illustration. The center 12% belongs to the shared lift and walkways.
const decks = [
  { top: 0, height: 35 },
  { top: 35, height: 28 },
  { top: 63, height: 29 },
];

// Horizontal reveal boundaries within a wing for each upgrade tier.
// Command and the labs grow out from the center. The other rooms fill
// from the left, ending each tier at a shelf, pod or projection boundary.
const consoles = [
  [23, 70],
  [12, 76],
  [0, 84],
  [0, 100],
];
const reveals = [
  consoles,
  [
    [0, 52],
    [0, 65],
    [0, 76],
    [0, 100],
  ],
  [
    [0, 30],
    [0, 51],
    [0, 70],
    [0, 100],
  ],
  [
    [0, 53],
    [0, 68],
    [0, 80],
    [0, 100],
  ],
  consoles,
  consoles,
];

export function wingStyle(index: number, level: number) {
  const deck = Math.floor(index / 2);
  const { top, height } = decks[deck];
  const [start, reach] = reveals[index][Math.max(0, level - 1)];
  return [
    "--x:" + (index % 2) * 100 + "%",
    // Background percentages use the difference between room and image size.
    // Match the entire deck even when fullscreen changes its aspect ratio.
    "--y:" + (100 * top) / (100 - height) + "%",
    "--art-height:" + 10000 / height + "%",
    "--deck:" + top + "%",
    "--deck-height:" + height + "%",
    "--stack:" + (3 - deck),
    "--start:" + start + "%",
    "--reach:" + reach + "%",
    "--level:" + level,
  ].join(";");
}

export function detailOffset(index: number) {
  // Crop out the rocky ceiling in the first deck close-up.
  return -(decks[Math.floor(index / 2)].top || 6) + "%";
}
