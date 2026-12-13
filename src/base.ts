import { z } from "zod";
export const names = [
  "Tactical Command",
  "Med-Bay",
  "Armory",
  "Training Room",
  "Psi-Lab",
  "Weapons Lab",
];
export const roman = ["0", "I", "II", "III", "IV"];
export function effect(i: number, l: number) {
  if (!l) return "No active benefits";
  return [
    "Level " + roman[l] + " Strategy cards",
    [
      "",
      "5+ · 1 wound or 1 Armor",
      "4+ · 1 wound or 1 Armor",
      "3+ · 1 wound or 1 Armor",
      "3+ · 2 wounds or 2 Armor",
    ][l],
    4 * l + " gear retained · " + l + " per member",
    [
      "",
      "Exit Strategy",
      "Close Air Support",
      "Breach Tactics",
      "Elite Special Forces",
    ][l],
    3 * l + " Psi-Lab Valor tokens",
    3 * l + " Weapons Lab Valor tokens",
  ][i];
}
const level = z.int().min(0).max(4);
export const operatives = [
  { name: "Kyle Moss", role: "Assassin", art: "kyle" },
  { name: "Oscar Vazquez", role: "Combat Medic", art: "oscar" },
  { name: "Olivia Moss", role: "Science Officer", art: "olivia" },
  { name: "Billy “No Mates”", role: "Sniper", art: "billy" },
  { name: "Marissa Vazquez", role: "Soldier", art: "marissa" },
  { name: "Lt. Hicks", role: "Team Leader", art: "hicks" },
];
export const operativePack = [
  { name: "Cain", role: "Soldier", art: "cain" },
  { name: "Luna", role: "Assassin", art: "luna" },
  { name: "Ru Ru", role: "Sniper", art: "ruru" },
  { name: "Mama Bear", role: "Team Leader", art: "mama" },
  { name: "Victoria", role: "Combat Medic", art: "victoria" },
  { name: "Vector", role: "Science Officer", art: "vector" },
];
const team = z
  .array(
    z.object({
      name: z.string().trim().min(1).max(64),
      role: z.string().max(64),
      art: z.string().max(40),
      squad: z.boolean().optional(),
    }),
  )
  .max(4);
const attempts = z.array(
  z.object({
    mission: z.string().min(1).max(120),
    outcome: z.enum(["Success", "Failure"]),
    at: z.int().min(0).max(8640000000000000),
    notes: z.string().max(3000),
    team,
  }),
);
const room = z.object({
  built: level,
  open: z.boolean(),
  damage: z.array(z.boolean()).length(4),
});
export const schema = z
  .object({
    version: z.literal(1),
    id: z.uuid(),
    name: z.string().trim().min(1).max(64),
    packs: z.array(z.string().trim().min(1).max(64)),
    hq: level.min(1),
    rooms: z.array(room).length(6),
    next: z.string().max(120),
    team: team.default([]),
    missionTeams: z
      .array(z.object({ mission: z.string().min(1).max(120), team }))
      .default([]),
    history: attempts.default([]),
    pendingStory: z.string().max(120).default(""),
    notes: z.string().max(10000),
    archived: z.boolean(),
    log: z.array(
      z.object({ at: z.int().min(0).max(8640000000000000), text: z.string() }),
    ),
    revision: z.uuid(),
  })
  .refine((c) =>
    c.rooms.every(
      (r, i) => r.built <= c.hq && (i >= 4 || r.open) && (r.open || !r.built),
    ),
  );
export type Campaign = z.infer<typeof schema>;
export function switchMission(c: Campaign, next: string) {
  // The active mission owns c.team. Park its lineup when leaving it.
  if (next === c.next) return;
  const saved = c.missionTeams.find((entry) => entry.mission === next);
  c.missionTeams = c.missionTeams.filter(
    (entry) => entry.mission !== next && entry.mission !== c.next,
  );
  if (c.next) c.missionTeams.push({ mission: c.next, team: c.team });
  c.team = (saved?.team ?? c.team).map((person) => ({ ...person }));
  c.next = next;
}
export function describeTeam(team: Campaign["team"]) {
  return team
    .map((t) => t.name + (t.squad ? " (Squad Member)" : " (Player Character)"))
    .join(" · ");
}
export function fresh(name = "Campaign 01"): Campaign {
  return {
    version: 1,
    id: crypto.randomUUID(),
    revision: crypto.randomUUID(),
    name,
    packs: [],
    hq: 1,
    rooms: names.map((_, i) => ({
      built: i === 0 ? 1 : 0,
      open: i < 4,
      damage: [false, false, false, false],
    })),
    next: "Mission 1 · Counter-Strike",
    team: [],
    missionTeams: [],
    history: [],
    pendingStory: "",
    notes: "",
    archived: false,
    log: [{ at: Date.now(), text: "Campaign started" }],
  };
}
export const cap = (c: Campaign) => (c.packs.includes("World Killer") ? 4 : 3);
export function active(c: Campaign, i: number) {
  const r = c.rooms[i];
  let n = 0;
  while (n < Math.min(r.built, cap(c)) && !r.damage[n]) n++;
  return n;
}
export const damageTarget = (c: Campaign, i: number) =>
  c.rooms[i].damage.slice(0, cap(c)).lastIndexOf(false);
export function warning(c: Campaign, i: number) {
  const r = c.rooms[i],
    n = r.built + 1;
  if (!r.open) return "Unlock this lab with a mission reward first.";
  if (n > cap(c))
    return cap(c) === 3 ? "Level IV requires World Killer." : "Fully upgraded.";
  if (r.damage.slice(0, n).includes(true))
    return "Repair the damaged prerequisite first.";
  if (n > c.hq) return "Requires HQ level " + roman[n] + ".";
  return "";
}
export const prefix = "aegiscom:campaign:";
export function readAll() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(prefix))
    .flatMap((k) => {
      try {
        const c = schema.parse(JSON.parse(localStorage.getItem(k)!));
        return k === prefix + c.id ? [c] : [];
      } catch {
        return [];
      }
    });
}
