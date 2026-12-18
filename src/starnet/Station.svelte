<script lang="ts">
  import { active, cap, type Campaign } from "../base";
  import { simulate } from "./scene";
  let { campaign }: { campaign: Campaign } = $props();
  let canvas: HTMLCanvasElement;
  $effect(() => {
    const rooms = campaign.rooms.map((r, i) => ({
      level: active(campaign, i),
      damaged: r.damage.slice(0, cap(campaign)).includes(true),
      locked: !r.open,
    }));
    const team = campaign.team.map(({ name, squad }) => ({ name, squad }));
    return simulate(canvas, rooms, team);
  });
</script>

<canvas bind:this={canvas} width="480" height="496" aria-hidden="true"></canvas>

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
