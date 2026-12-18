import { patrol, floors, type Walker, type Pose } from "./patrol";
import WorldRenderer, { type Entity } from "./worldrenderer";

type Room = { level: number; damaged: boolean; locked: boolean };
type Context = CanvasRenderingContext2D;
const palette = [
  "#58e8ff",
  "#ffae53",
  "#48ddff",
  "#62ffb7",
  "#ffbd50",
  "#ff7048",
  "#ce88ff",
  "#70aaff",
];
const dark = "#070f1a",
  steel = "#40566c",
  edge = "#8094a2",
  cyan = "#65f5ff";
const round = Math.round;

// All measurements are in station pixels. The transparent room buttons above
// this scene share the original cutaway's asymmetric deck heights.
function tools(c: Context) {
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(round(x), round(y), w, h);
  }
  function panel(x: number, y: number, w: number, h: number, color = steel) {
    box(x - 1, y - 1, w + 2, h + 2, dark);
    box(x, y, w, h, color);
    box(x, y, w, 1, "#ffffff38");
    box(x, y + h - 2, w, 2, "#00000065");
    box(x + w - 2, y, 2, h, "#00000030");
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color + "66");
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function lamp(x: number, y: number, w: number, color: string) {
    box(x - 1, y - 1, w + 2, 4, dark);
    box(x, y, w, 2, color);
    glow(x + w / 2, y, w + 9, color);
  }
  function stripe(x: number, y: number, w: number, color: string) {
    box(x, y, w, 5, dark);
    for (let i = 0; i < w - 6; i += 8)
      for (let j = 0; j < 5; j++) box(x + i + 4 - j, y + j, 3, 1, color);
  }
  return { box, panel, glow, lamp, stripe };
}

