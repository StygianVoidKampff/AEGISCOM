// Tile labels printed on the Campaign Book v1.5 diagrams. SP counts
// separate tiles, not numbered deploy points printed over other tiles.
// prettier-ignore
const maps = new Map<string, { page: number; tiles: string }>([
  ["Mission 1 · Counter-Strike", { page: 19, tiles: "A1 A3 A7 A8 A9 C2 CR1 E1 E2 J2 J3 J7 SP" }],
  ["Mission 2a · Extraction", { page: 21, tiles: "A1 A2 A3 A4 C3 C4 CR1 E1 J2 J4 J7 SP SP" }],
  ["Mission 2b · Cut Supply Lines", { page: 22, tiles: "A1 A9 C2 CR1 D3 D4 E1 J2 J4 SP SP" }],
  ["Mission 3a · Data Mining", { page: 24, tiles: "A1 A3 A5 A7 A8 C3 C4 CR1 E1 E2 J2 J3 SP SP" }],
  ["Mission 3b · If You Build it, They Will Die", { page: 25, tiles: "A2 A3 A7 A8 A9 C2 CR1 D4 E1 E3 J2 J4 SP SP SP" }],
  ["Mission 4a · Infiltrate and Detonate", { page: 27, tiles: "A1 A2 A4 A5 C3 C5 C6 CR1 E1 E2 J2 J3 SP SP SP" }],
  ["Mission 4b · Ultimate Power", { page: 29, tiles: "A1 A2 A3 A4 A8 A9 C2 C3 CR1 D4 F2 I3 J1 SP SP" }],
  ["Mission 5 · In the Shadow of Death", { page: 31, tiles: "B1 B2 B3 B4 B7 B9 D1 D2 D3 E1 E3 J2 SP SP SP SP" }],
  ["Mission 6a · Killing Them Softly", { page: 32, tiles: "A1 A2 A3 A11 CR1 D5 D6 E1 E2 E3 J2 J3 J4 J6 SP SP SP" }],
  ["Mission 6b · Behind Enemy Lines", { page: 34, tiles: "B1 B2 B3 B4 B7 B8 D3 D4 E2 E3 F1 I3 J1 J3 SP SP SP" }],
  ["Mission 7a · Served Cold", { page: 36, tiles: "A1 A2 A3 A4 A7 A8 A11 C2 C3 C4 F1 F2 F3 J6 SP SP" }],
  ["Mission 7b · Break the Siege", { page: 38, tiles: "B1 B2 B8 B9 C5 C6 D4 E1 E2 E3 J2 J3 J5 J6 J7 SP SP" }],
  ["Mission 8a · Tip of the Spear", { page: 39, tiles: "A1 A3 A4 A5 A7 CR1 D2 D3 E1 E2 F4 SP SP" }],
  ["Mission 8b · Act of Valor", { page: 41, tiles: "A1 A2 A3 A4 A5 A7 A8 A9 A10 C4 F2 J2 J6 J7 SP SP SP SP" }],
  ["Mission 9 · In Too Deep", { page: 42, tiles: "B7 B8 B9 CR1 D2 D3 D4 I3 J1 J4 J5 SP SP SP" }],
  ["Mission 10a · Tracking the Beast", { page: 44, tiles: "A1 A2 A3 C2 C3 D1 D4 E1 E2 G1 I3 J3 J4 J5 SP SP SP" }],
  ["Mission 10b · The Kill Box", { page: 46, tiles: "A7 A8 A9 C2 CR1 D3 D4 E1 E2 F3 H1 SP SP SP" }],
  ["Mission 11a · Finding a Weakness", { page: 49, tiles: "A1 A2 A3 A4 A10 C2 C5 C6 CR1 E1 F2 J2 J3 SP SP SP SP SP" }],
  ["Mission 11b · Head of the Snake", { page: 50, tiles: "A3 A4 A8 A9 CR1 D3 D4 E1 E2 E3 G1 J2 J7 SP SP SP SP" }],
  ["Mission 12a · The Gate", { page: 52, tiles: "A1 A2 A9 C2 C3 D4 E1 H1 I3 J2 J3 J5 J6" }],
  ["Mission 12b · Into the Lion’s Den", { page: 54, tiles: "A1 A2 A7 A8 C2 C3 G1 J2 J4 SP SP SP SP" }],
  ["Special Op 1 · Armed Escort", { page: 56, tiles: "A1 A2 C5 C6 J1 J2 SP SP" }],
  ["Special Op 2 · Arms Stockpile", { page: 57, tiles: "B1 B2 C2 C5 C6 D4 J1 J4" }],
  ["Special Op 3 · Xethan Weapons Factory", { page: 58, tiles: "A1 A11 C2 C5 C6 D3 E1 E2 G1 J2 J4" }],
  ["Special Op 4 · Defense System", { page: 59, tiles: "A1 A2 A3 A4 C2 D4 I3 J1 J2 SP SP" }],
  ["Special Op 5 · The Archives", { page: 60, tiles: "B1 B2 B7 B8 CR1 D4 E1 E2 F3 F4 J1 SP SP SP" }],
  ["Special Op 6 · R&D Facility", { page: 61, tiles: "A1 A2 A7 A8 C5 C6 D3 J1 J4 SP SP SP SP" }],
  ["Special Op 7 · Arms Deal", { page: 62, tiles: "B7 H1 J1 J4 J5 SP" }],
  ["Special Op 8 · The Infection", { page: 63, tiles: "A1 A2 A3 A5 A7 A10 D3 D4 E1 E3 J4 J5 J7 SP SP" }],
  ["Special Op 9 · Supply Depot", { page: 64, tiles: "A7 D5 D6 E2 G1 J1 J2 J6 J7 SP" }],
  ["Special Op 10 · Xethan Bio-Lab", { page: 65, tiles: "A2 A3 A4 A8 CR1 D2 E1 E3 I3 J4 SP" }],
  ["Special Op 11 · Last Stand", { page: 66, tiles: "B1 B2 B3 B5 B7 B8 D3 D4 F2 J2 J4 J6 SP SP SP" }],
  ["Special Op 12 · Captured VIP’s", { page: 67, tiles: "B1 B2 B3 B4 B7 B8 D1 E1 J2 J5 SP SP SP SP" }],
  ["Special Op 13 · Black Site", { page: 68, tiles: "A1 A2 A3 A4 A7 A8 CR1 D2 D4 E1 E2 J2 J4 J5 SP SP SP" }],
  ["Special Op 14 · Xethan Blueprints", { page: 69, tiles: "B1 B2 B3 B4 C2 CR1 F2 J1 J2 J5 SP" }],
  ["Special Op 15 · Prison Break", { page: 70, tiles: "A7 A8 A11 C2 CR1 D5 D6 E1 E2 J2 J6 J7 SP SP" }],
  ["Special Op 16 · Caveat Emptor", { page: 71, tiles: "A10 A11 C2 C4 C5 C6 J1 J4 SP" }],
  ["Special Op 17 · Kaazag’s Hoard", { page: 72, tiles: "A8 C3 C4 G1 J2 SP SP" }],
  ["Special Op 18 · Extreme Prejudice", { page: 73, tiles: "A9 A11 C2 C3 CR1 D4 D5 D6 E1 E2 E3 J2 SP SP" }],
  ["Special Op 19 · Disposable Heroes", { page: 74, tiles: "A7 A9 A10 J1 J2 J7 SP SP" }],
  ["Special Op 20 · Fist of Kaazag", { page: 75, tiles: "A1 A2 A7 G1 J2 J3 J4 J5 J6 J7" }],
  ["Special Op 21 · Playing on the Mind", { page: 76, tiles: "B9 H1 J2 SP SP" }],
  ["Special Op 22 · The Gate Keeper", { page: 77, tiles: "A3 A4 A11 C3 D4 H1 J4" }],
  ["Special Op 23 · World in a World", { page: 78, tiles: "A9 C2 C3 H1 J1 J2 J7 SP" }],
  ["Special Op 24 · The Depths of Horror", { page: 79, tiles: "A1 A2 A7 A8 A9 C2 C3 C4 E2 J2 J6 J7" }],
  ["Special Op 25 · Death Walking", { page: 81, tiles: "A1 A2 A3 A4 A8 A9 C2 C3 C4 CR1 J7 SP SP" }],
]);

export function missionMap(title: string) {
  const map = maps.get(title);
  if (!map) return;
  const { page, tiles } = map;
  const labels = tiles.split(" ");
  const counts = new Map<string, number>();
  for (const id of labels) counts.set(id, (counts.get(id) ?? 0) + 1);
  return { page, counts, total: labels.length };
}
