# Sharing a play across games

Design notes for a future feature. AEGISCOM currently saves plays locally and sends nothing to BoardGameGeek.

## Keep campaign progress and plays separate

A campaign contains an ordered sequence of changes. A session describes a visit to the table. A session may include two attempts at the same mission, multiple scenarios, or part of a longer scenario. Let the recorder decide what counts as one play. Start with one debrief per play and offer grouping when needed.

| Shared record | Example from AEGISCOM |
| --- | --- |
| Game ID and optional BGG ID | Earth Under Siege: Flashpoint, 337973 |
| Campaign ID and session ID | Stable identifiers for linking attempts and preventing duplicate exports |
| Date played | Calendar date without a time zone |
| Scenario and result | Counter-Strike, success |
| Optional player details | Actual people at the table. A player can control multiple characters. |
| Optional game-specific details | Squad roles, discovered Special Ops and changes to HQ |
| Sharing record | Destination, local session ID, last export and confirmed remote play ID if available |

Keep the common journal, backups and undo logic independent of the game. A game module supplies its own rules, campaign state, debrief fields and a short spoiler-safe summary. The sharing feature should use only the selected session fields. Never send the campaign backup.

## BoardGameGeek options

1. Start with a reviewable summary that the recorder can copy into a play on the [game page](https://boardgamegeek.com/boardgame/337973/earth-under-siege-flashpoint). Leave notes, player names, discoveries and spoilers unchecked by default.
2. For tablet users, prototype a [handoff to BG Stats](https://www.bgstatsapp.com/support/push-plays-to-bg-stats-from-other-apps-or-websites/). It supports [posting plays to BGG](https://www.bgstatsapp.com/support/frequently-asked-questions/). Explain that auto-post may be enabled before handing over a play. Opening another app does not prove that BGG saved it.
3. Before building direct posting, confirm a supported write interface and player authorization with BGG. The [XML API play documentation](https://boardgamegeek.com/wiki/page/bgg_xml_api2) covers fetching plays. [BGG's registration guidance](https://boardgamegeek.com/using_the_xml_api) discusses application tokens and the risk of exposing them in browser code. Keep tokens and account credentials out of static builds and backups.

Undo affects only the local campaign. If the recorder already shared a play, retain a reference and explain that remote changes require a separate action. An imported backup should never trigger posting.