function architecture(c: Context, rooms: Room[]) {
  const { box, panel, glow, lamp, stripe } = tools(c);
  box(0, 0, 480, 496, dark);
  // Shared service trunks, rails, ladder and four continuous decks.
  for (let y = 0; y < 496; y += 12) {
    box(216, y, 48, 10, "#102131");
    box(229, y, 22, 2, steel);
    for (const x of [2, 8, 215, 221, 256, 262, 470, 476]) {
      box(x, y, 3, 12, steel);
      box(x, y, 1, 11, edge);
      box(x - 1, y, 5, 2, "#253644");
    }
  }
  for (const x of [226, 253]) box(x, 0, 1, 496, "#167f99");
  for (const [i, r] of rooms.entries()) {
    const x = i % 2 ? 270 : 14,
      y = floors[i >> 1],
      top = i < 2 ? 6 : floors[(i >> 1) - 1] + 24;
    const col = r.damaged ? "#ff694d" : palette[i];
    const lit = r.level > 0;
    const h = y - top;
    box(x, top, 196, h, "#0b1725");
    for (let j = 0; j < 7; j++) {
      const a = x + j * 28;
      panel(a + 1, top + 8, 26, h - 24, lit ? "#243950" : "#192534");
      box(a + 3, top + 12, 22, h - 32, "#00000035");
      for (let k = 0; k < 5; k++)
        box(a + 7, top + 15 + k * 3, 13, 1, "#0a1421");
      box(a + 4, top + 11, 2, 2, steel);
    }
    for (let k = 0; k < 2; k++) {
      panel(x, top + 4 * k, 196, 3, k ? "#384d5c" : "#875441");
      for (let j = 8; j < 196; j += 34) box(x + j, top + 4 * k - 1, 3, 5, edge);
    }
    // Deck tiles and illuminated sill.
    for (let j = 0; j < 8; j++)
      for (let k = 0; k < 2; k++)
        panel(x + j * 25, y - 17 + k * 11, 24, 10, k ? "#28394a" : "#32475a");
    for (let j = 0; j < 9; j++) {
      panel(x + j * 22, y + 6, 21, 14, "#213547");
      box(x + j * 22 + 4, y + 10, 13, 5, dark);
    }
    box(x, y + 5, 196, 1, lit ? col : steel);
    for (const a of [x + 4, x + 181]) {
      panel(a, top + 8, 10, h - 23);
      box(a + 3, top + 13, 4, h - 34, dark);
      box(a + 4, top + 14, 2, h - 36, lit ? col : "#223849");
      for (let k = 0; k < 3; k++) panel(a - 1, y - 23 - k * 14, 12, 3);
    }
    for (const a of [x + 30, x + 85, x + 141]) {
      panel(a - 4, top + 8, 32, 6);
      if (lit) lamp(a, top + 12, 24, col);
    }
    if (!lit) {
      for (let j = 0; j < 15; j++)
        panel(x + 24, y - 63 + j * 3, 148, 3, j % 3 ? "#1d2c3d" : "#263748");
      stripe(x + 24, y - 22, 148, r.damaged ? col : "#8c7144");
      for (const a of [x + 48, x + 136]) panel(a, y - 62, 5, 39, "#334356");
      panel(x + 81, y - 53, 34, 22);
      box(x + 84, y - 50, 28, 16, dark);
      c.fillStyle = r.damaged ? col : "#869daf";
      c.font = "bold 10px monospace";
      c.fillText(r.damaged ? "SOS" : r.locked ? "LOCK" : "OFF", x + 86, y - 39);
      for (const a of [x + 19, x + 157]) {
        panel(a, y - 28, 19, 15, "#574a3c");
        stripe(a + 1, y - 25, 17, "#b99057");
        panel(a + 6, y - 13, 21, 13, "#404f5a");
      }
      continue;
    }
    glow(x + 98, y - 41, 58, col);
    // Equipment racks come online in pairs as a division grows.
    for (let j = 0; j < 4; j++) {
      const a = x + [20, 158, 41, 137][j];
      panel(a, y - 54, 18, 40, "#354f61");
      box(a + 2, y - 51, 14, 33, dark);
      for (let k = 0; k < 5; k++) {
        panel(a + 3, y - 50 + 6 * k, 12, 5, "#253847");
        if (j < r.level)
          box(a + 4, y - 49 + 6 * k, 2 + ((k * 7 + j) % 8), 2, col);
      }
      if (j < r.level) lamp(a + 4, y - 56, 10, col);
    }
    // A different centrepiece for every division.
    const m = x + 98;
    panel(m - 34, y - 24, 68, 10);
    lamp(m - 24, y - 21, 48, col);
    if (i === 2) {
      // Holographic tactical display.
      panel(m - 22, y - 29, 44, 5);
      for (let radius = 8; radius <= 20; radius += 6) {
        for (let a = 0; a < Math.PI * 2; a += 0.08)
          box(
            m + Math.cos(a) * radius,
            y - 52 + Math.sin(a) * radius,
            1,
            1,
            col,
          );
      }
      box(m - 22, y - 52, 45, 1, col);
      box(m, y - 74, 1, 45, col);
      glow(m, y - 52, 23, col);
    } else if (i === 3) {
      for (const a of [m - 27, m - 8, m + 11]) {
        panel(a, y - 56, 16, 31);
        box(a + 2, y - 53, 12, 24, "#155052");
        box(a + 4, y - 52, 2, 20, col);
        box(a + 5, y - 45, 7, 2, col);
        box(a + 8, y - 48, 2, 8, col);
      }
    } else if (i === 4 || i === 5) {
      panel(m - 33, y - 57, 66, 31, "#17283c");
      for (let j = 0; j < 4; j++) {
        const a = m - 27 + j * 15;
        if (i === 4) {
          box(a + 3, y - 53, 3, 22, edge);
          box(a, y - 45, 7, 9, "#92694b");
          box(a + 5, y - 40, 5, 3, steel);
        } else {
          box(a + 4, y - 40, 2, 14, steel);
          box(a, y - 50, 10, 12, col);
          box(a + 2, y - 48, 6, 8, dark);
          box(a + 4, y - 46, 2, 4, col);
        }
      }
    } else if (i === 7) {
      panel(m - 12, y - 35, 24, 10);
      panel(m - 29, y - 48, 37, 14);
      panel(m + 8, y - 45, 23, 8);
      for (let j = 0; j < 5; j++)
        panel(m - 24 + j * 6, y - 50, 3, 18, "#659cbd");
      lamp(m + 22, y - 42, 10, col);
    } else if (i === 6) {
      for (const a of [m - 26, m + 21]) {
        panel(a, y - 51, 6, 26);
        box(a + 1, y - 49, 4, 20, col);
      }
      panel(m - 28, y - 57, 57, 6);
      lamp(m - 11, y - 52, 22, col);
    } else {
      panel(m - 33, y - 58, 66, 31);
      box(m - 31, y - 56, 62, 27, "#092137");
      for (let j = 0; j < 8; j++)
        box(m - 29 + j * 8, y - 56, 1, 27, col + "44");
      for (let j = 0; j < 4; j++)
        box(m - 31, y - 55 + j * 7, 62, 1, col + "44");
      for (let j = 0; j < 16; j++)
        box(m - 27 + ((j * 23) % 53), y - 53 + ((j * 11) % 21), 3, 2, col);
    }
    for (const a of [m - 40, m + 23]) {
      panel(a, y - 27, 17, 11);
      box(a + 2, y - 25, 13, 6, dark);
      box(a + 3, y - 24, 9, 2, col);
      panel(a - 2, y - 16, 21, 6);
    }
  }
  for (let j = 0; j < 20; j++) {
    panel(j * 24, 458, 23, 34, "#192d40");
    panel(j * 24 + 4, 463, 16, 22, "#091623");
    for (let k = 0; k < 4; k++) box(j * 24 + 6, 466 + 4 * k, 12, 2, steel);
  }
  for (const y of floors) {
    stripe(211, y + 6, 58, "#c88842");
    for (const x of [215, 258]) lamp(x, y - 21, 6, cyan);
  }
}

