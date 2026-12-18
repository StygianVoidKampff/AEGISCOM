# AEGISCOM

## Enhance!! · 8-bit base

Select **Enhance!!** beside the eye to switch between the illustrated base and its 8-bit counterpart. On a phone or in fullscreen, use the blocks icon. Hide the room labels with the eye to see more of the crew. In the VS Code preview you can also open [the station directly](http://127.0.0.1:15173/?view=station) after pressing F5.

All six core Operatives patrol the base. Enable the Operative Pack to add six more. Custom Operatives join when assigned to the team. Look for gold nameplates and a glow around your current team. Squad Members also wear gold armor and carry an **S** on their nameplate.

Follow the lift up to street level. Two scouts slip between barricades and cloak under a drone’s searchlight while a third Operative fires at aliens emerging from a portal. The crew rotates between surface duty and the underground decks. Gold markers identify the current team on the street.

Upgrades power equipment and bring in staff. Damage sparks, inactive rooms close their shutters, and the lift visits decks with active rooms. The animation runs locally and makes no changes to your campaign. Room buttons still edit your real save.

![The 8-bit base with Operatives fighting above the command deck](docs/pixel-station.png)

The experiment uses the [StarNet scene compositor](https://github.com/androoAGI/starnet/blob/9e6b45c9d78dc24815656131853732ffc798b7ee/frontend/app/worldrenderer.js) by Andrew Sims. The [vendored file](src/starnet/worldrenderer.js) changes the export to an ES module and retains the [MIT license](src/starnet/LICENSE). AEGISCOM supplies the original pixel scenery, equipment, crew sprites and patrol logic in [scene.ts](src/starnet/scene.ts). StarNet's desktop backend, model providers and agent tools are excluded. The station works offline and respects reduced motion.

## Campaign tracker

AEGISCOM is an unofficial, browser-based campaign tracker for *Earth Under Siege: Flashpoint*. It turns the Base Record Sheet into an interactive view of your underground headquarters. As your team builds, upgrades and repairs rooms, the base changes to show what’s operational and which benefits you can use.

Before a session, open the War Room to pick your next mission or a Special Op you’ve discovered. Choose your Operatives and mark each as a Player Character or Squad Member. After the mission, record the date, outcome and newly discovered Special Ops. Next time you play, the mission history and Base Log show where your group left off.

One person can keep the record for the whole table. Campaigns are saved in that browser, with no account required. Export a backup to move a campaign to another device or hand it off to another player.

## License and credits

*Earth Under Siege: Flashpoint* and the game material reproduced here, including the [Operative artwork](https://gamefound.com/en/projects/dark-horizon-games/earth-under-siege-flashpoint-reprint-and-nemesis-expansion/updates/6), are © Dark Horizon Games. All rights reserved. AEGISCOM is a fan project unaffiliated with the publisher.

The [MIT License](LICENSE) covers only AEGISCOM’s original software and documentation. Third-party artwork, fonts and dependencies remain subject to their respective owners’ terms. See [artwork sources](docs/art-direction.md) for attribution.

Edit [src/Credits.svelte](src/Credits.svelte) to change the in-app credits.

## Run the container

The [container workflow](.github/workflows/container.yml) tests and publishes the Linux x86-64 image from `main` on pushes, on manual runs from `main`, and nightly at 09:23 UTC (02:23 MST or 03:23 MDT). A successful run publishes `ghcr.io/stygianvoidkampff/aegiscom:latest` and a matching `sha-<short commit>` tag. For an exact build, pin its image digest.

With Docker Compose installed, run these commands from the repository to start or update the app.

```sh
docker compose -f compose.published.yaml pull
docker compose -f compose.published.yaml up -d
```

Open [AEGISCOM on localhost](http://127.0.0.1:4177/). The default port is bound to this computer only. Campaigns live in the browser, so the container needs no data volume. Keep the same browser, host and port to retain access to your saves. Export and import to move a campaign from GitHub Pages or the standalone file.

If the package is private, sign in to GHCR with a GitHub account that has package access before pulling. To build locally without registry access, run `docker build -t aegiscom:local .` followed by `docker run --rm -p 127.0.0.1:4177:8080 aegiscom:local`.

## Editing in VS Code

Open the AEGISCOM folder in VS Code. On a fresh checkout, install Node 24 and run `npm ci` once in the integrated terminal.

- **F5** starts AEGISCOM in VS Code’s integrated browser. Save changes in `src/` to see them in the preview.
- **Shift+F5** stops the preview server.
- **Ctrl+Shift+B** checks the code and rebuilds `AEGISCOM.html` and `dist/`. Refresh any open copy of the standalone file after the build finishes.

The preview at `http://127.0.0.1:15173/` stores campaigns separately from the standalone file and GitHub Pages. Use export and import to bring a campaign into the preview.

## Getting started

On your first visit, select **Configure your base** (**Set up HQ** on smaller screens) beneath the glowing HQ core. The tip opens the base settings directly. You can dismiss it with **×** and select the core at any time. **Select campaign** and **Configure base** expand inside the same Base core dialog.

Open the generated `AEGISCOM.html` in a current desktop browser. A new base opens immediately. Select **Base core → Configure base** to select packs, then choose a room to record a change. Use **Base core → Select campaign** to create another save or import a backup. Use **Select campaign → Rename campaign** to edit the active name. Campaign notes are always editable in **Base core** and save when you leave the field. Imports keep their name unless it already exists in this browser, in which case a numbered copy is created. Export regularly, especially before moving the file or switching to the hosted version. Browser storage for local files varies by browser.

The home page shows one continuous cutaway. Select a division to show controls directly over its label. Use the open padlock to unlock a lab, the hammer to build Level I and the double arrows to upgrade. The cracked shield damages the highest intact tier. Expand **Upgrade path** for each stage and its benefits. Select a damaged tier's wrench to spend a mission reward on repairs. Med-Bay and Armory benefits depend on the active room level. Armory stores four cards per level and allows each member to carry one retained card per level. **Undo** reverses the most recent change to that room, including after reloading. Up to 20 changes per room are saved starting with this version. Tap outside or press Escape to dismiss the controls. The eye button hides and restores the labels without changing the campaign. Upgrades reveal equipment, damage can disable it and repairs restore it. A fresh campaign starts with Tactical Command I. The example below shows all six divisions at Level IV with World Killer enabled.

![Fully developed underground base](docs/base-preview.png)

## Command deck

Under **Base core → Configure base**, enter an optional base name and short designation, such as *Joint Xethan Elimination Command* and **JXEC**. The designation appears above the HQ core. If you leave it blank, the plate shows the base name instead. Open the core to see the full name.

All campaigns in this browser on this site share the same base identity. Campaign exports and imports leave it unchanged. Expansion choices, notes and progress stay with each campaign.

Select the illuminated **Base core** at the top of the lift to switch campaigns, configure the base or set your HQ level. The core displays the current HQ tier even with labels hidden. The outer ring lights clockwise from 12 o’clock, one segment per HQ level. The core game uses thirds and World Killer uses quarters. Electrical arcs respect reduced motion settings.

Use the expand button in the header to enter fullscreen. The top-right eye toggles room labels beside the exit button. If the browser blocks native fullscreen, the same layout works inside the tab. In normal view, open **Base log** and choose **Undo last change** repeatedly to work backward through the campaign. There is no fixed step limit for new changes. Earlier entries without saved values remain view-only. Room Undo still affects only one room. Open **Base core** in either view to access **Campaign notes** or **Export save**. Active benefits appear on the room labels.

- The **Campaign room** on the upper left holds up to four selected Operatives. Enable **Configure base → Operative Pack** for the six additional characters. Click to add or remove an Operative. Double-click a portrait to switch between Player Character and Squad Member (gold S), or use the role buttons below the roster. Choose Save team to apply edits. Double-clicking a portrait directly on the base saves the role immediately.
- Each mission remembers its own lineup and roles. A new mission starts with the current team. Returning to a mission restores its last lineup. Each recorded attempt keeps its own snapshot. Older saves treat unmarked Operatives as Player Characters.
- The **War Room** projects the current mission onto the map. Select the map to choose a mission, or open the filing cabinet on its right to review mission history. In Debrief, set **Mission date** (defaults to today in your local time zone), then expand **Special Ops discovered** and check the cards drawn during the mission. Add an expansion Op by name if needed. Recording success or failure saves those discoveries with the attempt. Only discovered, unfinished Special Ops can be selected. Failed Ops remain available until completed. Choose a title or enter a custom name. Recording an outcome adds a dated history entry with the selected team and optional notes. A failed mission remains selected for a retry. Selecting a Special Op while a story mission is pending preserves that mission for the return trip. The group still decides story branches, timing consequences and rewards.
- Existing version 1 saves load with empty histories and teams when those fields are missing. Export a backup before changing devices or browser profiles.

[Fullscreen preview](docs/fullscreen.png) · [Operative gallery](docs/operatives.png) · [Artwork and sources](docs/art-direction.md)

Individual upgrade records, automatic mission setup and guided debriefs remain future work.

For development use Node 24, `npm ci` and `npm run dev`. Run `npm run build` to type-check and create both the Pages site and portable HTML. For browser tests run `npx playwright install chromium --only-shell` once, then `npm test` after building. Select GitHub Actions as the repository's Pages source. The workflow publishes the static build on pushes to main or manual dispatch.

[Campaign research and page references](docs/campaign-research.md) · [Visual direction and image briefs](docs/art-direction.md)

## Home page · The evolving base

The base itself is the main page. Opening a campaign brings players straight into their facility. Each division is an interactive room that changes as the team builds it. Select the room to inspect benefits or record an upgrade, then see the change in place. Keep rooms in stable positions so players can recognize their base between sessions.

For example, the Armory starts as an empty bay. Each upgrade fills another equipment rack. Damage to an upgraded tier darkens its rack, and repair brings it back online. Damage to an unbuilt tier marks the empty bay without adding equipment. Drive the scene from the saved sheet so undo, reload and campaign switching always restore the correct appearance.

## Configure Base · Expansions

Each campaign starts with the core game. During setup or later from **Configure Base → Expansions**, select any combination of expansions and Operative packs. Include **Add by name** so players can track new or unlisted releases immediately. Save these choices with the campaign and include them in exports.

Show what each selection changes before applying it. World Killer makes Level IV available to earn. It grants no automatic upgrades. Other packs can contribute rooms, artwork, rules, Operatives, missions or Special Ops independently. Label unverified content **Manual tracking** and allow notes and custom entries until its rules and catalog are verified.

If disabling a pack affects existing progress, preview the affected records and ask before applying. Preserve those records and restore them on reactivation. Test with two campaigns using different packs, including a custom pack, and verify that a save still works after export and import.

## First mockup

Start on the Base Record Sheet for the last open campaign. A first-time visitor can start a campaign, enter an existing paper sheet, or try disposable sample data. Keep the sheet's familiar pairings on a wide screen and read across each row on a phone. Give each division an effect summary so players can use it without opening a detail panel.

The following sketch shows the information each room needs to display. In the visual mockup, place these labels alongside the rooms in a connected base cutaway. Later features are shown for context.

```text
AEGISCOM      North Star ▾    [Configure Base]    Saved locally
Base          Operatives         Missions   Special Ops

HQ  I ✓   II ✓   III ○   IV —              [Record HQ changes]

Tactical Command   ✓ ✓ ○ —       Med-Bay          ✓ ○ × —
Strategy II                      5+ to treat one wound

Armory             ✓ ○ ○ —       Training Room    ○ ○ ○ —
4 retained · 1 per member         No training cards

Psi-Lab            Locked        Weapons Lab      Locked

✓ upgraded    ○ unbuilt    × destroyed    — unavailable
Last change   Med-Bay III destroyed                  [Undo]
```

Select a division to see its four benefits and the reason each unavailable action is blocked. Offer an explicit upgrade, unlock, damage or repair action with a preview of the effect. Keep corrections separate from ordinary play. For example, entering a paper campaign should not require replaying past missions or inventing a reward history.

## Delivery order

| Milestone | What players can do | Acceptance check |
| --- | --- | --- |
| 1 · Base mockup | Show the same base at campaign start, after upgrades and after damage. Try all six divisions and configure multiple expansions together. | Enable World Killer alongside a custom pack and check Level IV eligibility. Upgrade, damage and repair a room. Verify artwork and benefits together on a phone and with keyboard alone. |
| 2 · Playable sheet | Create, rename, switch and archive campaigns. Record HQ rewards and base changes manually, see calculated benefits and rule warnings, undo mistakes, save and transfer records. | Save two campaigns, reload, repair a previously upgraded node and restore an exported campaign in another browser. The other save stays unchanged. |
| 3 · Mission journal and Special Ops | Record attempts, outcomes, participants, brief notes, branch choices, cards drawn and the next selection. Show a timeline of actual play with optional future details hidden. | Fail and retry a mission, complete two Special Ops in sequence and return to the same pending story choice. Test a forced mission with a pending consequence. |
| 4 · Operatives and upgrades | Maintain the full roster per campaign. View each agent's assignments, Tactics changes, action tokens, gear, wounds and status. Link changes to the mission that earned them. | Replace a retired Operative, preserve their record and award the replacement the correct upgrade count. Check Squad Member differences. |
| 5 · Optional Commander’s Debrief | The commander guides the group through the debrief and HQ phase. Preview changes before committing. | Resume a partially entered HQ phase after refresh. Confirming twice cannot award the same upgrade twice. |

Milestones 1–2 are the first release scope. Keep dice, physical decks and combat at the table. Support free entry before automating card catalogs or expansion paths.

## Future idea · Commander’s Debrief

Keep manual recording as the default. After a successful mission, offer **Begin Commander’s Debrief** from the base. The commander summarizes the recorded outcome, then guides the group through rewards, consequences, wounds, Data tokens and the next mission choice. Highlight the relevant room or roster entry as each decision comes up.

For example, after Mission 1 the commander might say, “Good work, team. We’ve earned one base upgrade. Which division gets it?” Let the recorder select a room directly on the base and preview its new benefit. The group makes the decisions and can return to manual recording at any time.

## Future idea · Mission briefing and setup

In the tracker, players can record their next mission or Special Op by name or ID. Later, selecting the mission to run could open its briefing and setup instructions, including the map layout, required components and any campaign-specific adjustments. Keep future branches and debriefing details hidden until needed.

Opening the briefing should leave campaign progress unchanged. Record an attempt only when the group starts play. Let players return directly to their campaign at any point. Use book and page references until scenario text and maps are cleared for public use.

## Future idea · Shared base

Let multiple players access the same campaign base from their own devices. Decide later whether teammates can view only or also edit, and how to synchronize changes. Preserve existing local campaigns when adding shared access.

[Future session sharing and BoardGameGeek integration](docs/session-sharing.md)

## Deleting a campaign

Select the campaign first. In **Base core**, open **Select campaign**, then choose **Delete campaign**. Export a backup if needed, continue to confirmation, type the saved name exactly and choose **Delete permanently**. This removes the campaign and its history from this browser. Undo cannot recover it. The app opens another active campaign or starts a fresh one if none remain.

## Hosting and saves

- **Public static site.** Svelte, TypeScript and Vite compile to static files with relative asset paths. Publish only `dist/` through GitHub Actions. Keep the local PDFs outside Git and the published artifact.
- **First release · One recorder per campaign.** One person keeps the group's campaign up to date. They can hand it off by exporting a save for the next recorder to import. Anyone with the public URL can use the app. Saves belong to the current browser profile and origin. A second device, another browser or a new domain will not see them automatically. Clearing site data or ending private browsing can erase progress. No accounts, server database or live sharing in the first release.
- **Portable saves from day one of real play.** Each campaign and its Base Log are saved together in IndexedDB. Older localStorage saves are copied on first use and left intact. Each reversible entry stores previous values for changed fields. A debrief undo also removes the latest attempt and its discoveries. Backups include this history. Save after each confirmed change, display success only after the write succeeds, and retain the draft with an export option on failure. Warn on stale edits from another tab. Offer a dated JSON download at session end.
- **Import safely.** Validate version, IDs, types and state before writing. Migrate older formats on a copy, reject unknown newer versions clearly and default to importing as a new campaign. Preview the name, date and last mission. Never silently overwrite progress. Test malformed files, blocked storage and quota failures.

## What belongs in a save

| Record | Stored information |
| --- | --- |
| Campaign | Stable ID, name, rules version, enabled content, revision, last edit, current phase, notes and status |
| Base | HQ level, lab unlocks, separate upgraded and destroyed flags per node, retained gear and change history. Derive capacity and available tiers. |
| Journal | Ordered attempt IDs, mission type and string ID such as `2a`, team IDs, outcome, rewards, consequences, outstanding story options and chosen next mission |
| Special Op draw | Unique draw ID, card label, linked scenario, source attempt, timing reminder, selection and completion history |
| Roster | Stable person ID, name, class, role by deployment, availability, upgrade history, wounds and gear assignments |

Keep static rules and artwork outside saves. A campaign should survive a new illustration, a renamed catalog entry or the addition of an expansion.

Give each pack a stable ID and use it alongside local content IDs so two packs can both have a mission 1. Preserve custom pack names and entries in the save even when a receiving browser has no matching catalog.

Platform references include [GitHub Pages hosting](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) and [MDN on localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).
