# Visual direction for AEGISCOM

[Back to the plan](../README.md)

Aim for a field terminal inside an underground science-fiction command center. Use the cool light, dark surfaces and technical linework of the campaign book as cues. Give AEGISCOM its own silhouette through cutaway rooms connected by a recurring illuminated service corridor. Each upgrade should be readable even with images disabled.

## The base is the home page

The app loads base scenery from `src/assets/base/` and portraits from `src/assets/operatives/core/` and `src/assets/operatives/pack/`. Local PNG originals stay in the ignored `src/assets/originals/` folder. Documentation previews live alongside this file.

Room activity uses the same 1200 × 900 coordinates as the cutaway. Each active level adds another set of effects. Damage reduces the activity along with the room benefit. Reduced motion hides the animated layer and keeps the furnished room visible.

The command deck above the six divisions uses the generated `command.webp` panorama. The left room displays the selected team, and the right room opens the mission log. The eye button replaces division labels with [segmented lights](pipe-levels.png).

## Operative sources

*All images are the property of Dark Horizon Games.*

This credit covers the sourced Operative images. The app uses portrait crops of the publisher’s [core sleeve art](https://imgcdn.gamefound.com/richtextimage/richtext/a4f019ff-1f52-4404-b560-352fb93aa76f.png) and [Operative Pack sleeve art](https://imgcdn.gamefound.com/richtextimage/richtext/e56b1614-f563-429d-a51b-f82747b024bc.png) from the [Gamefound reveal](https://gamefound.com/en/projects/dark-horizon-games/earth-under-siege-flashpoint-reprint-and-nemesis-expansion/updates/6). The artwork is embedded locally for offline play. The base scenery was generated separately.

The [character gallery](https://boardgamegeek.com/thread/2705152/earth-under-siege-flashpoint-character-tile-galler) identifies the core team. Publisher updates cover [Cain and Victoria](https://eusf-relaunch.backerkit.com/hosted_preorders/project_updates?page=6), [Mama Bear and Luna](https://eusf-relaunch.backerkit.com/hosted_preorders/project_updates?page=10), [Ru Ru](https://eusf-relaunch.backerkit.com/hosted_preorders/project_updates?page=11) and [Vector](https://eusf-relaunch.backerkit.com/hosted_preorders/project_updates?page=13). Portrait assignments were matched visually to the characters on the [pack components](https://www.boardgamebliss.com/cdn/shop/files/Operative_expansion_pack_large_7564e579-388e-4416-a1e7-740f36d8b92c.png?crop=center&height=1200&v=1732270285&width=1200).

## Facility

The three lower decks share one central lift, stairways, power lines and walkways. All six rooms stay in the same arrangement on phones. Touch or focus a room and open it for a closer look. The eye control hides labels for an unobstructed view. Keyboard focus still identifies each room.

![Example with a damaged Armory and a locked lab](base-in-progress.png)

## Artwork in the prototype

All three scenery layers are original AI-generated variations derived from the initial concept sheet. They contain no publisher artwork. Keep the 1448 × 1086 PNGs in `src/assets/originals/`. Only the smaller WebP files in `src/assets/base/` ship as scenery.

| Layer | Purpose |
| --- | --- |
| `reserve` | Continuous unfurnished facility, including the shared atrium |
| `cutaway` | Furnished equipment, visible through a mask for each active tier |
| `damaged` | Broken equipment beneath working tiers when a purchased tier is destroyed |

The scene and close-ups use the same coordinates in `src/cutaway.ts`. Keep levels on the same camera and preserve the deck lines at 35%, 63% and 92% of image height. The lift occupies the middle 12% of the width. Each side is 44%. New artwork should preserve these landmarks or update the masks and grid at the same time.

A locked lab is dimmed. Unlocking restores its lighting. Upgrades reveal equipment and advance the level indicators. Damage to an unbuilt tier displays a warning without introducing broken equipment. Purchased tiers that still work remain visible over the damage layer. The art illustrates the condition of a room. The tier list is the precise record of which nodes need repairs.

## Original concept brief

**Shared prompt for original AI imagery**

> Paint a grounded near-future underground facility as a detailed industrial concept illustration. Three-quarter overhead view, graphite structural ribs, cool navy shadows, thin cyan utility lights and a few warm task lamps. Use restrained atmospheric haze and believable human scale. Keep the focal equipment near the center-right and leave the left side quiet. Wide landscape composition. No words, logos, readable screens, game components or recognizable characters.

| Asset | Scene variation |
| --- | --- |
| HQ panorama | A command gallery overlooks three stacked levels of activity around a luminous elevator shaft. |
| Tactical Command | A circular projection table casts pale terrain contours across empty workstations. |
| Med-Bay | Frosted recovery pods flank a bright examination lamp and a wheeled diagnostic console. |
| Armory | Numbered-by-color storage bays, sealed transit cases and a gear checkout counter. |
| Training Room | Movable partitions and floor targets in a modular simulation hall. |
| Psi-Lab | A suspended translucent crystal distorts a violet light grid inside an observation chamber. |
| Weapons Lab | A shielded materials testing chamber viewed through amber glass, with remote instruments at rest. |

## Interface and handoff

- Use deep navy `#0B1524`, slate panels `#17283C`, pale text `#EDF5FF`, cyan progress `#64E3F5` and amber warnings `#FFBF69`. Pair color with symbols and words. Check contrast, large text, reduced motion and touch targets in the mockup.
- Keep the base at 4:3 across screen sizes. Use compressed WebP and keep room names, status and controls accessible even if an illustration fails to load.
- Map stable keys such as `base.medBay` to files in an asset manifest. Record creator, generation prompt or source, usage approval, attribution and replacement status. Leave decorative image alt text empty and put all meaningful information in the interface.
- Keep the source PDFs and full card scans outside the deployed site. Only the sourced portrait crops and original facility artwork ship with the tracker.
