<script lang="ts">
  import {
    Maximize,
    Minimize,
    Users,
    Map,
    Radar,
    Eye,
    EyeOff,
    Cross,
    Package,
    ScanLine,
    Orbit,
    Atom,
    LockKeyhole,
    ChevronDown,
    Settings2,
    HardDrive,
    Undo2,
    Plus,
    X,
    Download,
    Upload,
    History,
    NotebookPen,
    TriangleAlert,
    Archive,
    Check,
  } from "@lucide/svelte";
  import {
    names,
    roman,
    effect,
    cap,
    active,
    warning,
    damageTarget,
    fresh,
    schema,
    readAll,
    prefix,
    type Campaign,
  } from "./base";
  import { wingStyle, detailOffset } from "./cutaway";
  import Command from "./Command.svelte";
  import BaseCore from "./BaseCore.svelte";
  let fullscreen = $state(false),
    openCount = $state(0);
  async function toggleScreen() {
    if (fullscreen) {
      if (document.fullscreenElement) await document.exitFullscreen();
      fullscreen = false;
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      /* Keep an expanded layout when browser fullscreen is unavailable. */
    }
    fullscreen = true;
    window.scrollTo(0, 0);
  }
  const icons = [Radar, Cross, Package, ScanLine, Orbit, Atom];
  let labels = $state(true);
  const last = "aegiscom:last";
  let saves: Campaign[] = $state([]);
  let c: Campaign = $state(fresh());
  let error = $state(""),
    stale = $state(false);
  let undo: Campaign[] = $state.raw([]);
  let dialog: HTMLDialogElement;
  let panel = $state(""),
    i = $state(0),
    title = $state(""),
    notes = $state(""),
    custom = $state(""),
    packs: string[] = $state([]),
    notice = $state("");
  let room = $derived(c.rooms[i]),
    limit = $derived(cap(c)),
    tiers = $derived([1, 2, 3, 4].slice(0, limit)),
    target = $derived(damageTarget(c, i));
  function save(previous?: string) {
    try {
      const key = prefix + c.id,
        stored = localStorage.getItem(key);
      if (
        stale ||
        (stored && JSON.parse(stored).revision !== previous) ||
        (!stored && previous && !error)
      ) {
        stale = true;
        error = "Save changed elsewhere. Export this copy before reloading.";
        return;
      }
      localStorage.setItem(key, JSON.stringify(c));
      localStorage.setItem(last, c.id);
      saves = readAll();
      error = "";
    } catch {
      error = "Local storage unavailable. Export before leaving.";
    }
  }
  try {
    const initial = readAll();
    saves = initial;
    const chosen =
      initial.find((s) => s.id === localStorage.getItem(last)) ??
      initial.find((s) => !s.archived);
    if (chosen) c = structuredClone(chosen);
    else save();
  } catch {
    error = "Storage blocked. Export before leaving.";
  }
  function change(text: string, update: (s: Campaign) => void) {
    const old = $state.snapshot(c);
    undo = [...undo.slice(-19), old];
    update(c);
    c.log.unshift({ at: Date.now(), text });
    c.revision = crypto.randomUUID();
    save(old.revision);
  }
  function revert() {
    const previous = c.revision;
    c = undo.at(-1)!;
    undo = undo.slice(0, -1);
    c.revision = crypto.randomUUID();
    save(previous);
  }
  let portraitTimer: ReturnType<typeof setTimeout> | undefined;
  function campaignClick(event: MouseEvent) {
    const portrait = (event.target as Element).closest<HTMLElement>(
      "[data-member]",
    );
    if (!portrait || !event.detail) return open("Campaign room");
    clearTimeout(portraitTimer);
    if (event.detail !== 2) {
      portraitTimer = setTimeout(() => open("Campaign room"), 350);
      return;
    }
    const index = Number(portrait.dataset.member);
    const member = c.team[index];
    change(
      member.name +
        " · " +
        (member.squad ? "Player Character" : "Squad Member"),
      (s) => {
        s.team[index].squad = !member.squad;
      },
    );
  }
  function open(key: string, index = 0) {
    clearTimeout(portraitTimer);
    openCount++;
    panel = key;
    i = index;
    notice = "";
    custom = "";
    title = key === "New campaign" ? "" : c.name;
    packs = key === "New campaign" ? [] : [...c.packs];

    notes = c.notes;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function switchTo(s: Campaign, isNew = false) {
    if (
      error &&
      !confirm("This campaign has unsaved changes. Leave it anyway?")
    )
      return;
    c = $state.snapshot(s);
    undo = [];
    stale = false;
    if (isNew) save();
    else {
      try {
        localStorage.setItem(last, c.id);
        error = "";
      } catch {
        error = "Storage blocked";
      }
    }
    dialog.close();
  }
  function commit(text: string, action: (s: Campaign) => void) {
    change(text, action);
    dialog.close();
  }
  function exportFile() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(c, null, 2)], { type: "application/json" }),
    );
    a.download =
      c.name.replace(/[^a-z0-9_-]/gi, "-") +
      "-" +
      new Date().toISOString().slice(0, 10) +
      ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  async function loadFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      const s = schema.parse(JSON.parse(await file.text()));
      if (
        confirm(
          "Import " +
            s.name +
            " as a new campaign? Next mission: " +
            (s.next || "Undecided"),
        )
      ) {
        s.id = crypto.randomUUID();
        s.revision = crypto.randomUUID();
        s.archived = false;
        s.name = s.name.slice(0, 57) + " (copy)";
        switchTo(s, true);
      }
    } catch {
      notice =
        "Invalid or unsupported campaign file. Your campaign is unchanged.";
    }
  }
  function configure() {
    if (!title.trim()) return;
    if (custom.trim() && !packs.includes(custom.trim()))
      packs = [...packs, custom.trim()];
    if (panel === "New campaign") {
      switchTo({ ...fresh(title.trim()), packs }, true);
      return;
    }
    const removed = c.packs.filter((p) => !packs.includes(p));
    if (
      removed.length &&
      !confirm(
        "Disable " +
          removed.join(", ") +
          "? " +
          (removed.includes("World Killer")
            ? "HQ IV and division IV benefits will be inactive. "
            : "") +
          "Recorded progress will be preserved.",
      )
    )
      return;
    commit("Base settings updated", (s) => {
      s.name = title.trim();
      s.packs = [...packs];
    });
  }
  function date(n: number) {
    return new Date(n).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }
