# AEGISCOM

Working name for an unofficial *Earth Under Siege: Flashpoint* campaign companion. **First playable prototype · 13 December 2026.**

## Try the prototype

Open the generated `AEGISCOM.html` in a current desktop browser. A new base opens immediately. Select **Base core → Configure base** to name it and select packs, then choose a room to record a change. Use **Base core → Select campaign** to create another save or import a backup. Export regularly, especially before moving the file or switching to the hosted version. Browser storage for local files varies by browser.

The home page shows one continuous cutaway. Select any room for a close-up and its benefits. The eye button hides and restores the labels without changing the campaign. Upgrades reveal equipment, damage can disable it and repairs restore it. A fresh campaign starts with Tactical Command I. The example below shows all six divisions at Level IV with World Killer enabled.

![Fully developed underground base](docs/base-preview.png)

## Command deck

Select the illuminated **Base core** at the top of the lift to switch campaigns, configure the base or set your HQ level. The core displays the current HQ tier even with labels hidden. The outer ring lights clockwise from 12 o’clock, one segment per HQ level. The core game uses thirds and World Killer uses quarters. Electrical arcs respect reduced motion settings.

Use the expand button in the header to enter fullscreen. The top-right eye toggles room labels beside the exit button. If the browser blocks native fullscreen, the same layout works inside the tab. In normal view, open Base log in the toolbar for recent changes and Undo. Open **Base core → Campaign notes** in either view. Active benefits appear on the room labels.

- The **Campaign room** on the upper left holds up to four selected Operatives. Enable **Configure base → Operative Pack** for the six additional characters. Click to add or remove an Operative. Double-click a portrait to switch between Player Character and Squad Member (gold S), or use the role buttons below the roster. Choose Save team to apply edits. Double-clicking a portrait directly on the base saves the role immediately.
- Each mission remembers its own lineup and roles. A new mission starts with the current team. Returning to a mission restores its last lineup. Each recorded attempt keeps its own snapshot. Older saves treat unmarked Operatives as Player Characters.
- The **Ops room** projects the current mission onto the map. Select the map to choose a mission or Special Op, or open the filing cabinet on its right to review mission history. Choose a title or enter a custom name. Recording an outcome adds a dated history entry with the selected team and optional notes. A failed mission remains selected for a retry. Selecting a Special Op while a story mission is pending preserves that mission for the return trip. The tracker leaves mission eligibility, rewards and branching decisions to the group.
- Existing version 1 saves load with empty histories and teams when those fields are missing. Export a backup before changing devices or browser profiles.

[Fullscreen preview](docs/fullscreen.png) · [Operative gallery](docs/operatives.png) · [Artwork and sources](docs/art-direction.md)

Individual upgrade records, automatic mission setup and guided debriefs remain future work.

For development use Node 24, `npm ci` and `npm run dev`. Run `npm run build` to type-check and create both the Pages site and portable HTML. For browser tests run `npx playwright install chromium --only-shell` once, then `npm test` after building. Select GitHub Actions as the repository's Pages source. The workflow publishes the static build on pushes to main or manual dispatch.

**Campaign tracking is the primary workflow.** Open the current campaign to see where the group left off, what the base provides and what changed last session. The Base Record Sheet is the home screen. Keep the selected next mission visible alongside campaign progress.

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

## Hosting and saves

- **Public static site.** Svelte, TypeScript and Vite compile to static files with relative asset paths. Publish only `dist/` through GitHub Actions. Keep the local PDFs outside Git and the published artifact.
- **First release · One recorder per campaign.** One person keeps the group's campaign up to date. They can hand it off by exporting a save for the next recorder to import. Anyone with the public URL can use the app. Saves belong to the current browser profile and origin. A second device, another browser or a new domain will not see them automatically. Clearing site data or ending private browsing can erase progress. No accounts, server database or live sharing in the first release.
- **Portable saves from day one of real play.** Store a versioned JSON document per campaign under `aegiscom:campaign:<uuid>`. Use a separate last-open key. Save after each confirmed change, display success only after the write succeeds, and retain the draft with an export option on failure. Warn on stale edits from another tab. Offer a dated JSON download at session end.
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
