// Campaign Book v1.5, pp. 19-81. Display types only, independent of
// empowerment, Spawn deck draws and scenario-specific placement rules.
// prettier-ignore
const displays = {
  "Mission 1 · Counter-Strike": ["Vormacht Grunts", "Vormacht Heavy", "Spotter Drones", "Dominator", "Warleader", "Mind Killer", "Gate Shaper"],
  "Mission 2a · Extraction": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Enslaver", "Headhunter", "Mind Killer", "Gate Shaper"],
  "Mission 2b · Cut Supply Lines": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Dominator"],
  "Mission 3a · Data Mining": ["Vormacht Grunts", "Reaver", "Spotter Drones", "Dominator", "Warleader", "Marauder", "Gate Shaper"],
  "Mission 3b · If You Build it, They Will Die": ["Ravagers", "Vormacht Heavy", "Spotter Drones", "Enslaver", "Warleader", "Marauder", "Gate Shaper"],
  "Mission 4a · Infiltrate and Detonate": ["Vormacht Grunts", "Reaver", "Vormacht Fireteam", "Enslaver", "Headhunter", "Marauder", "Gate Shaper"],
  "Mission 4b · Ultimate Power": ["Ravagers", "Reaver", "Spotter Drones", "Enslaver", "Headhunter", "Mind Killer", "Gate Shaper"],
  "Mission 5 · In the Shadow of Death": ["Vormacht Grunts", "Vormacht Heavy", "Spotter Drones", "Enslaver", "Headhunter", "Mind Killer", "Gate Shaper"],
  "Mission 6a · Killing Them Softly": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Dominator", "Warleader", "Marauder", "Gate Shaper"],
  "Mission 6b · Behind Enemy Lines": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Gun Drone", "Headhunter", "Mind Killer", "Gate Shaper"],
  "Mission 7a · Served Cold": ["Ravagers", "Reaver", "Vormacht Fireteam", "Enslaver", "Warbringer", "Marauder", "Gate Shaper"],
  "Mission 7b · Break the Siege": ["Vormacht Grunts", "Vormacht Heavy", "Spotter Drones", "Gun Drone", "Warbringer", "Mind Killer", "Hunter Killer"],
  "Mission 8a · Tip of the Spear": ["Vormacht Grunts", "Vormacht Heavy", "Spotter Drones", "Dominator", "Warleader", "Mind Killer", "Hunter Killer"],
  "Mission 8b · Act of Valor": ["Ravagers", "Reaver", "Stalkers", "Enslaver", "Headhunter", "Marauder", "Hunter Killer"],
  "Mission 9 · In Too Deep": ["Vormacht Grunts", "Vormacht Heavy", "Spotter Drones", "Enslaver", "Headhunter", "Marauder", "Gate Shaper"],
  "Mission 10a · Tracking the Beast": ["Ravagers", "Reaver", "Vormacht Fireteam", "Gun Drone", "Warbringer", "Mind Killer", "Gate Shaper"],
  "Mission 10b · The Kill Box": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Dominator", "Warleader", "Marauder", "Gate Shaper"],
  "Mission 11a · Finding a Weakness": ["Ravagers", "Vormacht Heavy", "Stalkers", "Enslaver", "Headhunter", "Marauder", "Hunter Killer"],
  "Mission 11b · Head of the Snake": ["Vormacht Grunts", "Reaver", "Stalkers", "Gun Drone", "Warleader", "Marauder", "Hunter Killer"],
  "Mission 12a · The Gate": ["Ravagers", "Reaver", "Stalkers", "Enslaver", "Warbringer", "Mind Killer", "Hunter Killer"],
  "Mission 12b · Into the Lion’s Den": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Gun Drone", "Warleader", "Marauder", "Gate Shaper"],
  "Special Op 1 · Armed Escort": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Dominator", "Headhunter", "Marauder", "Gate Shaper"],
  "Special Op 2 · Arms Stockpile": ["Ravagers", "Vormacht Heavy", "Stalkers", "Gun Drone"],
  "Special Op 3 · Xethan Weapons Factory": ["Vormacht Grunts", "Reaver", "Vormacht Fireteam", "Dominator", "Warleader", "Mind Killer", "Gate Shaper"],
  "Special Op 4 · Defense System": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Dominator", "Warleader", "Marauder", "Gate Shaper"],
  "Special Op 5 · The Archives": ["Ravagers", "Reaver", "Spotter Drones", "Enslaver", "Headhunter", "Mind Killer", "Gate Shaper"],
  "Special Op 6 · R&D Facility": ["Vormacht Grunts", "Vormacht Heavy", "Spotter Drones", "Gun Drone", "Headhunter", "Mind Killer", "Gate Shaper"],
  "Special Op 7 · Arms Deal": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Gun Drone"],
  "Special Op 8 · The Infection": ["Ravagers", "Reaver", "Spotter Drones", "Enslaver", "Warleader", "Mind Killer", "Gate Shaper"],
  "Special Op 9 · Supply Depot": ["Ravagers", "Reaver", "Vormacht Fireteam", "Dominator"],
  "Special Op 10 · Xethan Bio-Lab": ["Ravagers", "Reaver", "Vormacht Fireteam", "Enslaver", "Warleader", "Mind Killer", "Gate Shaper"],
  "Special Op 11 · Last Stand": ["Ravagers", "Vormacht Heavy", "Vormacht Fireteam", "Enslaver"],
  "Special Op 12 · Captured VIP’s": ["Vormacht Grunts", "Reaver", "Spotter Drones", "Enslaver", "Warleader", "Mind Killer", "Gate Shaper"],
  "Special Op 13 · Black Site": ["Vormacht Grunts", "Reaver", "Spotter Drones", "Enslaver", "Warleader", "Mind Killer", "Gate Shaper"],
  "Special Op 14 · Xethan Blueprints": ["Ravagers", "Reaver", "Spotter Drones", "Enslaver", "Warleader", "Marauder", "Hunter Killer"],
  "Special Op 15 · Prison Break": ["Vormacht Grunts", "Reaver", "Spotter Drones", "Gun Drone", "Warbringer", "Mind Killer", "Gate Shaper"],
  "Special Op 16 · Caveat Emptor": ["Ravagers", "Vormacht Heavy", "Vormacht Fireteam", "Gun Drone", "Warbringer", "Mind Killer", "Hunter Killer"],
  "Special Op 17 · Kaazag’s Hoard": ["Ravagers", "Reaver", "Vormacht Fireteam", "Gun Drone", "Headhunter", "Marauder", "Hunter Killer"],
  "Special Op 18 · Extreme Prejudice": ["Ravagers", "Reaver", "Vormacht Fireteam", "Dominator", "Headhunter", "Mind Killer", "Hunter Killer"],
  "Special Op 19 · Disposable Heroes": ["Ravagers", "Vormacht Heavy", "Stalkers", "Dominator", "Headhunter"],
  "Special Op 20 · Fist of Kaazag": ["Vormacht Grunts", "Vormacht Heavy", "Vormacht Fireteam", "Enslaver", "Warleader"],
  "Special Op 21 · Playing on the Mind": ["Ravagers", "Reaver", "Vormacht Fireteam", "Dominator", "Mind Killer"],
  "Special Op 22 · The Gate Keeper": ["Ravagers", "Reaver", "Stalkers", "Enslaver", "Gate Shaper"],
  "Special Op 23 · World in a World": ["Ravagers", "Reaver", "Vormacht Fireteam", "Enslaver", "Marauder"],
  "Special Op 24 · The Depths of Horror": ["Hunter Killer"],
  "Special Op 25 · Death Walking": ["Ravagers", "Vormacht Heavy", "Vormacht Fireteam", "Dominator", "Warbringer"],
} as const;

export type Enemy = (typeof displays)[keyof typeof displays][number];

export function enemyDisplay(mission: string): readonly Enemy[] {
  return Object.hasOwn(displays, mission)
    ? displays[mission as keyof typeof displays]
    : [];
}
