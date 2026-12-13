<script lang="ts">
  import {
    switchMission,
    describeTeam,
    operatives,
    operativePack,
    type Campaign,
  } from "./base";
  import { story, special } from "./missions";
  import { Check, Plus, History, Users, MapPin } from "@lucide/svelte";
  import { untrack } from "svelte";
  let {
    campaign,
    commit,
    room,
  }: {
    campaign: Campaign;
    commit: (text: string, action: (c: Campaign) => void) => void;
    room: string;
  } = $props();
  let team = $state(untrack(() => $state.snapshot(campaign.team)));
  let available = $derived(
    campaign.packs.includes("Operative Pack")
      ? [...operatives, ...operativePack]
      : operatives,
  );
  let extras = $state(
    untrack(() =>
      team.filter((t) => !available.some((o) => o.name === t.name)),
    ),
  );
  let custom = $state(""),
    role = $state(""),
    notes = $state("");
  let mission = $state(untrack(() => campaign.next));
  let catalog = $derived(
    [...story, ...special].includes(mission) ? mission : "",
  );
  const isOp = (name: string) => /^Special Op /i.test(name);
  function conflict(person: Campaign["team"][number]) {
    return (
      team.length >= 4 ||
      team.some(
        (t) =>
          t.name.toLowerCase() === person.name.toLowerCase() ||
          (person.role && t.role === person.role),
      )
    );
  }
  function pick(person: Campaign["team"][number]) {
    if (team.some((t) => t.name === person.name))
      team = team.filter((t) => t.name !== person.name);
    else if (!conflict(person)) team = [...team, { ...person }];
  }
  // The first click selects or removes immediately. Resolve a double click
  // against the original selection, keeping its position in the lineup.
  let prior: Campaign["team"] = [];
  function choose(person: Campaign["team"][number], clicks: number) {
    if (clicks !== 2) {
      prior = $state.snapshot(team);
      pick(person);
      return;
    }
    team = prior;
    const member = team.find((t) => t.name === person.name);
    if (member) member.squad = !member.squad;
    else if (!conflict(person)) team = [...team, { ...person, squad: true }];
  }
  function select() {
    const chosen = mission.trim();
    if (!chosen) return;
    commit("Next mission: " + chosen, (s) => {
      if (!isOp(chosen)) s.pendingStory = "";
      else if (s.next && !isOp(s.next)) s.pendingStory = s.next;
      switchMission(s, chosen);
    });
  }
  function record(outcome: "Success" | "Failure") {
    if (!campaign.next || mission !== campaign.next) return;
    commit(outcome + " · " + campaign.next, (s) => {
      s.history.unshift({
        mission: s.next,
        outcome,
        at: Date.now(),
        notes: notes.trim(),
        team: $state.snapshot(s.team),
      });
      if (outcome === "Success") {
        switchMission(s, isOp(s.next) ? s.pendingStory : "");
        s.pendingStory = "";
      }
    });
  }
</script>

