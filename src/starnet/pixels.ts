import type { Walker } from "./patrol";
type Context = CanvasRenderingContext2D;
export const dark = "#070f1a",
  steel = "#40566c",
  edge = "#8094a2",
  cyan = "#65f5ff";
const round = Math.round;

// All measurements are in station pixels. The transparent room buttons above
// this scene share the original cutaway's asymmetric deck heights.
export function tools(c: Context) {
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

export function operator(
  c: Context,
  x: number,
  y: number,
  color: string,
  stride: number,
  flip: boolean,
  member?: Walker,
  crouch = false,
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
  if (crouch) {
    panel(-7, -6, 6, 4, color);
    panel(2, -6, 5, 4, color);
    c.translate(2, 5);
  }
  c.translate(0, -round(Math.abs(stride)));
  panel(-5, -14, 10, 8, color);
  box(-3, -13, 6, 5, "#243245");
  box(0, -12, 2, 2, cyan);
  panel(-7 + round(stride), -13, 4, 6);
  panel(4 - round(stride), -13, 3, 6, color);
  if (crouch) c.translate(3, 1);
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