function operator(
  c: Context,
  x: number,
  y: number,
  color: string,
  stride: number,
  flip: boolean,
  member?: Walker,
) {
  c.save();
  c.translate(round(x), round(y));
  if (flip) c.scale(-1, 1);
  const { box, panel, glow } = tools(c);
  const gold = "#ffd269";
  if (member?.selected) {
    glow(0, -11, 19, gold);
    box(-8, 0, 16, 1, gold);
    if (member.squad) {
      c.shadowColor = gold;
      c.shadowBlur = 4;
      color = gold;
    }
  }
  if (!member) c.scale(0.78, 0.78);
  box(-8, -1, 16, 3, "#050b15ab");
  for (const side of [-1, 1]) {
    const foot = side * (1 + round(stride * 3));
    const lift = side * stride > 0.4 ? 1 : 0;
    box(foot - 1, -7, 3, 6 - lift, side < 0 ? "#141c2d" : "#213044");
    box(foot - 1, -2 - lift, 4, 2, "#020712");
  }
  c.translate(0, -round(Math.abs(stride)));
  panel(-5, -14, 10, 8, color);
  box(-3, -13, 6, 5, "#243245");
  box(0, -12, 2, 2, cyan);
  panel(-7 + round(stride), -13, 4, 6);
  panel(4 - round(stride), -13, 3, 6, color);
  box(-5, -22, 10, 9, dark);
  panel(-4, -23, 9, 8, color);
  box(-3, -22, 6, 1, "#fff9");
  box(-2, -20, 8, 4, "#080e23");
  box(0, -19, 5, 2, "#9affff");
  box(-6, -20, 2, 4, steel);
  if (member) {
    c.shadowBlur = 0;
    // Distinct field kits remain visible even when the suits turn gold.
    const accent = member.suit;
    box(-4, -22, 8, 2, accent);
    switch (member.role) {
      case "Combat Medic":
        box(-8, -14, 6, 7, "#f3f8ff");
        box(-7, -11, 4, 1, "#e43459");
        box(-6, -13, 2, 5, "#e43459");
        break;
      case "Sniper":
        box(-8, -25, 2, 17, edge);
        box(-9, -21, 4, 3, dark);
        box(-8, -25, 2, 2, accent);
        break;
      case "Team Leader":
        box(-6, -26, 1, 8, edge);
        box(-7, -27, 3, 2, cyan);
        box(-5, -15, 11, 2, accent);
        break;
      case "Science Officer":
        panel(-9, -18, 4, 10, steel);
        box(-8, -17, 2, 7, cyan);
        box(2, -20, 4, 3, accent);
        break;
      case "Assassin":
        box(-6, -15, 11, 2, accent);
        box(-10, -14, 6, 2, accent);
        box(-12, -13 + round(stride), 3, 2, accent);
        break;
      case "Soldier":
        panel(-9, -15, 6, 5, accent);
        panel(3, -15, 6, 5, accent);
        break;
    }
    if (member.selected) box(-4, -24, 9, 2, gold);
  }
  c.restore();
}

