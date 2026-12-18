import { tools, dark } from "./pixels";
import type { Enemy } from "../enemies";

const { sin, cos, round } = Math;
type Context = CanvasRenderingContext2D;

// Original pixel silhouettes. Each sprite faces left with its feet at (0,0).
const kits = {
  "Vormacht Grunts": ["rifle", "#71868b", "#bfff74"],
  "Vormacht Heavy": ["cannon", "#596282", "#ffc769"],
  "Vormacht Fireteam": ["rockets", "#90745b", "#ff8258"],
  "Spotter Drones": ["sensor", "#c43c6c", "#ff69a6"],
  "Gun Drone": ["gunship", "#69559e", "#ff955c"],
  Ravagers: ["claws", "#ce5543", "#ffc45f"],
  Reaver: ["scythes", "#6751ab", "#afecff"],
  Stalkers: ["cloak", "#287987", "#50ffff"],
  Dominator: ["shield", "#a74657", "#ffae64"],
  Enslaver: ["tendrils", "#417999", "#6fffee"],
  Warleader: ["crest", "#b13d4e", "#ffdd77"],
  Warbringer: ["siege", "#9b5049", "#ff7743"],
  Headhunter: ["scope", "#456562", "#baff66"],
  "Mind Killer": ["halo", "#86469c", "#ff97ff"],
  Marauder: ["blades", "#bc6046", "#fff084"],
  "Gate Shaper": ["rift", "#4552ac", "#60eaff"],
  "Hunter Killer": ["tripod", "#af3154", "#ffef97"],
} as const satisfies Record<Enemy, readonly [string, string, string]>;

