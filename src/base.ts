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
export function divisionDetails(i: number) {
  return [
    "Choose a Strategy card matching the active level at mission setup.",
    "Roll a d6 for each wounded participant. On success, remove wounds. On failure or with no wounds, gain Armor instead.",
    "Each member may carry one retained card per level. Unassigned cards stay at HQ. Starting and Strategy gear are exempt.",
    "Each tier grants its card and lets each Operative add their Training Room Tactics card.",
    "Add three matching Valor tokens for each active level.",
    "Add three matching Valor tokens for each active level.",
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
    playedOn: z.iso.date().optional(),
    at: z.int().min(0).max(8640000000000000),
    notes: z.string().max(3000),
    discoveries: z.array(z.string().trim().min(1).max(120)).default([]),
    team,
  }),
);
const roomState = z.object({
  built: level,
  open: z.boolean(),
  damage: z.array(z.boolean()).length(4),
});
const room = roomState.extend({
  previous: z.array(roomState).max(20).optional(),
});
const fields = z.object({
  name: z.string().trim().min(1).max(64),
  packs: z.array(z.string().trim().min(1).max(64)),
  hq: level.min(1),
  next: z.string().max(120),
  team,
  missionTeams: z.array(
    z.object({ mission: z.string().min(1).max(120), team }),
  ),
  pendingStory: z.string().max(120),
  notes: z.string().max(10000),
  archived: z.boolean(),
});
// Only changed values belong in each inverse. Never include earlier log entries.
const inverse = fields
  .partial()
  .extend({
    rooms: z
      .array(z.object({ index: z.int().min(0).max(5), before: room }))
      .max(6)
      .optional(),
    removeAttempt: z.literal(true).optional(),
  })
  .strict();
export const schema = z
  .object({
    ...fields.shape,
    version: z.literal(1),
    id: z.uuid(),
    rooms: z.array(room).length(6),
    team: team.default([]),
    missionTeams: fields.shape.missionTeams.default([]),
    history: attempts.default([]),
    pendingStory: fields.shape.pendingStory.default(""),
    log: z.array(
      z.object({
        at: z.int().min(0).max(8640000000000000),
        text: z.string(),
        undo: inverse.optional(),
      }),
    ),
    revision: z.uuid(),
  })
  .refine((c) =>
    c.rooms.every(
      (r, i) => r.built <= c.hq && (i >= 4 || r.open) && (r.open || !r.built),
    ),
  );
export type Campaign = z.infer<typeof schema>;
export function recordChange(before: Campaign, after: Campaign, text: string) {
  const undo: z.infer<typeof inverse> = {};
  for (const key of fields.keyof().options) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      Object.assign(undo, { [key]: before[key] });
    }
  }
  before.rooms.forEach((room, index) => {
    if (JSON.stringify(room) !== JSON.stringify(after.rooms[index])) {
      (undo.rooms ??= []).push({ index, before: room });
    }
  });
  // The only forward change to mission history is prepending a debrief.
  if (after.history.length > before.history.length) undo.removeAttempt = true;
  after.log.unshift({ at: Date.now(), text, undo });
  after.revision = crypto.randomUUID();
}
export function undoLatest(campaign: Campaign) {
  const undo = campaign.log[0]?.undo;
  if (!undo) return;
  const { rooms, removeAttempt, ...previous } = undo;
  const restored = {
    ...campaign,
    ...previous,
    rooms: [...campaign.rooms],
    log: campaign.log.slice(1),
    revision: crypto.randomUUID(),
  };
  for (const entry of rooms ?? []) restored.rooms[entry.index] = entry.before;
  if (removeAttempt) restored.history = campaign.history.slice(1);
  return schema.parse(restored);
}
export function missionTeam(c: Campaign, mission: string) {
  if (!mission || mission === c.next) return c.team;
  return c.missionTeams.find((entry) => entry.mission === mission)?.team ?? c.team;
}
export function switchMission(c: Campaign, next: string) {
  // The active mission owns c.team. Park its lineup when leaving it.
  if (next === c.next) return;
  const lineup = missionTeam(c, next);
  c.missionTeams = c.missionTeams.filter(
    (entry) => entry.mission !== next && entry.mission !== c.next,
  );
  if (c.next) c.missionTeams.push({ mission: c.next, team: c.team });
  c.team = lineup.map((person) => ({ ...person }));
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
