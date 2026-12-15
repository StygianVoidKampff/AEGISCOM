<script lang="ts">
  import { roman } from "./base";
  import type { BaseIdentity } from "./storage";
  let {
    identity,
    level,
    limit,
    activate,
  }: {
    identity: BaseIdentity;
    level: number;
    limit: number;
    activate: () => void;
  } = $props();
  let plate = $derived(identity.designation || identity.name);
  const clamps = [0, 90, 180, 270];
</script>

<button
  class="core"
  class:named={!!plate}
  aria-label={"Base core, HQ level " + roman[level]}
  aria-haspopup="dialog"
  title={identity.name || "Base core · Campaigns, configuration and HQ level"}
  aria-describedby={plate ? "basePlate" : undefined}
  onclick={activate}
>
  <svg viewBox="-80 -80 160 160" aria-hidden="true">
    <defs>
      <linearGradient id="alloy" x1="0" y1="0" x2="0.3" y2="1">
        <stop stop-color="#a0c7ce" /><stop offset=".14" stop-color="#405967" />
        <stop offset=".38" stop-color="#0b1a24" /><stop
          offset=".64"
          stop-color="#374e5d"
        />
        <stop offset=".84" stop-color="#091119" /><stop
          offset="1"
          stop-color="#638697"
        />
      </linearGradient>
      <radialGradient id="plasma">
        <stop stop-color="#05121e" /><stop offset=".58" stop-color="#082337" />
        <stop offset=".82" stop-color="#075b71" /><stop
          offset=".96"
          stop-color="#0cbbc9"
        />
        <stop offset="1" stop-color="#b9feff" />
      </radialGradient>
      <filter id="field" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="3.2" result="halo" />
        <feMerge>
          <feMergeNode in="halo" /><feMergeNode in="halo" /><feMergeNode
            in="SourceGraphic"
          />
        </feMerge>
      </filter>
    </defs>
    <!-- Two bus bars carry power from the lift's rails into the housing. -->
    {#each [1, -1] as side}
      <g transform={"scale(1 " + side + ")"}>
        <path
          d="M-29 37V82H29V37"
          fill="url(#alloy)"
          stroke="#020a11"
          stroke-width="3"
        />
        <path d="M-20 42V82M20 42V82" stroke="#010b10" stroke-width="12" />
        <path
          d="M-20 42V82M20 42V82"
          stroke="#4bf5ff"
          stroke-width="4"
          filter="url(#field)"
        />
        <path
          d="M0 45V81"
          stroke="#73edfc"
          stroke-width="16"
          stroke-dasharray="1 4"
        />
      </g>
    {/each}
    <circle r="66" fill="url(#alloy)" stroke="#020912" stroke-width="4" />
    <circle r="60" fill="#020d15" stroke="#617885" stroke-width="1.5" />
    {#each clamps as a}
      <g transform={"rotate(" + a + ")"}>
        <path
          d="M-17 -68 L-11 -73 H11 L17 -68 L13 -56 L8 -52 H-8 L-13 -56 Z"
          fill="url(#alloy)"
          stroke="#010d15"
          stroke-width="2"
        />
        <path d="M-10 -65 H10" stroke="#000b14" stroke-width="8" />
        <path
          d="M-8 -65 H8"
          stroke="#6efaff"
          stroke-width="3"
          filter="url(#field)"
        />
        <circle cx="44" cy="-44" r="4" fill="#13232c" stroke="#82a4ad" />
        <circle cx="44" cy="-44" r="1.6" fill="#ffc573" />
      </g>
    {/each}
    <!-- SVG circles start at three o'clock. Rotate the first tier to noon. -->
    <g class="level-ring" transform="rotate(-90)" fill="none">
      <circle r="54" stroke="#020912" stroke-width="12" />
      {#each Array(limit) as _, tier}
        {@const sweep = 360 / limit}
        <circle
          class="segment"
          class:powered={tier < level}
          r="54"
          pathLength="360"
          transform={`rotate(${tier * sweep})`}
          stroke-dasharray={`${sweep - 5} 360`}
          stroke-width="8"
          filter={tier < level ? "url(#field)" : undefined}
        />
      {/each}
    </g>
    <circle r="46" fill="url(#plasma)" stroke="#0f5363" stroke-width="4" />
    <g
      stroke-linejoin="round"
      fill="none"
      stroke="#aafcff"
      stroke-width="1.8"
      filter="url(#field)"
    >
      {#each [1, -1] as x}
        <g transform={"scale(" + x + " 1)"}>
          <path
            class="arc"
            d="M16 -43L32 -37L28 -32L44 -19L35 -21L42 -6L34 2L40 5L35 14L38 23L30 26L25 38"
          />
          <path
            class="arc alternate"
            d="M49 -27L40 -20L45 -16L35 -8L43 -3L39 4L46 11L35 20L37 27L20 40L24 47"
          />
        </g>
      {/each}
    </g>
    <g
      fill="#e5ffff"
      text-anchor="middle"
      font-family="Barlow Condensed, sans-serif"
      font-weight="600"
    >
      <text y="-10" font-size="24" letter-spacing="2">HQ</text>
      <text y="27" font-size="43">{roman[level]}</text>
    </g>
  </svg>
  {#if plate}<span id="basePlate" class="designation">{plate}</span>{/if}
</button>

<style>
  .core.named {
    top: clamp(4px, 1cqw, 12px);
    transform: translateX(-50%);
    flex-direction: column;
    gap: 0;
    aspect-ratio: auto;
  }
  .core.named svg {
    height: auto;
  }
  :global(.fullscreen) .core.named {
    top: 1cqh;
  }
  :global(.fullscreen) .designation {
    font-size: clamp(12px, min(2.2cqw, 4cqh), 22px);
  }
  .designation {
    order: -1;
    z-index: 1;
    padding: 2px 8px;
    min-width: 110%;
    max-width: 27cqw;
    width: max-content;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    border: 1px solid #58c7d8;
    border-radius: 3px;
    color: #b8fbff;
    background: linear-gradient(#103442, #03101b);
    box-shadow:
      0 2px 5px #000,
      inset 0 0 6px #62e5ef30;
    text-shadow: 0 0 6px #40dbff99;
    font: 600 clamp(12px, 2.2cqw, 22px) var(--display);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .core {
    position: absolute;
    left: 50%;
    top: 28%;
    transform: translate(-50%, -50%);
    z-index: 2;
    width: clamp(49px, 15.5cqw, 175px);
    aspect-ratio: 1;
    padding: 0;
    border: 0;
    background: none;
    border-radius: 50%;
    filter: drop-shadow(0 2px 4px #000b);
  }
  .core svg {
    width: 100%;
    height: 100%;
    overflow: visible;
    transition: filter 0.25s;
  }
  .core:is(:hover, :focus-visible) svg {
    filter: brightness(1.25) drop-shadow(0 0 5px #2df2ff);
  }
  .core:active svg {
    filter: brightness(1.5);
  }
  .segment {
    stroke: #324959;
    transition: stroke 0.3s;
  }
  .segment.powered {
    stroke: #79fcff;
  }
  .arc {
    animation: charge 3.7s ease-in-out infinite;
  }
  .alternate {
    animation-delay: -1.85s;
  }
  g:nth-child(even) > .arc {
    animation-duration: 4.3s;
  }
  @keyframes charge {
    0%,
    100% {
      opacity: 0.08;
    }
    40% {
      opacity: 0.38;
    }
    52% {
      opacity: 0.95;
    }
    68% {
      opacity: 0.27;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .segment {
      transition: none;
    }
    .arc {
      animation: none;
    }
    .alternate {
      opacity: 0;
    }
  }
</style>
