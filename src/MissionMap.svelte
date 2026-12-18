<script lang="ts">
  import { missionMap } from "./maps";
  import { Maximize2, X } from "@lucide/svelte";

  let { title }: { title: string } = $props();
  let map = $derived(missionMap(title));
  let expanded = $state(matchMedia("(min-width: 900px)").matches);
  let viewer = $state<HTMLDialogElement>();
  let zoom = $state(false);
  let name = $derived(`page-${map?.page}.webp`);
  let src = $derived(
    document.getElementById(name)?.textContent || "./maps/" + name,
  );
</script>

{#if map}
  <details bind:open={expanded}>
    <summary>Mission map &middot; {map.total} tiles</summary>
    {#if expanded}
      <button
        class="preview"
        aria-label="Enlarge mission map"
        onclick={() => {
          zoom = false;
          viewer?.showModal();
        }}
      >
        <img {src} alt={title + " map"} />
        <Maximize2 size={18} />
      </button>
      <ul aria-label="Map tiles">
        {#each map.counts as [tile, count]}
          <li>{count > 1 ? `${tile} × ${count}` : tile}</li>
        {/each}
      </ul>
      <p>
        Campaign Book v1.5 &middot; p. {map.page}. Hallway IDs can vary if the
        shape, art and orientation match.
      </p>
      <dialog bind:this={viewer} aria-label="Mission map">
        <div class="mapTitle">
          <strong>{title}</strong>
          <button onclick={() => viewer?.close()} aria-label="Close map">
            <X size={20} />
          </button>
        </div>
        <div>
          <button
            class="sheet"
            class:zoom
            aria-label={zoom ? "Fit map" : "Zoom in"}
            onclick={() => (zoom = !zoom)}
          >
            <img {src} alt={title + " setup diagram"} />
          </button>
        </div>
      </dialog>
    {/if}
  </details>
{/if}

<style>
  details {
    margin: 18px 0;
  }
  @media (min-width: 900px) {
    details {
      margin: 0;
    }
    .preview img {
      max-height: 54dvh;
    }
  }
  summary {
    color: var(--cyan);
    cursor: pointer;
  }
  .preview,
  .sheet {
    width: 100%;
    background: #081521;
    padding: 0;
    cursor: zoom-in;
  }
  .preview {
    margin-top: 10px;
    position: relative;
  }
  .preview :global(svg) {
    position: absolute;
    bottom: 6px;
    right: 6px;
    padding: 4px;
    box-sizing: content-box;
    background: #081521de;
    color: var(--cyan);
  }
  img {
    width: 100%;
    display: block;
    object-fit: contain;
  }
  ul {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    list-style: none;
    padding: 0;
    margin: 12px 0 6px;
  }
  li {
    padding: 3px 8px;
    font-weight: 600;
    color: #d2edf5;
    background: #142e40;
    border: 1px solid #345466;
    border-radius: 3px;
  }
  p {
    font-size: 13px;
    color: var(--muted);
    margin: 0;
  }
  dialog {
    padding: 8px;
    width: min(96vw, 1400px);
    max-height: 96dvh;
    overflow: hidden;
  }
  .mapTitle {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 6px;
  }
  div:not(.mapTitle) {
    max-height: calc(95dvh - 90px);
    overflow: auto;
  }
  .sheet {
    border: 0;
  }
  .sheet:not(.zoom) img {
    max-height: calc(95dvh - 90px);
  }
  .zoom {
    cursor: zoom-out;
    width: max(1200px, 170%);
  }
</style>