</script>

<svelte:document
  onfullscreenchange={() => (fullscreen = !!document.fullscreenElement)}
/>
<svelte:window
  onkeydown={(e) => {
    if (e.key === "Escape" && !dialog.open && !document.fullscreenElement)
      fullscreen = false;
  }}
  onstorage={(e) => {
    if (e.key === null || e.key === prefix + c.id) {
      stale = true;
      error = "Save changed elsewhere. Export this copy before reloading.";
    }
    try {
      saves = readAll();
    } catch {}
  }}
/>
{#snippet visibility()}
  <button
    class="visibility"
    aria-label={labels ? "Hide room labels" : "Show room labels"}
    title={labels ? "Hide room labels" : "Show room labels"}
    onclick={() => (labels = !labels)}
  >
    {#if labels}<Eye size={18} />{:else}<EyeOff size={18} />{/if}
  </button>{/snippet}
{#snippet screenButtons()}
  {@const label = fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
  <div class="screenControls">
    {@render visibility()}
    <button aria-label={label} title={label} onclick={toggleScreen}>
      {#if fullscreen}<Minimize size={19} />{:else}<Maximize size={19} />{/if}
    </button>
  </div>
{/snippet}
<div class="tracker" class:fullscreen>
  {#if fullscreen}{@render screenButtons()}{/if}
  <header>
    <div class="wrap row">
      <div class="logo">
        <svg width="38" height="42" viewBox="0 0 40 44" aria-hidden="true">
          <path fill="currentColor" d="M1 4 20 0 39 4 36 25 20 43 4 25Z" /><path
            fill="#07121a"
            d="M5 7 20 4 35 7 32 23 20 37 8 23Z"
          /><path
            fill="currentColor"
            d="M20 7 32 24 24 21 20 15 16 21 8 24ZM14 25 20 22 26 25 20 32Z"
          />
        </svg>
        <div>
          <h1>AEGISCOM</h1>
          <div class="subtitle">
            The Earth Under Siege: Flashpoint Command Center
          </div>
        </div>
      </div>
      <span class="grow"></span>
      {#if !error}<span class="saved">
          <HardDrive size={15} />Saved locally
        </span>{/if}
      <button
        aria-label="Base log"
        title="Base log"
        onclick={() => open("Base log")}
      >
        <History size={17} /><span class="wide">Base log</span>
      </button>
      {#if !fullscreen}{@render screenButtons()}{/if}
    </div>
  </header>
  <main class="wrap">
    {#if error}<div role="alert">
        {error}<button onclick={exportFile}>Export</button>
      </div>{/if}

    <div class="station">
      <section class="commandDeck" aria-label="Command deck">
        <BaseCore
          level={Math.min(c.hq, limit)}
          {limit}
          activate={() => open("Base core")}
        />
        <button
          class="upper"
          aria-label="Campaign room"
          onclick={campaignClick}
        >
          <span class="lineup">
            {#each c.team as person, index}<span
                class="portrait"
                data-member={index}
                class:squad={person.squad}
                title={person.name +
                  " · " +
                  (person.squad ? "Squad Member" : "Player Character") +
                  " · Double-click to switch role"}
                data-art={person.art}
              >
                {person.art ? "" : person.name[0]}
              </span>
            {:else}<span class="recruit">
                <Users size={19} /> Select team
              </span>{/each}
          </span>
          {#if labels}<span class="plate">
              <Users size={16} /><span> {c.name} </span>
            </span>{/if}
        </button>
        <button
          class="upper"
          aria-label="Ops room"
          aria-describedby="missionProjection"
          onclick={() => open("Ops room")}
        >
          <span
            id="missionProjection"
            class="projection"
            title={c.next || "Select mission"}
          >
            {c.next || "Select mission"}
          </span>
          {#if labels}<span class="plate">
              <Map size={16} />Ops room
            </span>{/if}
        </button>
        <button
          class="cabinet"
          title="Mission history"
          aria-label="Mission history"
          onclick={() => open("Mission history")}
        >
          <Archive size={17} />{#if labels}<span>History</span>{/if}
        </button>
      </section>
      <section
        class="rooms art"
        class:unmarked={!labels}
        aria-label="Base divisions"
      >
        {#each names as name, j}
          {@const r = c.rooms[j]}
          {@const level = active(c, j)}
          {@const damaged = r.damage.slice(0, limit).includes(true)}
          {@const Icon = icons[j]}
          <button
            class="room"
            class:disabledTier={r.damage
              .slice(0, Math.min(limit, r.built))
              .includes(true)}
            class:locked={!r.open}
            class:online={level > 0}
            class:damaged
            data-level={level}
            aria-label={`${name}. ${r.open ? "Active level " + level + " of " + limit : "Locked"}${
              damaged
                ? ". Destroyed tiers " +
                  tiers
                    .filter((n) => r.damage[n - 1])
                    .map((n) => roman[n])
                    .join(", ")
                : ""
            }`}
            aria-describedby={level ? "benefit-" + j : undefined}
            style={wingStyle(j, level)}
            onclick={() => open(name, j)}
          >
            <span class="wreckage" aria-hidden="true"></span>
            <span class="equipment" aria-hidden="true"></span>
            {#if !labels}
              <span class="conduit" aria-hidden="true">
                {#each tiers as n}
                  <span
                    class="tube"
                    class:powered={n <= level}
                    class:destroyed={r.damage[n - 1]}
                  ></span>
                {/each}
              </span>
            {/if}
            <span class="caption">
              <span class="badge"><Icon size={21} /></span>
              <strong>{name}</strong>
              <span class="status">
                {#if damaged}<TriangleAlert size={14} /> Damaged{:else if !r.open}<LockKeyhole
                    size={13}
                  /> Locked{:else if level}Level {roman[
                    level
                  ]}{:else}Unbuilt{/if}
                <span class="bars">
                  {#each tiers as n}<b
                      class:lit={n <= level}
                      class:broken={r.damage[n - 1]}
                    ></b>{/each}
                </span>
              </span>
              {#if level}<span class="benefit" id={"benefit-" + j}>
                  {effect(j, level)}
                </span>{/if}
            </span>
          </button>
        {/each}
      </section>
    </div>
    <footer class="row">
      <a
        href="#credits"
        onclick={(e) => {
          e.preventDefault();
          open("Credits");
        }}
      >
        Credits
      </a><button class="link" onclick={exportFile}>
        <Download size={16} />Export save
      </button>
    </footer>
  </main>
</div>
<dialog bind:this={dialog} aria-labelledby="dialogTitle">
  <div class="row">
    <h2 id="dialogTitle">{panel}</h2>
    <span class="grow"></span><button
      aria-label="Close"
      onclick={() => dialog.close()}
    >
      <X size={18} />
    </button>
  </div>
  {#if panel === "Campaign room" || panel === "Ops room" || panel === "Mission history"}
    {#key openCount}<Command campaign={c} room={panel} {commit} />{/key}
  {:else if panel === "Credits"}
    <h3>Earth Under Siege: Flashpoint</h3>
    <p>
      Operative art from <a
        href="https://gamefound.com/en/projects/dark-horizon-games/earth-under-siege-flashpoint-reprint-and-nemesis-expansion/updates/6"
        target="_blank"
        rel="noreferrer"
      >
        Dark Horizon Games’ card sleeve reveal
      </a>. Mission titles from the Campaign Book.
    </p>
    <p><i>*All images are the property of Dark Horizon Games.</i></p>
    <p>
      AEGISCOM is an unofficial campaign companion. The base and command deck
      scenery were generated for this project.
    </p>
    <a
      href="https://boardgamegeek.com/thread/2705152/earth-under-siege-flashpoint-character-tile-galler"
      target="_blank"
      rel="noreferrer"
    >
      Character and tile gallery ↗
    </a>
  {:else if names.includes(panel)}
    {@const level = active(c, i)}
    <div class="detail" aria-hidden="true">
      <div
        class="art"
        style:--offset={detailOffset(i)}
        class:right={i % 2 === 1}
      >
        <div
          class="room"
          data-level={level}
          class:online={level > 0}
          class:locked={!room.open}
          class:damaged={room.damage.slice(0, limit).includes(true)}
          class:disabledTier={room.damage
            .slice(0, Math.min(limit, room.built))
            .includes(true)}
          style={wingStyle(i, level)}
        >
          <span class="wreckage"></span>
          <span class="equipment"></span>
        </div>
      </div>
    </div>
    <p>
      {room.open
        ? effect(i, active(c, i))
        : "Locked until a mission reward opens this lab."}
    </p>
    {#each tiers as n}
      <div class="tier">
        <b>{roman[n]}</b><span class="grow">
          {effect(i, n)}<em>
            {room.damage[n - 1]
              ? n <= room.built
                ? "Destroyed · previously upgraded"
                : "Destroyed · unbuilt"
              : n <= room.built
                ? "Upgraded"
                : "Unbuilt"}
          </em>
        </span>
        {#if room.damage[n - 1]}<button
            onclick={() =>
              commit(
                panel + " " + roman[n] + " repaired",
                (s) => (s.rooms[i].damage[n - 1] = false),
              )}
          >
            Repair {roman[n]}
          </button>{/if}
      </div>
    {/each}
    {#if !room.open}<button
        class="primary"
        onclick={() =>
          commit(panel + " unlocked", (s) => (s.rooms[i].open = true))}
      >
        Unlock lab
      </button>
    {:else if warning(c, i)}<p>{warning(c, i)}</p>
    {:else}<button
        class="primary"
        onclick={() =>
          commit(
            panel + " upgraded to " + roman[room.built + 1],
            (s) => s.rooms[i].built++,
          )}
      >
        Upgrade to level {roman[room.built + 1]}
      </button>{/if}
    {#if room.damage.slice(0, limit).includes(true)}<p>
        Each repair costs one mission reward. Repair lower levels first to
        restore benefits.
      </p>{/if}
    <div class="actions">
      {#if target >= 0}<button
          class="danger"
          onclick={() =>
            commit(
              panel + " " + roman[target + 1] + " destroyed",
              (s) => (s.rooms[i].damage[target] = true),
            )}
        >
          Damage level {roman[target + 1]}
        </button>{/if}
      {#if room.built && room.built <= limit}<button
          onclick={() =>
            commit(panel + " level corrected", (s) => s.rooms[i].built--)}
        >
          Remove last upgrade
        </button>
      {:else if i >= 4 && room.open && !room.built}<button
          onclick={() =>
            commit(panel + " locked", (s) => (s.rooms[i].open = false))}
        >
          Relock lab
        </button>{/if}
    </div>
  {:else if panel === "Base core"}
    <button
      class="item"
      aria-label="Select campaign"
      onclick={() => open("Campaigns")}
    >
      <Users size={18} /><span class="grow coreChoice">
        Select campaign<em>{c.name}{c.archived ? " · Archived" : ""}</em>
      </span><ChevronDown size={17} />
    </button>
    <button
      class="item"
      aria-label="Configure base"
      onclick={() => open("Configure base")}
    >
      <Settings2 size={18} /><span class="grow coreChoice">
        Configure base
        <em>{["Core game", ...c.packs].join(" + ")}</em>
      </span>
    </button>
    <button
      class="item"
      aria-label="Campaign notes"
      onclick={() => open("Campaign notes")}
    >
      <NotebookPen size={18} /><span class="grow coreChoice">
        Campaign notes {c.notes ? "•" : ""}
      </span>
    </button>
    <h3 class="coreLevel">HQ level {roman[Math.min(c.hq, limit)]}</h3>
    <p>
      Set the level earned through mission rewards. This limits new division
      upgrades. Add matching Gear and Special Ops cards when HQ increases.
    </p>
    <div class="actions">
      {#each tiers as n}<button
          class:primary={n === Math.min(c.hq, limit)}
          disabled={c.rooms.some((r) => r.built > n) &&
            n !== Math.min(c.hq, limit)}
          onclick={() => {
            if (n !== Math.min(c.hq, limit))
              commit("HQ set to level " + roman[n], (s) => (s.hq = n));
            else dialog.close();
          }}
        >
          Level {roman[n]}
        </button>{/each}
    </div>
    <p>
      Remove higher upgrades before lowering HQ. Level IV requires World Killer.
    </p>
  {:else if panel === "Campaigns"}
    <p>
      Campaigns are saved in this browser. Export a backup before switching
      devices or clearing site data.
    </p>
    {#each [...saves].sort((a, b) => Number(a.archived) - Number(b.archived)) as s}
      <button class="item" onclick={() => switchTo(s)}>
        {s.name}
        {s.archived ? " · Archived" : ""}{#if s.id === c.id}<Check
            size={16}
          />{/if}
      </button>
    {/each}
    <div class="actions">
      <button class="primary" onclick={() => open("New campaign")}>
        <Plus size={16} />New campaign
      </button>
      <button
        onclick={() =>
          commit(
            c.archived ? "Campaign restored" : "Campaign archived",
            (s) => (s.archived = !s.archived),
          )}
      >
        <Archive size={16} />{c.archived ? "Restore" : "Archive"} current
      </button>
    </div>
    <div class="actions">
      <button onclick={exportFile}><Download size={16} />Export</button><input
        hidden
        type="file"
        accept=".json"
        id="file"
        onchange={(e) => loadFile(e.currentTarget)}
      /><button onclick={() => document.getElementById("file")?.click()}>
        <Upload size={16} />Import copy
      </button>
    </div>
    {#if notice}<p role="alert">{notice}</p>{/if}
  {:else if panel === "New campaign" || panel === "Configure base"}
    <label>Campaign name<input maxlength="64" bind:value={title} /></label>
    <h3>Expansions</h3>
    {#each [...new Set( ["World Killer", "Operative Pack", "Nemesis", ...c.packs, ...packs] )] as p}
      <label class="pack">
        <input type="checkbox" bind:group={packs} value={p} />{p}
        <em>
          {p === "World Killer"
            ? "Enables level IV"
            : p === "Operative Pack"
              ? "Six Operatives"
              : "Manual tracking"}
        </em>
      </label>
    {/each}
    <label>
      Other expansion or pack<input
        maxlength="64"
        placeholder="Add by name"
        bind:value={custom}
      />
    </label>
    <div class="actions">
      <button class="primary" disabled={!title.trim()} onclick={configure}>
        {panel === "New campaign" ? "Create campaign" : "Save settings"}
      </button><button onclick={() => open("Campaigns")}>
        Manage campaigns
      </button>
    </div>
  {:else if panel === "Campaign notes"}
    <label>
      Campaign notes<textarea rows="8" maxlength="10000" bind:value={notes}
      ></textarea>
    </label>
    <button
      class="primary"
      onclick={() =>
        commit("Notes updated", (s) => {
          s.notes = notes;
        })}
    >
      Save changes
    </button>
  {:else if panel === "Base log"}
    <button disabled={!undo.length} onclick={revert}>
      <Undo2 size={16} />Undo last change
    </button>
    {#each c.log as item}<div class="entry">
        {item.text}<time>{date(item.at)}</time>
      </div>{/each}
  {/if}
</dialog>