// Place the active team's badges first. Hide an off-duty label when two
// patrols cross instead of printing two names on top of one another.
function badges(ctx: Context, walkers: Pose[]) {
  const used: { x: number; y: number; w: number }[] = [];
  const { box } = tools(ctx);
  ctx.font = "bold 8px monospace";
  ctx.textAlign = "center";
  for (const { x, y, member } of [...walkers].sort(
    (a, b) => Number(b.member.selected) - Number(a.member.selected),
  )) {
    const text = (member.squad ? "S " : "") + member.tag;
    const w = Math.ceil(ctx.measureText(text).width) + 6;
    const start = round(Math.max(1, Math.min(479 - w, x - w / 2)));
    const top = round(y) - 40;
    const row = (
      member.selected ? [top, top - 12, top - 24, top - 36] : [top]
    ).find(
      (r) =>
        !used.some(
          (b) =>
            Math.abs(r - b.y) < 12 &&
            start < b.x + b.w + 1 &&
            start + w + 1 > b.x,
        ),
    );
    if (row === undefined) continue;
    used.push({ x: start, y: row, w });
    box(start, row, w, 10, member.selected ? "#412b0b" : "#03111eda");
    if (member.selected) box(start, row + 10, w, 1, "#ffcc57");
    ctx.fillStyle = member.selected ? "#ffe499" : "#b6d4ed";
    ctx.fillText(text, start + w / 2, row + 8);
  }
}