export function enemy(
  c: Context,
  type: Enemy | undefined,
  x: number,
  y: number,
  t: number,
  scale: number,
) {
  if (!type || type === "Hunter Killer") return sentry(c, x, y, t, scale);
  const [kit, armor, light] = kits[type];
  c.save();
  c.translate(round(x), round(y));
  c.scale(scale, scale);
  const { box, panel, lamp, glow } = tools(c);
  const step = sin(t * 6);
  box(-13, -1, 26, 3, "#05071988");
  if (kit === "sensor" || kit === "gunship") {
    c.translate(0, round(3 * sin(t * 3)));
    const armed = kit === "gunship";
    for (const d of [-1, 1]) {
      panel(d * 11 - 4, -23, 8, armed ? 12 : 6, armor);
      box(d * 11 - 2, -24, 5, 2, light);
      box(d * 11 - 1, armed ? -10 : -16, 3, round(4 + step * 2), light);
    }
    panel(-8, -27, 16, 14, armor);
    panel(-6, -24, 10, 8, dark);
    lamp(-5 + round(step * 2), -21, 5, light);
    if (armed) for (const h of [-14, -10]) panel(-19, h, 20, 2);
    else box(1, -34, 2, 7, light);
  } else if (kit === "halo" || kit === "rift" || kit === "tendrils") {
    c.translate(0, round(2 * sin(t * 3)));
    for (let k = -2; k <= 2; k++) {
      for (let i = 0; i < 13; i++) {
        const dx = k * (3 + i * 0.38) + sin(t * 4 + i * 0.45 + k) * 2;
        box(dx, -16 + i, 2, 2, i === 12 ? light : armor);
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = t * 1.4 + (i * 2 * Math.PI) / 9;
      const dx = cos(a) * 15;
      if (kit === "halo") box(dx, -28 + sin(a) * 6, 4, 2, light);
      if (kit === "rift") panel(dx, -20 + sin(a) * 15, 3, 3, light);
      if (kit === "tendrils") box(-13 - i, -19 + sin(a) * 4, 3, 2, light);
    }
    panel(-7, -26, 14, 14, armor);
    panel(-5, -30, 9, 10, armor);
    lamp(-7, -25, 6, light);
    glow(-3, -20, 14, light);
  } else {
    const brute = kit === "cannon" || kit === "siege" || kit === "shield";
    const beast = kit === "claws" || kit === "scythes" || kit === "cloak";
    if (kit === "cloak") c.globalAlpha *= 0.65 + 0.25 * sin(t * 4);
    for (const d of [-1, 1]) {
      const foot = d * (5 + step * 3);
      panel(d * 4 - 3, -11, 6, 6, armor);
      panel(foot - 4, -6, brute ? 8 : 5, 6, armor);
      box(foot - 6, -2, 8, 3, dark);
    }
    c.translate(0, round(Math.abs(step) * 2) + (beast ? 4 : 0));
    const w = brute ? 11 : 7;
    panel(-w, -20, w * 2, 12, armor);
    panel(-9, -27, 12, 10, armor);
    box(-10, -24, 10, 5, dark);
    lamp(-10, -23, 7, light);
    panel(w - 5, -21, 8, 9, armor);
    if (kit === "rockets" || kit === "siege") {
      for (let i = 0; i < (brute ? 3 : 2); i++)
        panel(2 + i * 5, -30, 4, 12, armor);
      box(2, -29, brute ? 14 : 9, 2, light);
    }
    if (kit === "crest")
      for (let i = 0; i < 5; i++) box(-7 + i * 3, -30 - i, 3, 5 + i, light);
    if (kit === "scope") lamp(-13, -24, 6, light);
    if (beast || kit === "blades") {
      for (const d of [-1, 1]) {
        for (let i = 0; i < 11; i++) {
          const dx = d * (7 + i) + step * 2;
          box(dx, -16 - i * 0.75, 3, 4, armor);
          box(dx, -17 - i * 0.75, 2, 2, light);
          if (kit === "scythes") box(d * 17 + step * 2, -24 + i, 2, 2, light);
          if (kit === "claws") box(dx, -12 - i * 0.4, 2, 2, light);
        }
      }
      if (kit === "blades") box(2, -34, 3, 15, light);
    } else {
      const barrel = kit === "scope" ? 27 : brute ? 21 : 17;
      panel(-barrel, -17, barrel + 3, brute ? 7 : 4);
      box(-barrel, -17, barrel - 5, 1, light);
      if (kit === "shield") {
        panel(-15, -22, 8, 19, armor);
        box(-16, -21, 2, 17, light);
      }
    }
  }
  c.restore();
}

// A three-legged sentry drops from the gate, unfolds and advances.
function sentry(c: Context, x: number, y: number, t: number, scale: number) {
  c.save();
  c.translate(round(x), round(y));
  c.scale(scale, scale);
  const { box, glow } = tools(c);
  box(-14, -1, 30, 3, "#0507198a");
  for (let k = -1; k <= 1; k++) {
    const bend = k * 13 + sin(t * 6 + k * 3) * 3;
    for (let j = 0; j < 12; j++) {
      box(bend * 0.6 + (j * bend) / 25, -13 - j * 0.36, 4, 4, "#261932");
      box(bend + j * k * 0.27, -15 + j * 1.2, 3, 4, "#8d3558");
      box(bend + j * k * 0.27, -16 + j * 1.2, 1, 2, "#ff8666");
    }
    box(bend - 1, -17, 5, 4, "#df486a");
  }
  box(-8, -22, 17, 14, "#280f2a");
  box(-6, -26, 11, 16, "#af3154");
  for (let i = 0; i < 5; i++) {
    box(i * 2, -25 - i, 4, 10, "#681b43");
    box(i * 2, -26 - i, 4, 2, "#ff7c64");
  }
  box(-11, -22, 12, 8, "#cb4051");
  box(-12, -20, 10, 4, dark);
  box(-12, -19, 7, 2, "#ffef97");
  glow(-10, -18, 9, "#ff472f");
  box(-10, -14, 2, 6, "#f8a483");
  box(-6, -14, 2, 4, "#f8a483");
  c.restore();
}
