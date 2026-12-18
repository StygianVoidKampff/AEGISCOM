import { operativePack, operatives, type Campaign } from "../base";

const suits: Record<string, string> = {
  kyle: "#77bbef",
  oscar: "#79efb0",
  olivia: "#c78aff",
  billy: "#d99866",
  marissa: "#ef7b73",
  hicks: "#adbad3",
  cain: "#e05676",
  luna: "#9892ff",
  ruru: "#52dacb",
  mama: "#f2a373",
  victoria: "#e8ecfa",
  vector: "#90c855",
};

export function stationCrew(campaign: Pick<Campaign, "team" | "packs">) {
  const available = campaign.packs.includes("Operative Pack")
    ? [...operatives, ...operativePack]
    : operatives;
  // Include custom recruits and anyone still assigned after a pack is disabled.
  const roster: Campaign["team"] = [
    ...campaign.team,
    ...available.filter(
      (o) => !campaign.team.some((member) => member.name === o.name),
    ),
  ];
  return roster.map((person, i) => ({
    ...person,
    selected: i < campaign.team.length,
    suit: Object.hasOwn(suits, person.art) ? suits[person.art] : "#7dcde3",
    tag:
      person.art === "hicks"
        ? "HICKS"
        : person.art === "ruru"
          ? "RU RU"
          : person.name.split(" ")[0].toUpperCase().slice(0, 8),
  }));
}

export type Walker = ReturnType<typeof stationCrew>[number];
export type Pose = {
  member: Walker;
  x: number;
  y: number;
  left: boolean;
  walking: boolean;
  duty?: "scout" | "cover";
};
export const floors = [103, 226, 327, 430];

// Each patrol post has its own stretch of floor. At each stop two people
// trade places between the lift and one post. Every post gets a turn.
export function patrol(crew: Walker[], levels: number[]) {
  const open = [0, 2, 4, 6, 1, 3, 5, 7].filter((i) => levels[i]);
  // The street is 20 pixels above the underground canvas. Space the
  // surface stops between underground stops so the lift visits both.
  const street = [
    { x: 142, range: 46, duty: "scout" },
    { x: 56, range: 0, duty: "cover" },
    { x: 273, range: 22, duty: "scout" },
  ] as const;
  const underground = crew.length - 1 - street.length;
  const posts: {
    x: number;
    y: number;
    range: number;
    room: number;
    duty?: Pose["duty"];
  }[] = Array.from({ length: underground }, (_, i) => {
    const room = open[i % open.length];
    const count = Math.ceil((underground - (i % open.length)) / open.length);
    const spacing = 172 / count;
    return {
      x:
        (room % 2 ? 368 : 112) +
        spacing * (Math.floor(i / open.length) - (count - 1) / 2),
      y: floors[room >> 1] + 2,
      range: Math.min(66, spacing * 0.37),
      room,
    };
  });
  street.forEach((post, i) =>
    posts.splice(i * 2, 0, { ...post, y: -20, room: -1 }),
  );
  const occupancy = levels.map(
    (_, i) => posts.filter((p) => p.room === i).length,
  );
  function at(t: number) {
    const stop = Math.floor(t / 9);
    const phase = t % 9;
    const index = stop % posts.length;
    const dest = posts[index];
    const next = posts[(index + 1) % posts.length];
    const ride = (1 - Math.cos(Math.PI * Math.max(0, (phase - 6) / 3))) / 2;
    const lift = dest.y + (next.y - dest.y) * ride;
    const walkers: Pose[] = [];
    for (const [i, post] of posts.entries()) {
      // The previous visitor now occupies this post. This closed form keeps
      // animation independent of frame rate and avoids a queue of timers.
      const previous =
        stop - 1 - ((stop - 1 - i + posts.length) % posts.length);
      const member = crew[previous < 0 ? i + 1 : previous % crew.length];
      const rate = post.duty ? 0.48 : 0.68 + 0.05 * (i % 4);
      const angle = t * rate + i * 2.4;
      // Scouts hold behind cover between short, low advances.
      const offset = (a: number) =>
        post.range *
        Math.max(
          -1,
          Math.min(1, Math.sin(a) * (post.duty === "scout" ? 1.45 : 1)),
        );
      const x = post.x + offset(angle);
      const left = Math.cos(angle) < 0;
      if (i !== index) {
        walkers.push({
          member,
          x,
          y: post.y,
          left,
          walking: true,
          duty: post.duty,
        });
        continue;
      }
      const outgoing = crew[stop % crew.length];
      // Fix both endpoints for the exchange so nobody walks backwards
      // when the patrol turns around mid-crossing.
      const start = post.x + offset(angle - phase * rate);
      const end = post.x + offset(angle + (6 - phase) * rate);
      const progress = Math.min(1, phase / 6);
      const passing = Math.sin(progress * Math.PI);
      walkers.push({
        member: outgoing,
        duty: post.duty,
        x: phase < 6 ? 240 + (end - 240) * progress : x,
        y: post.y - 6 * passing,
        left: phase < 6 ? end < 240 : left,
        walking: true,
      });
      walkers.push({
        member,
        duty: phase < 6 ? post.duty : undefined,
        x: start + (240 - start) * progress,
        y: lift + 3 * passing,
        left: start > 240,
        walking: phase < 6,
      });
    }
    return { walkers, lift: lift - 2 };
  }
  return { at, occupancy };
}
