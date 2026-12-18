# AEGISCOM

![Fully developed underground base](docs/base-preview.png)

AEGISCOM is an unofficial, browser-based campaign tracker for *Earth Under Siege: Flashpoint*. It turns the Base Record Sheet into an interactive view of your underground headquarters. As your team builds, upgrades and repairs rooms, the base changes to show what’s operational and which benefits you can use.

Before a session, open the War Room to pick your next mission or a Special Op you’ve discovered. Choose your Operatives and mark each as a Player Character or Squad Member. After the mission, record the date, outcome and newly discovered Special Ops. Next time you play, the mission history and Base Log show where your group left off.

One person can keep the record for the whole table. Campaigns are saved in that browser, with no account required. Export a backup to move a campaign to another device or hand it off to another player.

## Enhance!! · 8-bit base

Select **Enhance!!** beside the eye to switch between the illustrated base and its 8-bit counterpart. The fight for humanity has never been so vibrant.

![The 8-bit base with Operatives fighting above the command deck](docs/pixel-station.png)

## License and credits

*Earth Under Siege: Flashpoint* and the game material reproduced here, including the [Operative artwork](https://gamefound.com/en/projects/dark-horizon-games/earth-under-siege-flashpoint-reprint-and-nemesis-expansion/updates/6), are © Dark Horizon Games. All rights reserved. AEGISCOM is a fan project unaffiliated with the publisher.

The [MIT License](LICENSE) covers only AEGISCOM’s original software and documentation. Third-party artwork, fonts and dependencies remain subject to their respective owners’ terms. See [artwork sources](docs/art-direction.md) for attribution.

The Enhance! experiment uses the [StarNet scene compositor](https://github.com/androoAGI/starnet/blob/9e6b45c9d78dc24815656131853732ffc798b7ee/frontend/app/worldrenderer.js) by Andrew Sims. The [vendored file](src/starnet/worldrenderer.js) changes the export to an ES module and retains the [MIT license](src/starnet/LICENSE). AEGISCOM supplies the original pixel scenery, equipment, crew sprites and patrol logic in [scene.ts](src/starnet/scene.ts). StarNet's desktop backend, model providers and agent tools are excluded. The station works offline and respects reduced motion.

Edit [src/Credits.svelte](src/Credits.svelte) to change the in-app credits.

## Quickstart
Easiest is to use the GitHub pages version that stores everything within your own browser.  [Launch AEGISCOM](https://stygianvoidkampff.github.io/AEGISCOM/)

## Getting started - Configure your Base

The base itself is the main page. Opening a campaign brings players straight into their facility. Each division is an interactive room that changes as the team builds it. Select the room to inspect benefits or record an upgrade, then see the change in place. Keep rooms in stable positions so players can recognize their base between sessions.

For example, the Armory starts as an empty bay. Each upgrade fills another equipment rack. Damage to an upgraded tier darkens its rack, and repair brings it back online. Damage to an unbuilt tier marks the empty bay without adding equipment. Drive the scene from the saved sheet so undo, reload and campaign switching always restore the correct appearance.
On your first visit, select **Configure your base** (**Set up HQ** on smaller screens) beneath the glowing HQ core. The tip opens the base settings directly. You can dismiss it with **×** and select the core at any time. **Select campaign** and **Configure base** expand inside the same Base core dialog.

Open the generated `AEGISCOM.html` in a current desktop browser. A new base opens immediately. Select **Base core → Configure base** to select packs, then choose a room to record a change. Use **Base core → Select campaign** to create another save or import a backup. Use **Select campaign → Rename campaign** to edit the active name. Campaign notes are always editable in **Base core** and save when you leave the field. Imports keep their name unless it already exists in this browser, in which case a numbered copy is created. Export regularly, especially before moving the file or switching to the hosted version. Browser storage for local files varies by browser.

The home page shows one continuous cutaway. Select a division to show controls directly over its label. Use the open padlock to unlock a lab, the hammer to build Level I and the double arrows to upgrade. The cracked shield damages the highest intact tier. Expand **Upgrade path** for each stage and its benefits. Select a damaged tier's wrench to spend a mission reward on repairs. Med-Bay and Armory benefits depend on the active room level. Armory stores four cards per level and allows each member to carry one retained card per level. **Undo** reverses the most recent change to that room, including after reloading. Up to 20 changes per room are saved starting with this version. Tap outside or press Escape to dismiss the controls. The eye button hides and restores the labels without changing the campaign. Upgrades reveal equipment, damage can disable it and repairs restore it. A fresh campaign starts with Tactical Command I. The example below shows all six divisions at Level IV with World Killer enabled.

### Expansions

Each campaign starts with the core game. During setup or later from **Configure Base → Expansions**, select any combination of expansions and Operative packs. Include **Add by name** so players can track new or unlisted releases immediately. Save these choices with the campaign and include them in exports.

Show what each selection changes before applying it. World Killer makes Level IV available to earn. It grants no automatic upgrades. Other packs can contribute rooms, artwork, rules, Operatives, missions or Special Ops independently. Label unverified content **Manual tracking** and allow notes and custom entries until its rules and catalog are verified.

If disabling a pack affects existing progress, preview the affected records and ask before applying. Preserve those records and restore them on reactivation. Test with two campaigns using different packs, including a custom pack, and verify that a save still works after export and import.


### Command deck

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

[Campaign research and page references](docs/campaign-research.md) · [Visual direction and image briefs](docs/art-direction.md)

### Deleting a campaign

Select the campaign first. In **Base core**, open **Select campaign**, then choose **Delete campaign**. Export a backup if needed, continue to confirmation, type the saved name exactly and choose **Delete permanently**. This removes the campaign and its history from this browser. Undo cannot recover it. The app opens another active campaign or starts a fresh one if none remain.

## [Future Plans](docs/future.md)


## Advanced Setup/Configuration
### Docker Run 
No repository checkout or database setup is required just the container

### Latest Build

```bash
docker run -d --name aegiscom -p 4177:8080 ghcr.io/stygianvoidkampff/aegiscom:latest
```

### Specific Build

```bash
docker run -d --name aegiscom -p 4177:8080 ghcr.io/stygianvoidkampff/aegiscom:sha-2d7e86c
```
Replace `sha-2d7e86c` with your preferred tag from the [Container Registry](https://github.com/users/StygianVoidKampff/packages/container/package/aegiscom).

Once running, open [http://localhost:4177](http://localhost:4177).

Campaign data is stored in your browser. No persistent Docker volumes are required.

### Updating to the Latest Build

```bash
docker pull ghcr.io/stygianvoidkampff/aegiscom:latest
docker stop aegiscom
docker rm aegiscom
docker run -d --name aegiscom -p 4177:8080 ghcr.io/stygianvoidkampff/aegiscom:latest
```

### Build Environment & Schedule

The [container workflow](.github/workflows/container.yml) automatically tests and publishes Linux x86-64 images on every push to `main` and nightly at 09:23 UTC. Manual builds are also supported.

Each successful build publishes two tags:

- `latest` — the most recent successful build.
- `sha-<short commit>` — a build associated with a specific commit.

For a completely reproducible deployment, pin the image digest.

## Running/Editing in VS Code

Open the AEGISCOM folder in VS Code. On a fresh checkout, install Node 24 and run `npm ci` once in the integrated terminal.

- **F5** starts AEGISCOM in VS Code’s integrated browser. Save changes in `src/` to see them in the preview.
- **Shift+F5** stops the preview server.
- **Ctrl+Shift+B** checks the code and rebuilds `AEGISCOM.html` and `dist/`. Refresh any open copy of the standalone file after the build finishes.

The preview at `http://127.0.0.1:15173/` stores campaigns separately from the standalone file and GitHub Pages. Use export and import to bring a campaign into the preview.

### App Deployment Notes

Generally it's just easier to use docker but if you need to get specific, for development use Node 24, `npm ci` and `npm run dev`. Run `npm run build` to type-check and create both the Pages site and portable HTML. For browser tests run `npx playwright install chromium --only-shell` once, then `npm test` after building. Select GitHub Actions as the repository's Pages source. The workflow publishes the static build on pushes to main or manual dispatch.

## Hosting and saves

- **Public static site.** Svelte, TypeScript and Vite compile to static files with relative asset paths. Publish only `dist/` through GitHub Actions. Keep the local PDFs outside Git and the published artifact.
- **First release · One recorder per campaign.** One person keeps the group's campaign up to date. They can hand it off by exporting a save for the next recorder to import. Anyone with the public URL can use the app. Saves belong to the current browser profile and origin. A second device, another browser or a new domain will not see them automatically. Clearing site data or ending private browsing can erase progress. No accounts, server database or live sharing in the first release.
- **Portable saves from day one of real play.** Each campaign and its Base Log are saved together in IndexedDB. Older localStorage saves are copied on first use and left intact. Each reversible entry stores previous values for changed fields. A debrief undo also removes the latest attempt and its discoveries. Backups include this history. Save after each confirmed change, display success only after the write succeeds, and retain the draft with an export option on failure. Warn on stale edits from another tab. Offer a dated JSON download at session end.
- **Import safely.** Validate version, IDs, types and state before writing. Migrate older formats on a copy, reject unknown newer versions clearly and default to importing as a new campaign. Preview the name, date and last mission. Never silently overwrite progress. Test malformed files, blocked storage and quota failures.

### What belongs in a save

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
