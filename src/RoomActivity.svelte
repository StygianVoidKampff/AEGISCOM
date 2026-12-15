<script lang="ts">
  let { room, level }: { room: number; level: number } = $props();
  // Coordinates match the full cutaway at 1200 x 900, including the central lift.
  const floors = [
    [0, 315],
    [315, 252],
    [567, 261],
  ];
  const colors = [
    "#44faff",
    "#72ffbf",
    "#ffb342",
    "#42cdff",
    "#eb74ff",
    "#ffac29",
  ];
  const beds = [
    [902, 183, 1],
    [1003, 195, 0.77],
    [1065, 204, 0.59],
    [1101, 211, 0.43],
  ];
  const beacons = [
    [260, 149],
    [287, 198],
    [237, 166],
    [298, 145],
  ];
  const pads = [
    [900, 502, 1],
    [988, 484, 0.68],
    [1054, 481, 0.53],
    [1090, 500, 0.65],
  ];
  const racks = [
    [64, 431, 93],
    [174, 469, 80],
    [254, 447, 68],
    [324, 424, 64],
  ];
  const floor = $derived(floors[Math.floor(room / 2)]);
  const halo = $derived("url(#activity-" + room + ")");
</script>

{#snippet light(x: number, y: number, radius: number)}
  <circle cx={x} cy={y} r={radius} fill={halo} />
{/snippet}
{#snippet ping(x: number, y: number, size: number)}
  <g transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
    {@render light(0, 0, 13)}
    <circle r="3" fill="white" />
    <circle class="ping" r="14" stroke="currentColor" stroke-width="2.5" />
  </g>
{/snippet}
{#snippet orbit(x: number, y: number, rx: number, ry: number, tilt: number)}
  <g transform={"translate(" + x + " " + y + ") rotate(" + tilt + ")"}>
    <ellipse {rx} {ry} stroke="currentColor" opacity=".25" />
    <ellipse
      class="stream"
      {rx}
      {ry}
      pathLength="100"
      stroke="currentColor"
      stroke-width="4"
      stroke-dasharray="10 90"
      opacity=".72"
    />
    <ellipse
      class="stream"
      {rx}
      {ry}
      pathLength="100"
      stroke="white"
      stroke-width="2.4"
      stroke-dasharray="3 97"
    />
  </g>
{/snippet}

<svg
  class="activity"
  aria-hidden="true"
  focusable="false"
  fill="none"
  viewBox={[room % 2 ? 672 : 0, floor[0], 528, floor[1]].join(" ")}
  preserveAspectRatio="none"
  style:color={colors[room]}
  style:--period={5.5 - level * 0.55 + "s"}
>
  <defs>
    <radialGradient id={"activity-" + room}>
      <stop stop-color="white" stop-opacity=".9" />
      <stop offset=".24" stop-color="currentColor" stop-opacity=".75" />
      <stop offset="1" stop-color="currentColor" stop-opacity="0" />
    </radialGradient>
  </defs>
  {#if room === 2}
    <!-- The inventory drone pauses at the ends of the installed racks. -->
    <g transform="translate(77 389)">
      <g
        class="patrol"
        style:--travel={[54, 156, 259, 305][level - 1] + "px"}
        style:--patrol={5 + level * 2 + "s"}
      >
        <g class="hover">
          <path class="beam" d="M-4 6 4 6 24 66 -24 66Z" fill="currentColor" />
          <ellipse cy="66" rx="24" ry="2" fill="currentColor" opacity=".8" />
          <path
            d="M-21 -5H-10L-6 -9H6L10 -5H21V1H10L6 7H-6L-10 1H-21Z"
            fill="#101923"
            stroke="#dbab6f"
            stroke-width="1.5"
          />
          <path d="M-19 2H-12M12 2H19" stroke="#9bfbff" stroke-width="2" />
          <circle r="5" fill="currentColor" /><circle r="2.5" fill="white" />
          {@render light(0, 4, 13)}
        </g>
      </g>
    </g>
  {/if}
  {#each Array(level) as _, i}
    <g class="phase" style:--phase={-(i * 1.47 + room * 0.64) + "s"}>
      {#if room === 0}
        {#if i === 0}
          {@render orbit(269, 182, 80, 24, -12)}
        {:else if i === 1}
          {@render orbit(269, 182, 80, 27, 34)}
        {:else}
          <g transform={i === 2 ? "translate(88 200)" : "translate(374 201)"}>
            <path
              class="sweep"
              d="M0 0v34"
              stroke="currentColor"
              stroke-width="3"
            />
            <path d="M0 31h54" stroke="currentColor" stroke-dasharray="3 4" />
          </g>
        {/if}
        {@render ping(beacons[i][0], beacons[i][1], 0.95)}
      {:else if room === 1}
        {@const bed = beds[i]}
        <g
          transform={"translate(" +
            bed[0] +
            " " +
            bed[1] +
            ") scale(" +
            bed[2] +
            ")"}
        >
          <g class="scanner">
            <path
              d="M-37 0 7 -6 39 -3 -6 4Z"
              stroke="#cffff4"
              stroke-width="2"
              fill="currentColor"
              fill-opacity=".4"
            />
            <ellipse rx="58" ry="11" fill={halo} />
          </g>
          <g transform="translate(-58 42)">
            <path
              class="ecg"
              d="M-15 0H-6L-3 -4 0 6 3 -7 6 0H14"
              stroke="#adffda"
              stroke-width="1.7"
              pathLength="100"
            />
          </g>
        </g>
      {:else if room === 2}
        {@const rack = racks[i]}
        <path
          d={"M" + rack[0] + " " + rack[1] + "l" + rack[2] + " 4"}
          pathLength="100"
          class="inventory"
          stroke="currentColor"
          stroke-width="3"
        />
      {:else if room === 3}
        {@const pad = pads[i]}
        <g
          transform={"translate(" +
            pad[0] +
            " " +
            pad[1] +
            ") scale(" +
            pad[2] +
            ")"}
        >
          <g transform="scale(1 .24)">
            <circle
              class="ping"
              r="40"
              stroke="currentColor"
              stroke-width="4"
            />
          </g>
          <g class="projectionScan">
            <ellipse rx="44" ry="6" fill={halo} />
            <path d="M-28 0H28" stroke="#bafaff" stroke-width="2" />
          </g>
          <g
            class="marker"
            transform="translate(0 -70)"
            stroke="#b6fcff"
            stroke-width="2.5"
          >
            <path d="M-7 -6 0 0 7 -6" />
          </g>
        </g>
      {:else if room === 4}
        {@const tilt = [0, 38, -42, 80][i]}
        {@render orbit(282, 677, 73, 24, tilt)}
        <g transform={"translate(282 736) rotate(" + [0, 9, -10, 4][i] + ")"}>
          {#each [-1, 1] as side}
            <g transform={"scale(" + side + " 1)"}>
              <g
                class="mote"
                style:--drift={24 + i * 10 + "px"}
                style:--delay={side < 0 ? "-2.1s" : "0s"}
              >
                {@render light(0, 0, 12)}
                <path d="M0 -5 2 0 0 5 -2 0Z" fill="#ffedff" />
              </g>
            </g>
          {/each}
        </g>
        {#if i === 0}<g class="breathe">{@render light(282, 681, 63)}</g>{/if}
      {:else}
        {#if i === 0}
          <g class="breathe">{@render light(923, 690, 60)}</g>
          {@render orbit(923, 690, 29, 29, 0)}
        {:else if i === 3}
          {@render orbit(923, 690, 39, 37, 160)}
        {/if}
        <g
          transform={i % 2 === 0
            ? "translate(829 692)"
            : "translate(989 692) scale(-1 1)"}
        >
          <g class="weld">{@render light(0, 0, 27)}</g>
          {#each [0, 1, 2, 3, 4] as k}
            <path
              class="spark"
              pathLength="100"
              stroke={k % 2 ? "#fff5b2" : "#ffaf37"}
              stroke-width={k % 2 ? 1.6 : 2}
              style:--lag={k * 0.067 + "s"}
              d={"M0 0q" +
                (-6 - k * 3) +
                " " +
                (-32 + k * 11) +
                " " +
                (-18 - k * 6) +
                " " +
                (50 - k * 4)}
            />
          {/each}
        </g>
      {/if}
    </g>
  {/each}
</svg>

<style>
  .activity {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: hidden;
    stroke-linecap: round;
    animation: online 0.6s ease-out both;
  }
  .phase {
    --lag: 0s;
  }
  .phase * {
    animation-delay: calc(var(--phase) + var(--lag)) !important;
  }
  .stream {
    animation: stream var(--period) linear infinite;
  }
  .ping {
    animation: ping 3s ease-out infinite;
  }
  .sweep {
    animation: sweep 3.2s ease-in-out infinite alternate;
  }
  .scanner {
    animation: scan var(--period) ease-in-out infinite;
  }
  .ecg {
    stroke-dasharray: 42 58;
    animation: trace 1.55s linear infinite;
  }
  .patrol {
    animation: patrol var(--patrol) ease-in-out infinite alternate;
  }
  .hover {
    animation: hover 2.1s ease-in-out infinite alternate;
  }
  .beam {
    animation: beam 1.8s ease-in-out infinite alternate;
  }
  .inventory {
    stroke-dasharray: 12 88;
    animation: trace 3.4s linear infinite;
  }
  .projectionScan {
    animation: project var(--period) ease-out infinite;
  }
  .marker {
    animation: breathe 2.5s ease-in-out infinite alternate;
  }
  .mote {
    --lag: var(--delay);
    animation: rise var(--period) linear infinite;
  }
  .breathe {
    animation: breathe 2.4s ease-in-out infinite alternate;
  }
  .weld {
    animation: weld var(--period) ease-in-out infinite;
  }
  .spark {
    stroke-dasharray: 7 110;
    animation: fall var(--period) linear infinite;
  }
  @keyframes online {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  @keyframes stream {
    to {
      stroke-dashoffset: -100;
    }
  }
  @keyframes ping {
    0% {
      transform: scale(0.15);
      opacity: 0;
    }
    15% {
      opacity: 1;
    }
    75%,
    100% {
      transform: scale(1.35);
      opacity: 0;
    }
  }
  @keyframes sweep {
    to {
      transform: translateX(54px);
    }
  }
  @keyframes scan {
    0%,
    100% {
      opacity: 0;
    }
    10%,
    80% {
      opacity: 0.94;
    }
    65%,
    100% {
      transform: translateY(65px);
    }
    88% {
      opacity: 0;
    }
  }
  @keyframes trace {
    to {
      stroke-dashoffset: -100;
    }
  }
  @keyframes patrol {
    0%,
    8% {
      transform: translateX(0);
    }
    92%,
    100% {
      transform: translateX(var(--travel));
    }
  }
  @keyframes hover {
    from {
      transform: translateY(-4px);
    }
    to {
      transform: translateY(5px);
    }
  }
  @keyframes beam {
    from {
      opacity: 0.08;
    }
    to {
      opacity: 0.35;
    }
  }
  @keyframes project {
    0% {
      opacity: 0;
    }
    12%,
    33% {
      opacity: 0.9;
    }
    49%,
    100% {
      opacity: 0;
      transform: translateY(-62px);
    }
  }
  @keyframes rise {
    0% {
      opacity: 0;
    }
    15% {
      opacity: 1;
    }
    58% {
      transform: translate(var(--drift), -78px);
      opacity: 0.96;
    }
    100% {
      transform: translate(18px, -136px);
      opacity: 0;
    }
  }
  @keyframes breathe {
    from {
      opacity: 0.14;
    }
    to {
      opacity: 0.93;
    }
  }
  @keyframes weld {
    0%,
    19%,
    100% {
      opacity: 0;
    }
    6% {
      opacity: 1;
    }
  }
  @keyframes fall {
    0% {
      stroke-dashoffset: 7;
      opacity: 0;
    }
    4% {
      opacity: 1;
    }
    12% {
      stroke-dashoffset: -37;
      opacity: 0.95;
    }
    22%,
    100% {
      stroke-dashoffset: -100;
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .activity,
    .activity * {
      display: none;
      animation: none;
    }
  }
</style>
