import { enemyDisplay } from "../enemies";
import { enemy } from "./enemy";
import { tools, operator, cyan, dark } from "./pixels";
import type { Pose } from "./patrol";

type Context = CanvasRenderingContext2D;
const { PI, sin, cos, round } = Math;
const magenta = "#fc60cb",
  ice = "#d1ffff",
  amber = "#ffab57";

function disk(c: Context, x: number, y: number, r: number, color: string) {
  const { box } = tools(c);
  for (let j = -r; j <= r; j++) {
    const w = round(Math.sqrt(r * r - j * j));
    box(x - w, y + j, 2 * w + 1, 1, color);
  }
}

// Bake the skyline once. The same city survives every change to the roster.
function city(c: Context) {
  const { box, panel, glow, lamp, stripe } = tools(c);
  const width = c.canvas.width;
  const pad = (width - 480) / 2;
  c.translate(pad, 0);
  let seed = 317;
  const rand = (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  };
  const sky = c.createLinearGradient(0, 0, 0, 83);
  sky.addColorStop(0, "#0b0d28");
  sky.addColorStop(0.4, "#393161");
  sky.addColorStop(0.78, "#b05271");
  sky.addColorStop(1, "#ff9255");
  c.fillStyle = sky;
  c.fillRect(-pad, 0, width, 120);
  for (let i = 0; i < width / 4; i++)
    box(rand(width) - pad, rand(53), 1, 1, "#eceeffaa");
  glow(100, 33, 62, "#83bfff");
  disk(c, 100, 33, 18, "#dab8df");
  disk(c, 103, 31, 16, "#ffe0df");
  for (let j = 0; j < 33; j++)
    box(87 + rand(24), 20 + rand(24), rand(6), 1, "#e2c0e7");
  for (let j = 0; j < 60; j++)
    box(rand(width) - pad, rand(55), rand(73), 1 + rand(3), "#261a422b");
  for (let i = 0; i < 2; i++) {
    for (let x = -pad; x < 480 + pad;) {
      const w = 8 + rand(20),
        y = 37 + i * 12 + rand(24);
      const base = i ? "#302444" : "#694466";
      box(x, y, w, 88 - y, base);
      box(x + 2, y - rand(5), w - 6, 8, base);
      if (rand(3) === 0) box(x + 4, y - 13, 1, 14, base);
      for (let h = y + 4; h < 82; h += 4)
        for (let k = 2; k < w - 1; k += 4)
          if (!rand(3)) box(x + k, h, 2, 1, "#ffb97b90");
      x += w + rand(6);
    }
  }
  const towers = [
    [0, 4, 30],
    [27, 30, 20],
    [51, 50, 17],
    [125, 29, 23],
    [147, 47, 19],
    [207, 42, 18],
    [268, 23, 25],
    [290, 37, 19],
    [312, 52, 23],
    [434, 35, 27],
    [456, 13, 26],
  ];
  for (let d = 22; d < pad + 30; d += 28 + rand(40)) {
    towers.push(
      [-d - 24, 16 + rand(44), 18 + rand(17)],
      [480 + d, 11 + rand(50), 21 + rand(17)],
    );
  }
  for (const [x, y, w] of towers) {
    box(x, y, w, 92 - y, "#14172e");
    box(x + w - 3, y, 3, 86 - y, "#29243b");
    for (let j = 0; j < w - 3; j += 4)
      box(x + j, y - rand(8), 3, 10, "#14172e");
    for (let h = y + 4; h < 78; h += 6) {
      box(x, h, w - 2, 1, "#393248");
      for (let k = 3; k < w - 4; k += 5) {
        box(
          x + k,
          h + 1,
          3,
          3,
          rand(6) ? "#080e22" : rand(2) ? "#ed895a" : "#738db3",
        );
      }
    }
    if (w > 20) {
      box(x + 8, y - 16, 1, 17, dark);
      box(x + 9, y - 12, 1, 13, dark);
      box(x + 7, y - 17, 3, 2, "#ff5967");
      glow(x + 8, y - 16, 7, "#ff324c");
    }
  }
  for (const x of [72, 176, 244, 328, 436]) {
    glow(x, 78, 33, "#ff5f26");
    for (let k = 0; k < 33; k++)
      box(
        x - 17 + rand(34),
        76 - rand(11),
        2 + rand(6),
        14,
        rand(2) ? "#ff8136" : "#f65735",
      );
  }
  for (let x = -pad; x < 480 + pad; x += 5) {
    const y = 71 + rand(12);
    box(x, y, 6, 95 - y, dark);
    box(x, y, 5, 2, "#623b48");
  }
  // Broken power lines and the blast wall over the underground shaft.
  for (const x of [12, 186, 452]) {
    box(x, 47, 3, 46, dark);
    box(x - 5, 48, 14, 2, dark);
    for (let j = 0; j < 58; j++)
      box(x + j, 49 + sin((j * PI) / 58) * 11, 1, 2, dark);
    lamp(x - 1, 46, 4, amber);
  }
  box(-pad, 87, width, 33, "#1d2336");
  for (let i = 0; i < width * 0.6; i++)
    box(
      rand(width) - pad,
      87 + rand(20),
      rand(16),
      1,
      rand(2) ? "#34384c" : "#101727",
    );
  for (let i = -Math.ceil(pad / 24); i < 20 + pad / 24; i++) {
    panel(i * 24, 108, 23, 12, "#223349");
    box(i * 24 + 4, 111, 14, 6, dark);
    box(i * 24 + 5, 112, 10, 1, "#314354");
  }
  for (const x of [-pad, 266]) stripe(x, 106, 214 + pad, "#b36c35");
  panel(218, 95, 44, 25);
  box(221, 97, 38, 23, dark);
  for (const x of [222, 256]) {
    box(x, 97, 2, 23, "#267891");
    lamp(x - 1, 97, 4, cyan);
  }
  for (let j = 0; j < 4; j++) box(226, 102 + 5 * j, 28, 1, "#304353");
}

