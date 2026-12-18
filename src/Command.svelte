<script lang="ts">
  import {
    switchMission,
    missionTeam,
    describeTeam,
    operatives,
    operativePack,
    type Campaign,
  } from "./base";
  import MissionMap from "./MissionMap.svelte";
  import { enemyDisplay } from "./enemies";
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
  let lineup = $derived(missionTeam(campaign, mission.trim()));
  function localDay(date: Date) {
    return [
      String(date.getFullYear()).padStart(4, "0"),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }
  let playedOn = $state(localDay(new Date()));
  let validDay = $derived(/^\d{4}-\d{2}-\d{2}$/.test(playedOn));
  let choosing = $state(untrack(() => !campaign.next));
  const isOp = (name: string) => /^Special\s+Op\b/i.test(name);
  const normalize = (name: string) =>
    name.trim().toLowerCase().replace(/\s+/g, " ");
  // The journal is the source of truth, so undoing a debrief also undoes its draws.
  // An active or previously attempted Op in an older save was already known.
  let known = $derived.by(() => {
    const found = new Set<string>();
    for (const attempt of campaign.history) {
      for (const title of attempt.discoveries) found.add(title);
      if (isOp(attempt.mission)) found.add(attempt.mission);
    }
    if (isOp(campaign.next)) found.add(campaign.next);
    return found;
  });
  let completed = $derived(
    new Set(
      campaign.history
        .filter((a) => a.outcome === "Success")
        .map((a) => a.mission),
    ),
  );
  let choices = $derived(
    [...known]
      .filter((title) => !completed.has(title) || title === campaign.next)
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true })),
  );
  let undiscovered = $derived(special.filter((title) => !known.has(title)));
  let discoveries = $state<string[]>([]);
  let customOp = $state("");
  let expansionTitle = $derived("Special Op " + customOp.trim());
  let canAdd = $derived(
    !!customOp.trim() &&
      ![...special, ...known, ...discoveries].some(
        (t) => normalize(t) === normalize(expansionTitle),
      ),
  );
  let catalog = $derived(
    [...story, ...choices].includes(mission) ? mission : "",
  );
  let blocked = $derived(
    !catalog &&
      (isOp(mission.trim()) ||
        special.some(
          (title) => normalize(title.split(" · ")[1]) === normalize(mission),
        )),
  );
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
    if (!chosen || blocked) return;
    commit("Next mission: " + chosen, (s) => {
      if (!isOp(chosen)) s.pendingStory = "";
      else if (s.next && !isOp(s.next)) s.pendingStory = s.next;
      switchMission(s, chosen);
    });
  }
  function record(outcome: "Success" | "Failure") {
    if (
      !campaign.next ||
      mission !== campaign.next ||
      customOp.trim() ||
      !validDay
    )
      return;
    commit(outcome + " · " + campaign.next, (s) => {
      s.history.unshift({
        mission: s.next,
        outcome,
        at: Date.now(),
        playedOn,
        notes: notes.trim(),
        discoveries: [...discoveries],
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
{:else if room === "War Room"}
  <div class="warRoom">
    <div>
      <h3><MapPin size={18} />Next mission</h3>
      <label>
        Campaign mission or Special Op
        <select
          value={choosing ? "choose" : catalog}
          onchange={(e) => {
            choosing = false;
            mission = e.currentTarget.value;
          }}
        >
          {#if choosing}<option value="choose" disabled>
              Choose a mission
            </option>{/if}
          <option value="">Custom or expansion mission</option>
          <optgroup label="Campaign">
            {#each story as title}<option value={title}>{title}</option>{/each}
          </optgroup>
          {#if choices.length}
            <optgroup label="Discovered Special Ops">
              {#each choices as title}<option value={title}>{title}</option>{/each}
            </optgroup>
          {/if}
        </select>
      </label>
      <small>
        {choices.length
          ? choices.length +
            " Special Op" +
            (choices.length === 1 ? "" : "s") +
            " available"
          : "Discover Special Ops during debrief to make them available here."}
      </small>
      {#if !catalog && !choosing}<label>
          Mission name<input maxlength="120" bind:value={mission} />
        </label>{/if}
      {#if lineup.length}
        <ul class="missionTeam" aria-label="Mission squad">
          {#each lineup as person}
            {@const role = person.squad ? "Squad Member" : "Player Character"}
            <li title={person.name + " · " + role}>
              <span
                class="portrait"
                class:squad={person.squad}
                data-art={person.art}
                role="img"
                aria-label={role}
              >{person.art ? "" : person.name[0]}</span>
              <span class="memberName">{person.name}</span>
            </li>
          {/each}
        </ul>
      {:else}
        <p>No Operatives selected</p>
      {/if}
    </div>
    {#if catalog}
      <div class="mapPanel"><MissionMap title={catalog} /></div>
    {/if}
    <div>
      {#if catalog && enemyDisplay(catalog).length}
        <details>
          <summary>Enemy Display</summary>
          <p>{enemyDisplay(catalog).join(" / ")}</p>
        </details>
      {/if}
      {#if campaign.pendingStory}<p>Story on hold · {campaign.pendingStory}</p>{/if}
      {#if mission !== campaign.next || !campaign.next}
        {#if blocked}<p>
            Record this Special Op in a mission debrief before selecting it.
          </p>{/if}
        <button
          class="primary"
          disabled={!mission.trim() || blocked}
          onclick={select}
        >
          Select mission
        </button>
      {:else}
        <h3>Debrief</h3>
        <label>
          Mission date<input
            type="date"
            required
            max="9999-12-31"
            bind:value={playedOn}
          />
        </label>
        <details class="draws">
          <summary>Special Ops discovered <b>{discoveries.length}</b></summary>
          <p>
            Check each card drawn this mission. Save discoveries by recording the
            outcome.
          </p>
          <div class="cards">
            {#each [...undiscovered, ...discoveries.filter((t) => !special.includes(t))] as title (title)}
              <label>
                <input
                  type="checkbox"
                  bind:group={discoveries}
                  value={title}
                />{title}
              </label>
            {:else}<p>All listed Special Ops have been discovered.</p>{/each}
          </div>
          <div class="extra">
            <input
              type="text"
              placeholder="Expansion Op name"
              aria-label="Expansion Op name"
              maxlength="109"
              bind:value={customOp}
            />
            <button
              disabled={!canAdd}
              onclick={() => {
                discoveries = [...discoveries, expansionTitle];
                customOp = "";
              }}
            >
              Add
            </button>
          </div>
        </details>
        {#if discoveries.length}
          <ul class="found">
            {#each discoveries as title}<li>{title}</li>{/each}
          </ul>
        {/if}
        {#if customOp.trim()}<small>
            Add or clear the expansion Op before recording the outcome.
          </small>{/if}
        <label>
          Debrief notes<textarea rows="2" maxlength="3000" bind:value={notes}
          ></textarea>
        </label>
        <div class="actions">
          <button
            class="primary"
            disabled={!!customOp.trim() || !validDay}
            onclick={() => record("Success")}
          >
            Record success
          </button>
          <button
            disabled={!!customOp.trim() || !validDay}
            onclick={() => record("Failure")}
          >
            Record failure
          </button>
        </div>
      {/if}
    </div>
  </div>
{:else}
  <p>
    <History size={16} />
    {campaign.history.length} recorded {campaign.history.length === 1
      ? "attempt"
      : "attempts"}
  </p>
  {#each campaign.history as attempt}
    {@const day = attempt.playedOn ?? localDay(new Date(attempt.at))}
    <div class="entry">
      <b>{attempt.mission}</b>
      <time datetime={day}>
        {attempt.outcome} · {new Date(day + "T12:00:00").toLocaleDateString(
          undefined,
          { dateStyle: "medium" },
        )}
      </time>
      <p>{describeTeam(attempt.team)}</p>
      {#if attempt.discoveries.length}
        <strong>Special Ops discovered</strong>
        <ul class="found">
          {#each attempt.discoveries as title}<li>{title}</li>{/each}
        </ul>
      {/if}
      {#if attempt.notes}<div style="white-space:pre-wrap">
          {attempt.notes}
        </div>{/if}
    </div>
  {:else}<p>Recorded attempts will appear here.</p>{/each}
{/if}

<style>
  .missionTeam {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    padding: 0;
    margin: 16px 0 6px;
    list-style: none;
  }
  .missionTeam li {
    text-align: center;
    font-size: 13px;
    line-height: 1.2;
  }
  .missionTeam .portrait {
    width: min(100%, 72px);
    margin: 0 auto 6px;
  }
  .memberName {
    overflow-wrap: anywhere;
  }

  @media (min-width: 900px) {
    .warRoom:has(.mapPanel:not(:empty)) {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      grid-template-rows: auto 1fr;
      column-gap: 28px;
    }
    .mapPanel:not(:empty) {
      grid-area: 1 / 2 / 3 / 3;
      border-left: 1px solid var(--line);
      padding-left: 28px;
    }
    .warRoom h3:first-child {
      margin-top: 0;
    }
  }

  small {
    display: block;
    color: var(--muted);
    margin: -6px 0 14px;
  }
  .draws {
    border: 1px solid #345466;
    border-radius: 6px;
    background: #08141e;
    padding: 10px 12px;
    margin: 10px 0;
  }
  .draws summary {
    font-weight: 600;
    font-size: 14px;
  }
  .draws b {
    float: right;
    color: var(--cyan);
  }
  .cards {
    max-height: min(30dvh, 230px);
    overflow: auto;
    overscroll-behavior: contain;
  }
  .cards label {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 10px 0;
    cursor: pointer;
    border-top: 1px solid var(--line);
    font-size: 13px;
  }
  .cards label:has(:checked),
  .found {
    color: var(--cyan);
  }
  .cards input {
    width: 18px;
    height: 18px;
    flex: none;
    accent-color: var(--cyan);
  }
  .extra {
    display: flex;
    gap: 6px;
    align-items: center;
    margin-top: 10px;
  }
  .extra input {
    margin: 0;
    min-width: 0;
  }
  .extra button {
    flex: none;
  }
  .found {
    font-size: 13px;
    padding-left: 18px;
    line-height: 1.6;
  }
  .entry strong {
    font-size: 15px;
  }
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
