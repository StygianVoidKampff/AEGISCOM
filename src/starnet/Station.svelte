<script lang="ts">
  import { active, cap, type Campaign } from "../base";
  import { simulate } from "./scene";
  import { stationCrew } from "./patrol";
  let {
    campaign,
    surface,
  }: { campaign: Campaign; surface: HTMLCanvasElement } = $props();
  let canvas: HTMLCanvasElement;
  let crew = $derived(stationCrew(campaign));
  $effect(() => {
    const rooms = campaign.rooms.map((r, i) => ({
      level: active(campaign, i),
      damaged: r.damage.slice(0, cap(campaign)).includes(true),
      locked: !r.open,
    }));
    return simulate(canvas, rooms, crew, surface, campaign.next);
  });
</script>

<canvas
  bind:this={canvas}
  width="480"
  height="496"
  aria-label={"Base patrol. " +
    crew
      .map(
        (p) =>
          p.name +
          (p.squad
            ? " (Squad Member)"
            : p.selected
              ? " (Player Character)"
              : ""),
      )
      .join(", ")}
>
</canvas>

<style>
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
    pointer-events: none;
  }
</style>