function portal(c: Context, x: number, y: number, r: number, t: number) {
  const { box, glow } = tools(c);
  glow(x, y, r * 1.9, "#158aff");
  disk(c, x, y, r + 3, "#080f25");
  disk(c, x, y, r + 1, "#4c5074");
  disk(c, x, y, r - 1, "#121d3e");
  disk(c, x, y, r - 4, "#aaeefe");
  disk(c, x, y, r - 6, "#0cb6e9");
  disk(c, x, y, r - 8, "#075aaf");
  if (r > 16) {
    disk(c, x, y, r - 11, "#0a407e");
    disk(c, x, y, r - 17, "#101947");
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6,
      px = x + r * cos(a),
      py = y + r * sin(a);
    const size = r > 16 ? 3 : 1;
    box(px - size, py - size, 2 * size + 1, 2 * size + 1, "#131429");
    box(
      px - size + 1,
      py - size + 1,
      2 * size - 1,
      2 * size - 1,
      j % 3 ? magenta : ice,
    );
    glow(px, py, 6, magenta);
  }
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < r * 2; j++) {
      const a = (k * PI * 2) / 3 + j * 0.089 + t * 1.6;
      const radius = (r - 6) * (1 - j / (r * 2.2));
      box(
        x + cos(a) * radius,
        y + sin(a) * radius,
        2,
        2,
        j % 6 === 0 ? ice : "#41dcffa6",
      );
    }
  }
  for (let j = 0; j < r; j++) {
    const a = j * 2.4 - t * 0.35,
      drift = (t * 0.5 + j * 0.48) % 1;
    box(
      x + (r + drift * 15) * cos(a),
      y + (r + drift * 15) * sin(a),
      1,
      2,
      j % 2 ? magenta : ice,
    );
  }
}

function barricade(c: Context, x: number, y: number, w: number) {
  const { box, panel, stripe } = tools(c);
  panel(x, y - 10, w, 12, "#34485c");
  panel(x + 2, y - 13, w - 4, 4, "#62717a");
  stripe(x + 3, y - 7, w - 6, "#de9348");
  for (const dx of [0, w - 6]) {
    box(x + dx, y - 12, 5, 14, dark);
    box(x + dx + 1, y - 11, 3, 9, "#455069");
  }
}