export function simulate(
  canvas: HTMLCanvasElement,
  divisions: Room[],
  crew: Walker[],
) {
  const rooms = [
    {
      level: 1 + crew.filter((p) => p.selected).length,
      locked: false,
      damaged: false,
    },
    { level: 2, locked: false, damaged: false },
    ...divisions,
  ];
  const baseCv = document.createElement("canvas");
  baseCv.width = canvas.width;
  baseCv.height = canvas.height;
  architecture(baseCv.getContext("2d")!, rooms);
  const ctx = canvas.getContext("2d")!;
  const renderer = WorldRenderer.create();
  const cache = { baseCv };
  const { box, panel, lamp, glow, stripe } = tools(ctx);
  const route = patrol(
    crew,
    rooms.map((r) => r.level),
  );
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    last = 0;
  function draw(now: number) {
    if (!motion.matches) frame = requestAnimationFrame(draw);
    if (now && now - last < 1000 / 24) return;
    last = now;
    const t = now / 1000;
    renderer.begin({ now, cache });
    renderer.drawBase(ctx);
    const actors: Entity[] = [];
    for (const [i, room] of rooms.entries()) {
      const y = floors[i >> 1],
        x = i % 2 ? 368 : 112,
        col = palette[i];
      if (room.damaged) {
        const k = (t * 2 + i) % 1;
        glow(x + 14, y - 32, 22 + round(6 * Math.cos(t * 6)), "#ff3820");
        for (let j = 0; j < 7; j++)
          box(
            x + 14 + Math.cos(j * 4) * k * 14,
            y - 20 - k * (20 + j * 3),
            2,
            2,
            "#ffab50",
          );
      }
      if (!room.level) continue;
      if (i < 2) box(x - 29 + ((t * 23) % 57), y - 55, 2, 25, col);
      if (i === 2) {
        for (let j = 0; j < 21; j++)
          box(
            x + Math.cos(2 * t) * j,
            y - 52 + Math.sin(2 * t) * j,
            2,
            2,
            "#caffff",
          );
        for (let j = 0; j < room.level; j++)
          box(
            x + [-10, 6, -5, 12][j],
            y - 52 + [5, -12, -6, 4][j],
            3,
            3,
            "#ffb565",
          );
      }
      if (i === 3)
        for (let j = 0; j < 3; j++)
          box(
            x - 24 + j * 19,
            y - 42 + Math.sin(3 * t + j) * 9,
            10,
            1,
            "#caffff",
          );
      if (i === 7) {
        const charge = Math.floor(t * 5) % 6;
        for (let j = 0; j < charge; j++)
          box(x - 24 + j * 6, y - 48, 2, 13, cyan);
        if (charge === 5) glow(x + 30, y - 41, 14, cyan);
      }
      if (i === 6) {
        for (let j = 0; j < 14; j++) {
          const a = (j * Math.PI) / 7 + t;
          box(x + Math.sin(a) * 15, y - 40 + Math.cos(a) * 9, 2, 2, col);
        }
        glow(x, y - 40, 16, col);
        box(x - 3, y - 43 + Math.sin(3 * t) * 3, 7, 7, "#ffffff");
      }
      for (let j = 0; j < Math.min(4, room.level); j++) {
        const a = x + [-70, 68, -49, 47][j];
        box(a - 3, y - 49 + 6 * (Math.floor(t * 3 + j) % 5), 6, 2, "#e6ffff");
        if (j < route.occupancy[i]) continue;
        const phase = t * (0.48 + j * 0.06) + i + 2 * j;
        const walk = Math.cos(phase);
        const foot = y - 5 + (j % 2) * 6;
        actors.push({
          y: foot,
          draw: (c) =>
            operator(
              c,
              x + [-29, 29, -71, 71][j] + walk * 12,
              foot,
              col,
              Math.sin(t * 10) * Math.sin(phase),
              Math.sin(phase) > 0,
            ),
        });
      }
    }
    const { walkers, lift } = route.at(t);
    const y = round(lift);
    panel(224, y - 29, 32, 35, "#48667b");
    box(227, y - 26, 26, 28, dark);
    for (let a = 0; a < 4; a++) box(228, y - 24 + a * 6, 24, 1, steel);
    lamp(228, y - 28, 24, cyan);
    stripe(224, y + 3, 32, "#ffa959");
    for (const { member, x, y, left, walking } of walkers) {
      actors.push({
        y: y + 10,
        draw: (c) =>
          operator(
            c,
            x,
            y,
            member.suit,
            walking ? Math.sin(x * 0.34) : 0,
            left,
            member,
          ),
      });
    }
    renderer.drawEntities(ctx, actors);
    badges(ctx, walkers);
    renderer.finish();
  }
  function restart() {
    cancelAnimationFrame(frame);
    last = 0;
    draw(0);
  }
  motion.addEventListener("change", restart);
  restart();
  return () => {
    cancelAnimationFrame(frame);
    motion.removeEventListener("change", restart);
    renderer.dispose();
  };
}
