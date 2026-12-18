<script lang="ts">
  import {
    Hammer,
    Blocks,
    ChevronsUp,
    LockOpen,
    Wrench,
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
    Pencil,
    Trash2,
    Check,
  } from "@lucide/svelte";
  import {
    names,
    roman,
    effect,
    divisionDetails,
    cap,
    active,
    warning,
    damageTarget,
    fresh,
    schema,
    recordChange,
    undoLatest,
    type Campaign,
  } from "./base";
  import { tick, untrack, onDestroy } from "svelte";
  import {
    persist,
    removeCampaign,
    remember,
    saveIdentity,
    type BaseIdentity,
    loadCampaigns,
    SaveConflict,
    storageMessage,
  } from "./storage";
  import { wingStyle } from "./cutaway";
  import Command from "./Command.svelte";
  import Credits from "./Credits.svelte";
  import BaseCore from "./BaseCore.svelte";
  import RoomActivity from "./RoomActivity.svelte";
  import Station from "./starnet/Station.svelte";
  let surface = $state<HTMLCanvasElement>();
  let simulation = $state(
    new URLSearchParams(location.search).get("view") === "station",
  );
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
  let {
    initial,
  }: {
    initial: {
      saves: Campaign[];
      last: string | null;
      blocked?: string;
      identity?: BaseIdentity;
    };
  } = $props();
  const startup = untrack(() => initial);
  let identity = $state.raw<BaseIdentity>(
    startup.identity ?? { name: "", designation: "" },
  );
  let baseName = $state(""),
    designation = $state("");
  let editingIdentity: BaseIdentity;
  let baseTitle = $derived(
    [identity.designation, identity.name].filter(Boolean).join(" · "),
  );
  let saves: Campaign[] = $state.raw(startup.saves);
  const chosen =
    startup.saves.find((s) => s.id === startup.last) ??
    startup.saves.find((s) => !s.archived);
  let c: Campaign = $state(chosen ? structuredClone(chosen) : fresh());
  let error = $state(""),
    pending = $state(0);
  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("aegiscom:updates")
      : null;
  onDestroy(() => channel?.close());
  let dialog: HTMLDialogElement;
  let deleting = $state(false),
    confirmation = $state("");
  let panel = $state(""),
    title = $state(""),
    notes = $state(""),
    custom = $state(""),
    packs: string[] = $state([]),
    notice = $state("");
  let limit = $derived(cap(c)),
    tiers = $derived([1, 2, 3, 4].slice(0, limit));
  let selected = $state(-1);
  let trigger: HTMLButtonElement | undefined;
  let controls = $state<HTMLDivElement>();
  async function selectRoom(j: number, button: HTMLButtonElement) {
    showSetup = false;
    clearTimeout(portraitTimer);
    trigger = button;
    selected = selected === j ? -1 : j;
    await tick();
    if (selected === j) {
      controls?.focus({ preventScroll: true });
      controls?.scrollIntoView({ block: "nearest" });
    }
  }
  function dismissRoom() {
    selected = -1;
    trigger?.focus({ preventScroll: true });
  }
  type Room = Campaign["rooms"][number];
  function editRoom(action: string, apply?: (r: Room) => void) {
    const j = selected;
    change(names[j] + " " + action, (s) => {
      const r = s.rooms[j];
      if (!apply) {
        Object.assign(r, r.previous!.pop());
        return;
      }
      const { built, open, damage } = r;
      r.previous = [
        ...(r.previous ?? []).slice(-19),
        { built, open, damage: [...damage] },
      ];
      apply(r);
    });
    dismissRoom();
  }
  const conflictError =
    "Save changed elsewhere. Export this copy before reloading.";
  if (channel && !startup.blocked)
    channel.onmessage = async (event) => {
      if (event.data?.identity) {
        identity = event.data.identity;
        return;
      }
      if (event.data === c.id) error = conflictError;
      try {
        saves = await loadCampaigns();
      } catch (reason) {
        error = storageMessage(reason, true);
      }
    };
  async function save(previous?: string) {
    if (startup.blocked || error) return;
    const snapshot = $state.snapshot(c);
    pending++;
    try {
      await persist(snapshot, previous);
      // Keep campaign buttons in place when leaving the notes field triggers a save.
      saves = saves.some((s) => s.id === snapshot.id)
        ? saves.map((s) => (s.id === snapshot.id ? snapshot : s))
        : [...saves, snapshot];
      channel?.postMessage(snapshot.id);
    } catch (reason) {
      error =
        reason instanceof SaveConflict ? conflictError : storageMessage(reason);
    } finally {
      pending--;
    }
  }
  if (startup.blocked) error = startup.blocked;
  else if (!chosen) void save();
  function change(text: string, update: (s: Campaign) => void) {
    const old = $state.snapshot(c);
    update(c);
    recordChange(old, c, text);
    void save(old.revision);
  }
  function revert() {
    const previous = c.revision;
    const restored = undoLatest($state.snapshot(c));
    if (!restored) return;
    c = restored;
    void save(previous);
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
  type CoreSection = "" | "campaigns" | "settings" | "new" | "rename";
  let coreSection = $state<CoreSection>("");
  let showSetup = $state(!startup.blocked && startup.saves.length === 0);

  function setSection(section: CoreSection) {
    coreSection = section;
    editingIdentity = identity;
    baseName = identity.name;
    designation = identity.designation;
    notice = "";
    custom = "";
    title = section === "new" ? "" : c.name;
    packs = section === "new" ? [] : [...c.packs];
  }

  function open(key: string, section: CoreSection = "") {
    clearTimeout(portraitTimer);
    openCount++;
    panel = key;
    confirmation = "";
    selected = -1;
    if (key !== "Credits") showSetup = false;
    setSection(section);
    notes = c.notes;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function switchTo(s: Campaign, isNew = false) {
    saveNotes();
    if (s.id === c.id) {
      dialog.close();
      return;
    }
    if (
      error &&
      !confirm("This campaign has unsaved changes. Leave it anyway?")
    )
      return;
    c = $state.snapshot(s);
    notes = c.notes;
    error = startup.blocked ?? "";
    if (isNew) void save();
    else if (!startup.blocked)
      void remember(c.id).catch((reason) => (error = storageMessage(reason)));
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
  function importName(name: string) {
    const names = new Set(saves.map((s) => s.name.toLowerCase()));
    if (!names.has(name.toLowerCase())) return name;
    for (let n = 1; ; n++) {
      const suffix = n === 1 ? " (copy)" : " (copy " + n + ")";
      const candidate = name.slice(0, 64 - suffix.length).trimEnd() + suffix;
      if (!names.has(candidate.toLowerCase())) return candidate;
    }
  }
  async function deleteCurrent() {
    if (
      panel !== "Confirm deletion" ||
      confirmation !== c.name ||
      error ||
      pending ||
      deleting
    )
      return;
    deleting = true;
    const id = c.id;
    const remaining = saves.filter((s) => s.id !== id);
    const existing = remaining.find((s) => !s.archived);
    const next = existing ?? fresh();
    try {
      await removeCampaign(id, c.revision, next, !existing);
      saves = existing ? remaining : [...remaining, next];
      c = structuredClone(next);
      channel?.postMessage(id);
      dialog.close();
    } catch (reason) {
      notice =
        reason instanceof SaveConflict
          ? conflictError
          : "Deletion failed. The campaign was not removed.";
    } finally {
      deleting = false;
    }
  }
  async function loadFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      const s = schema.parse(JSON.parse(await file.text()));
      const importedName = importName(s.name);
      if (
        confirm(
          "Import " +
            importedName +
            " as a new campaign? Next mission: " +
            (s.next || "Undecided"),
        )
      ) {
        s.id = crypto.randomUUID();
        s.revision = crypto.randomUUID();
        s.archived = false;
        s.name = importedName;
        switchTo(s, true);
      }
    } catch {
      notice =
        "Invalid or unsupported campaign file. Your campaign is unchanged.";
    }
  }
  function saveNotes() {
    if (panel === "Base core" && notes !== c.notes)
      change("Notes updated", (s) => (s.notes = notes));
  }
  function renameCampaign() {
    const name = title.trim();
    if (!name || name === c.name) return;
    commit("Campaign renamed to " + name, (s) => (s.name = name));
  }
  async function configure() {
    if (coreSection === "new" && !title.trim()) return;
    if (custom.trim() && !packs.includes(custom.trim()))
      packs = [...packs, custom.trim()];
    if (coreSection === "new") {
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
    const next = { name: baseName.trim(), designation: designation.trim() };
    if (
      next.name !== editingIdentity.name ||
      next.designation !== editingIdentity.designation
    ) {
      const current = openCount;
      try {
        await saveIdentity(next);
        identity = next;
        channel?.postMessage({ identity: next });
      } catch {
        notice =
          "The base name could not be saved. Check browser storage and try again.";
        return;
      }
      if (!dialog.open || openCount !== current || coreSection !== "settings")
        return;
    }
    if (packs.length === c.packs.length && !removed.length) {
      dialog.close();
      return;
    }
    commit("Base settings updated", (s) => {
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
  onpagehide={() => {
    if (dialog.open) saveNotes();
  }}
  onpointerdown={(e) => {
    if (
      selected >= 0 &&
      e.target instanceof Element &&
      !e.target.closest(".room,.roomActions")
    )
      selected = -1;
  }}
  onkeydown={(e) => {
    if (e.key === "Escape" && selected >= 0) {
      e.preventDefault();
      dismissRoom();
      return;
    }
    if (e.key === "Escape" && !dialog.open && !document.fullscreenElement)
      fullscreen = false;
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
    <button
      aria-label="Enhance!!"
      aria-pressed={simulation}
      title={simulation
        ? "Return to illustrated base"
        : "Enhance!! · Switch to 8-bit graphics"}
      onclick={() => (simulation = !simulation)}
    >
      <Blocks size={18} /><span class="wide"> Enhance!! </span>
    </button>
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
          <HardDrive size={15} />{pending ? "Saving..." : "Saved locally"}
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

    {#if simulation}
      <canvas
        class="surface"
        bind:this={surface}
        width="480"
        height="120"
        aria-label="Surface encounter. Operatives sneak between barricades under covering fire as aliens emerge from a portal."
      ></canvas>
    {/if}
    <div class="station" class:simulation>
      {#if simulation && surface}<Station campaign={c} {surface} />{/if}
      <section class="commandDeck" aria-label="Command deck">
        <BaseCore
          {identity}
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
          aria-label="War Room"
          aria-describedby="missionProjection"
          onclick={() => open("War Room")}
        >
          <span class="peaceSign" aria-hidden="true">No fighting</span>
          <span
            id="missionProjection"
            class="projection"
            title={c.next || "Select mission"}
          >
            {c.next || "Select mission"}
          </span>
          {#if labels}<span class="plate">
              <Map size={16} />War Room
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
        {#if showSetup}
          <div class="setupHint">
            <button
              aria-haspopup="dialog"
              aria-label="Configure your base"
              onclick={() => open("Base core", "settings")}
            >
              <span>Configure your base</span><span>Set up HQ</span>
            </button>
            <button
              aria-label="Dismiss setup tip"
              onclick={() => (showSetup = false)}
            >
              <X size={14} />
            </button>
          </div>
        {/if}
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
            aria-expanded={selected === j}
            onclick={(event) => selectRoom(j, event.currentTarget)}
          >
            {#if !simulation}
              <span class="wreckage" aria-hidden="true"></span>
              <span class="equipment" aria-hidden="true"></span>
              {#if level}
                <RoomActivity room={j} {level} />
              {/if}
            {/if}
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
        {#if selected >= 0}
          {@const r = c.rooms[selected]}
          {@const next = r.built + 1}
          {@const blocked = r.open ? warning(c, selected) : ""}
          {@const target = damageTarget(c, selected)}
          {@const repairs = tiers.filter((n) => r.damage[n - 1])}
          {@const lastState = r.previous?.at(-1)}
          {@const current = active(c, selected)}
          {@const upgrade =
            next > limit ? "Max level" : next === 1 ? "Build room" : "Upgrade"}
          {@const damage =
            target < 0 ? "Fully damaged" : "Damage level " + roman[target + 1]}
          {#key selected}
            <div
              class="roomActions"
              role="group"
              tabindex="-1"
              aria-label={names[selected]}
              bind:this={controls}
              class:east={selected % 2 === 1}
              class:lowest={selected >= 4}
              style:--floor={selected < 2 ? "35%" : "63%"}
              onfocusout={(e) => {
                if (
                  e.relatedTarget instanceof Node &&
                  !e.currentTarget.contains(e.relatedTarget) &&
                  e.relatedTarget !== trigger
                )
                  selected = -1;
              }}
            >
              <div class="actionHeading">
                <strong>{names[selected]}</strong>
                <span>
                  {!r.open
                    ? "Locked"
                    : r.built
                      ? "Level " + roman[r.built]
                      : "Unbuilt"}
                </span>
                <button aria-label="Close room controls" onclick={dismissRoom}>
                  <X size={16} />
                </button>
              </div>
              <div class="choices">
                {#if !r.open}
                  <button
                    class="primary"
                    aria-label="Unlock"
                    title="Unlock lab"
                    onclick={() => editRoom("unlocked", (r) => (r.open = true))}
                  >
                    <LockOpen size={19} />
                  </button>
                {:else}
                  <button
                    class="primary"
                    disabled={!!blocked}
                    aria-label={upgrade}
                    title={blocked ||
                      upgrade + " \u00b7 " + effect(selected, next)}
                    onclick={() =>
                      editRoom("upgraded to " + roman[next], (r) => r.built++)}
                  >
                    {#if next === 1}<Hammer size={20} />{:else}<ChevronsUp
                        size={22}
                      />{/if}
                  </button>
                {/if}
                <button
                  class="danger"
                  aria-label="Damage"
                  title={damage}
                  disabled={target < 0}
                  onclick={() =>
                    editRoom(
                      roman[target + 1] + " destroyed",
                      (r) => (r.damage[target] = true),
                    )}
                >
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.9"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path
                      d="M11 2 3 5v6q0 6 7 10l2-7-4-2zM15 3l-3 7 4 2-3 10q8-5 8-11V5z"
                    />
                  </svg>
                </button>
                <button
                  aria-label="Undo"
                  title="Undo last room change"
                  disabled={!lastState ||
                    lastState.built > c.hq ||
                    (!lastState.open && (selected < 4 || lastState.built > 0))}
                  onclick={() => editRoom("change undone")}
                >
                  <Undo2 size={19} />
                </button>
              </div>
              {#if blocked && next <= limit && !repairs.length}<small>
                  {blocked}
                </small>{/if}
              <details
                class="path"
                ontoggle={(e) => {
                  if (e.currentTarget.open)
                    controls?.scrollIntoView({ block: "nearest" });
                }}
              >
                <summary>
                  Upgrade path{repairs.length ? " & repairs" : ""}<ChevronDown
                    size={15}
                  />
                </summary>
                <div class="stages">
                  {#if selected >= 4}
                    <div class="stage" class:earned={r.open}>
                      <LockOpen size={14} /><span>
                        {r.open ? "Unlocked" : "Unlock with a mission reward"}
                      </span>
                    </div>
                  {/if}
                  {#each tiers as n}
                    {@const broken = r.damage[n - 1]}
                    <div class="stage" class:earned={n <= current} class:broken>
                      <b>{roman[n]}</b>
                      <div>
                        <em>
                          {broken
                            ? n <= r.built
                              ? "Damaged \u00b7 built"
                              : "Damaged \u00b7 unbuilt"
                            : n === current
                              ? "Active"
                              : n <= current
                                ? "Built"
                                : n <= r.built
                                  ? "Inactive"
                                  : n > c.hq
                                    ? "Requires HQ " + roman[n]
                                    : n === 1
                                      ? "Build room"
                                      : "Upgrade"}
                        </em>
                        {effect(selected, n)}
                      </div>
                      {#if broken}
                        <button
                          aria-label={"Repair " + roman[n]}
                          title="Repair for one mission reward"
                          onclick={() =>
                            editRoom(
                              roman[n] + " repaired",
                              (r) => (r.damage[n - 1] = false),
                            )}
                        >
                          <Wrench size={16} />
                        </button>
                      {/if}
                    </div>
                  {/each}
                  <p>{divisionDetails(selected)}</p>
                  {#if repairs.length}<p>
                      Use the wrench to repair a tier for one mission reward.
                    </p>{/if}
                </div>
              </details>
            </div>
          {/key}
        {/if}
      </section>
    </div>
    <footer class="row">
      {#if simulation}
        <a
          class="starCredit"
          href="https://github.com/androoAGI/starnet"
          target="_blank"
          rel="noreferrer"
        >
          Powered by <b>StarNet</b>
        </a>
      {/if}
      <a
        href="#credits"
        onclick={(e) => {
          e.preventDefault();
          open("Credits");
        }}
      >
        Credits
      </a>
    </footer>
  </main>
</div>
{#snippet deleteButton()}
  <button
    class="danger"
    disabled={!!error || !!pending}
    onclick={() => open("Delete campaign")}
  >
    <Trash2 size={16} />Delete campaign
  </button>
{/snippet}
<dialog
  bind:this={dialog}
  aria-labelledby="dialogTitle"
  oncancel={(e) => {
    if (deleting) e.preventDefault();
    else saveNotes();
  }}
>
  <div class="row">
    <h2 id="dialogTitle">{panel}</h2>
    <span class="grow"></span><button
      aria-label="Close"
      disabled={deleting}
      onclick={() => dialog.close()}
    >
      <X size={18} />
    </button>
  </div>
  {#if panel === "Campaign room" || panel === "War Room" || panel === "Mission history"}
    {#key openCount}<Command campaign={c} room={panel} {commit} />{/key}
  {:else if panel === "Credits"}
    <Credits />
  {:else if panel === "Base core"}
    {@const choosing = coreSection === "campaigns" || coreSection === "rename"}
    {@const configuring = coreSection === "settings" || coreSection === "new"}
    {#if baseTitle}<h3 class="baseTitle">{baseTitle}</h3>{/if}
    <button
      class="item"
      aria-label="Select campaign"
      aria-expanded={choosing}
      onclick={() => setSection(choosing ? "" : "campaigns")}
    >
      <Users size={18} /><span class="grow coreChoice">
        Select campaign<em>{c.name}{c.archived ? " · Archived" : ""}</em>
      </span><ChevronDown size={17} />
    </button>
    {#if choosing}
      <div class="corePanel">
        {#if coreSection === "campaigns"}
          <p>
            Campaigns are saved in this browser. Export a backup before
            switching devices or clearing site data.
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
            <button class="primary" onclick={() => setSection("new")}>
              <Plus size={16} />New campaign
            </button>
            <button onclick={() => setSection("rename")}>
              <Pencil size={16} />Rename campaign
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
            <input
              hidden
              type="file"
              accept=".json"
              id="file"
              onchange={(e) => loadFile(e.currentTarget)}
            /><button onclick={() => document.getElementById("file")?.click()}>
              <Upload size={16} />Import campaign
            </button>
          </div>
          <div class="actions">{@render deleteButton()}</div>
          {#if notice}<p role="alert">{notice}</p>{/if}
        {:else if coreSection === "rename"}
          <label>
            Campaign name<input maxlength="64" bind:value={title} />
          </label>
          <div class="actions">
            <button
              class="primary"
              disabled={!title.trim() || title.trim() === c.name}
              onclick={renameCampaign}
            >
              Save name
            </button>
            <button onclick={() => setSection("campaigns")}>Cancel</button>
          </div>
        {/if}
      </div>
    {/if}
    <button
      class="item"
      aria-label="Configure base"
      aria-expanded={configuring}
      onclick={() => setSection(configuring ? "" : "settings")}
    >
      <Settings2 size={18} /><span class="grow coreChoice">
        Configure base
        <em>{["Core game", ...c.packs].join(" + ")}</em>
      </span><ChevronDown size={17} />
    </button>
    {#if configuring}
      <div class="corePanel">
        {#if coreSection === "new"}
          <h3>New campaign</h3>
          <label>
            Campaign name<input maxlength="64" bind:value={title} />
          </label>
        {:else}
          <div class="baseFields">
            <label>
              Base name<input
                maxlength="80"
                placeholder="Joint Xethan Elimination Command"
                bind:value={baseName}
              />
            </label>
            <label>
              Designation<input
                maxlength="10"
                placeholder="JXEC"
                bind:value={designation}
              />
            </label>
          </div>
          <p>
            Shared by all campaigns in this browser. The designation appears
            above HQ.
          </p>
          {#if notice}<p role="alert">{notice}</p>{/if}
        {/if}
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
          <button
            class="primary"
            disabled={coreSection === "new" && !title.trim()}
            onclick={configure}
          >
            {coreSection === "new" ? "Create campaign" : "Save settings"}
          </button>
          {#if coreSection === "new"}
            <button onclick={() => setSection("campaigns")}>Cancel</button>
          {/if}
        </div>
      </div>
    {/if}
    <label>
      <span class="row"><NotebookPen size={16} />Campaign notes</span>
      <textarea
        rows="3"
        maxlength="10000"
        placeholder="Add notes for your next session…"
        bind:value={notes}
        onblur={saveNotes}></textarea>
    </label>
    <button class="item" onclick={exportFile}>
      <Download size={18} /><span class="grow coreChoice">Export save</span>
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
  {:else if panel === "Delete campaign"}
    <p>
      Delete <b>{c.name}</b> from this browser? This removes the base, team, mission
      history and Base Log. Undo cannot restore them.
    </p>
    <button class="link" onclick={exportFile}>
      <Download size={16} />Export backup
    </button>
    <div class="actions">
      <button onclick={() => open("Base core", "campaigns")}>Cancel</button>
      <button class="danger" onclick={() => open("Confirm deletion")}>
        Continue to confirmation
      </button>
    </div>
  {:else if panel === "Confirm deletion"}
    <p>
      Type <b>{c.name}</b> exactly to permanently delete this campaign. Exported backups
      are unaffected.
    </p>
    <label>
      Confirm campaign name<input
        autocomplete="off"
        spellcheck="false"
        autocapitalize="off"
        bind:value={confirmation}
      />
    </label>
    <div class="actions">
      <button
        disabled={deleting}
        onclick={() => open("Base core", "campaigns")}
      >
        Cancel
      </button>
      <button
        class="danger"
        disabled={confirmation !== c.name || deleting || !!error || !!pending}
        onclick={deleteCurrent}
      >
        <Trash2 size={16} />Delete permanently
      </button>
    </div>
    {#if notice || error}<p role="alert">{notice || error}</p>{/if}
  {:else if panel === "Base log"}
    {@const boundary = c.log.findIndex((item) => !item.undo)}
    {@const count = boundary < 0 ? c.log.length : boundary}
    <button disabled={!count} onclick={revert}>
      <Undo2 size={16} />Undo last change
    </button>
    <p aria-live="polite">
      {count
        ? count +
          " " +
          (count === 1 ? "change" : "changes") +
          " available to undo, newest first."
        : "No earlier changes can be undone."}
    </p>
    {#each c.log as item, index}
      {#if index === boundary && index < c.log.length - 1}<p>
          Older entries are view-only. Their previous values were not saved.
        </p>{/if}
      <div class="entry">
        {item.text}<time>{date(item.at)}</time>
      </div>{/each}
  {/if}
</dialog>