export function encounter(canvas: HTMLCanvasElement, mission: string) {
  const display = enemyDisplay(mission);
  const solo = display.length === 1;
  const spotter = !display.length || display.includes("Spotter Drones");
  const c = canvas.getContext("2d")!;
  const background = document.createElement("canvas");
  background.width = 1440;
  background.height = 120;
  city(background.getContext("2d")!);
  const { box, panel, glow, lamp } = tools(c);

  function bolt(
    from: number,
    y: number,
    to: number,
    end: number,
    phase: number,
    color: string,
  ) {
    if (phase < 0 || phase > 0.65) return;
    if (phase < 0.12) {
      glow(from, y, 12, color);
      box(from - 3, y - 2, 7, 5, ice);
    }
    for (let i = 0; i < 15; i++) {
      const f = (phase - i * 0.003) / 0.42;
      if (f < 0 || f > 1) continue;
      box(from + (to - from) * f, y + (end - y) * f, 3, 2, i < 4 ? ice : color);
    }
    if (phase > 0.42) {
      const p = (phase - 0.42) * 4;
      glow(to, end, 11, color);
      for (let i = 0; i < 8; i++)
        box(
          to + cos(i * 4) * p * 14,
          end - sin(i) * p * 12 + 4 * p * p,
          2,
          2,
          color,
        );
    }
  }

  let started: number | undefined;
  return (t: number, walkers: Pose[], lift: number) => {
    if (t) started ??= t;
    const elapsed = t ? t - started! : 3;
    // Extend the skyline on wide displays without stretching the portal.
    c.setTransform(1, 0, 0, 1, (canvas.width - 480) / 2, 0);
    c.drawImage(background, -480, 0);
    portal(c, 235, 43, 12, t * 0.68);
    portal(c, 396, 54, 34, t);
    for (let k = 0; k < 48; k++) {
      const f = (t * 0.3 + k * 0.433) % 1;
      box(
        ((k * 97) % 480) + sin(f * 5 + k) * 6,
        84 - f * 38,
        2,
        1,
        k % 4 ? amber : "#ffd8b5",
      );
    }
    // Moving searchlight. Scouts keep low in its sweep.
    const flight = (1 - cos(t * 0.46)) / 2;
    // Without Spotters the searchlight stays fixed on the skyline.
    const droneX = spotter ? 235 - 136 * flight : 116,
      droneY = spotter ? 43 - 22 * sin(PI * flight) + sin(t * 2) * 3 : 25;
    const search = droneX + sin(t * 1.7) * 53;
    for (let j = 0; j < 72; j++) {
      const f = j / 72;
      box(
        droneX + (search - droneX) * f - 14 * f,
        droneY + f * 72,
        round(3 + 28 * f),
        1,
        "#ff4a822d",
      );
    }
    if (spotter) {
      panel(droneX - 9, droneY - 3, 18, 3, "#9e335b");
      panel(droneX - 4, droneY - 5, 8, 8, "#562855");
      lamp(droneX - 2, droneY + 1, 5, "#ff3882");
    } else {
      panel(112, 26, 8, 54);
      panel(109, 21, 14, 8);
      lamp(112, 26, 8, "#ff3882");
    }

    const street = walkers.filter((p) => p.y < 6).sort((a, b) => a.y - b.y);
    const covering = street.some((p) => p.duty === "cover" && p.x < 100);
    const volley = t % 3.7;
    const burst = [0, 0.22, 0.44];
    const hit = covering
      ? burst.reduce(
          (force, offset) =>
            Math.max(force, 1 - Math.abs(volley - offset - 0.48) * 10),
          0,
        )
      : 0;
    // Each arrival takes the front line on the next cycle. A single
    // boss has its own entrance and stays on the street without copies.
    const count = display.length || 1;
    const cycle = Math.floor(elapsed / 6) + count - 1;
    const arrival = elapsed % 6;

    const drop = Math.min(1, (elapsed + 0.8) / 2);
    const lead = solo ? 396 - drop * 60 : 336 - arrival * 8 + hit * 5;
    if (solo) {
      enemy(c, display[0], lead, 55 + drop ** 2 * 45, t, drop * 1.25);
    } else {
      c.save();
      c.globalAlpha = Math.min(1, (6 - arrival) * 1.6);
      enemy(c, display[cycle % count], lead, 100, t, 1);
      c.restore();
      enemy(
        c,
        display[(cycle + 1) % count],
        396 - arrival * 10,
        55 + Math.min(1, arrival / 2) ** 2 * 45,
        t,
        Math.min(1, arrival * 1.35),
      );
    }
    for (let i = 0; i < 12; i++)
      box(366 + sin(i * 17 + t) * 21, 98 + (i % 5), 9, 1, "#49cbff55");

    // The platform and riders cross the seam at the same height.
    if (lift < 6) {
      panel(224, lift + 120, 32, 6);
      lamp(229, lift + 121, 22, cyan);
    }
    let muzzle = 0;
    for (const { member, x, y, left, walking, duty } of street) {
      const atGun = duty === "cover" && x < 100;
      const sneak = duty === "scout" && walking;
      const feet = round(120 + y);
      const direction = left && !atGun ? -1 : 1;
      // Rifles and folded legs use the same colors and class kits as HQ.
      const cloaked = sneak && Math.abs(search - x) < 22;
      if (cloaked) c.globalAlpha = 0.42;
      operator(
        c,
        x,
        feet,
        member.suit,
        walking && !atGun ? sin(x * 0.43) : 0,
        direction < 0,
        member,
        sneak,
      );
      const barrel = feet - (sneak ? 8 : 13);
      const gun = x + direction * (sneak ? 12 : 19);
      box(direction < 0 ? gun : x, barrel - 1, sneak ? 12 : 19, 4, dark);
      box(
        direction < 0 ? gun : x + 4,
        barrel - 1,
        sneak ? 8 : 15,
        1,
        "#96a6b1",
      );
      box(x + direction * 6, barrel + 2, 2, 3, "#293749");
      if (cloaked) {
        c.globalAlpha = 1;
        box(x - 7, feet - 18 + (round(t * 21) % 16), 15, 1, cyan);
      }
      if (atGun) muzzle = gun;
      if (member.selected) {
        const h = feet - (sneak ? 27 : 33);
        box(x - 3, h, 7, 1, "#ffda75");
        box(x - 2, h + 1, 5, 1, amber);
        box(x - 1, h + 2, 3, 1, amber);
      }
    }
    // Alternate covering bursts with return fire into the roadblocks.
    if (muzzle) {
      for (const offset of burst)
        bolt(muzzle, 87, lead - 9, 76, volley - offset, amber);
    }
    bolt(lead - 11, 75, 185, 90, volley - 1.7, magenta);
    bolt(lead - 11, 75, 84, 90, volley - 2.35, magenta);
    for (const x of [73, 171, 275, 446]) barricade(c, x, 104, 31);
    for (const x of [0, 17, 322, 458]) {
      panel(x, 101, 20, 7, "#2b2c40");
      panel(x + 4, 97, 9, 4, "#49334a");
    }
  };
}