{#if room === "Campaign room"}
  <h3><Users size={18} /> {campaign.name}</h3>
  <strong>{campaign.next || "Next mission"}</strong>
  <p>
    Select up to four Operatives, one per class. {team.length} of 4 selected. Double-click
    a portrait or use the role buttons below to switch between Player Character and
    Squad Member.
  </p>
  <div class="roster">
    {#each [...available, ...extras] as person (person.name)}
      {@const selected = team.find((t) => t.name === person.name)}
      <button
        class="person"
        aria-pressed={!!selected}
        disabled={!selected && conflict(person)}
        onclick={(event) => choose(person, event.detail)}
      >
        <span
          class="portrait"
          class:squad={selected?.squad}
          data-art={person.art}
        >
          {person.art ? "" : person.name[0]}
        </span>
        <span>{person.name}<em>{person.role || "Custom"}</em></span>
        {#if selected}<Check size={15} />{/if}
      </button>
    {/each}
  </div>
  <div class="assignments">
    {#each team as member}
      <button
        class:assigned={member.squad}
        onclick={() => (member.squad = !member.squad)}
      >
        {member.name} · {member.squad ? "Squad Member" : "Player Character"}
      </button>
    {/each}
  </div>
  {#if !campaign.packs.includes("Operative Pack")}<p>
      Enable the Operative Pack in Configure base for six more Operatives.
    </p>{/if}
  <details>
    <summary>Add an expansion Operative</summary>
    <label>Operative name<input maxlength="64" bind:value={custom} /></label>
    <label>
      Class<select bind:value={role}>
        <option value="">Other</option>{#each operatives as o}<option>
            {o.role}
          </option>{/each}
      </select>
    </label>
    <button
      disabled={!custom.trim() ||
        conflict({ name: custom.trim(), role, art: "" }) ||
        [...available, ...extras].some(
          (p) => p.name.toLowerCase() === custom.trim().toLowerCase(),
        )}
      onclick={() => {
        const recruit = { name: custom.trim(), role, art: "" };
        extras.push(recruit);
        pick(recruit);
        custom = "";
        role = "";
      }}
    >
      <Plus size={16} />Add to team
    </button>
  </details>
  <button
    class="primary"
    onclick={() =>
      commit(
        "Team updated · " + (describeTeam(team) || "No Operatives"),
        (s) => (s.team = $state.snapshot(team)),
      )}
  >
    Save team
  </button>
{:else if room === "Ops room"}
  <h3><MapPin size={18} />Next mission</h3>
  <label>
    Campaign mission or Special Op
    <select value={catalog} onchange={(e) => (mission = e.currentTarget.value)}>
      <option value="">Custom or expansion mission</option>
      <optgroup label="Campaign">
        {#each story as title}<option value={title}>{title}</option>{/each}
      </optgroup>
      <optgroup label="Special Ops">
        {#each special as title}<option value={title}>{title}</option>{/each}
      </optgroup>
    </select>
  </label>
  {#if !catalog}<label>
      Mission name<input maxlength="120" bind:value={mission} />
    </label>{/if}
  {#if campaign.pendingStory}<p>Story on hold · {campaign.pendingStory}</p>{/if}
  {#if mission !== campaign.next || !campaign.next}
    <button class="primary" disabled={!mission.trim()} onclick={select}>
      Select mission
    </button>
  {:else}
    <p>
      {describeTeam(campaign.team) || "No Operatives selected"}
    </p>
    <label>
      Debrief notes<textarea rows="2" maxlength="3000" bind:value={notes}
      ></textarea>
    </label>
    <div class="actions">
      <button class="primary" onclick={() => record("Success")}>
        Record success
      </button>
      <button onclick={() => record("Failure")}>Record failure</button>
    </div>
  {/if}
{:else}
  <p>
    <History size={16} />
    {campaign.history.length} recorded {campaign.history.length === 1
      ? "attempt"
      : "attempts"}
  </p>
  {#each campaign.history as attempt}
    <div class="entry">
      <b>{attempt.mission}</b>
      <time>{attempt.outcome} · {new Date(attempt.at).toLocaleString()}</time>
      <p>{describeTeam(attempt.team)}</p>
      {#if attempt.notes}<div style="white-space:pre-wrap">
          {attempt.notes}
        </div>{/if}
    </div>
  {:else}<p>Recorded attempts will appear here.</p>{/each}
{/if}

<style>
  h3 {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .assignments {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;
  }
  .assignments button {
    font-size: 12px;
    padding: 6px 9px;
  }
  .assigned {
    color: #ffd284;
    border-color: #eab55c;
  }
  .person {
    touch-action: manipulation;
  }
  .roster {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .person {
    padding: 6px;
    justify-content: flex-start;
    text-align: left;
    gap: 8px;
    font-size: 13px;
  }
  .person[aria-pressed="true"] {
    background: #123743;
    border-color: var(--cyan);
  }
  .person .portrait {
    width: 54px;
    flex: none;
  }
  details {
    margin: 18px 0;
  }
  summary {
    cursor: pointer;
    color: var(--cyan);
  }
  select {
    width: 100%;
    margin-top: 7px;
    color: inherit;
    background: #09141e;
    border: 1px solid #39546a;
    font: inherit;
    padding: 10px;
    border-radius: 5px;
  }

  @media (max-width: 470px) {
    .roster {
      grid-template-columns: 1fr;
    }
    .person .portrait {
      width: 42px;
    }
  }
</style>
