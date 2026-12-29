# UI.3 fix 1: his seven notes on Mara's window

Source: [PLAY-1](PLAY-1.md). Branch `stage/ui.3-maras-window`, the existing conversation. No change in `src/sim`. Everything in [NOTE](NOTE.md) still holds unless a line here changes it.

## Fun question

With these fixed, can he read what she wears and carries at a glance, and does nothing in the window need explaining?

## Changes

1. **No dead space.** At 1440 by 900 the window's content ends about 640 px down and the selected thing's card sits at the bottom, leaving some 120 px empty. The content fills the height: the pack grid and the figure grow to use it (cells larger, up to the width the columns allow), and the thing's card sits directly under the content it belongs to, not pinned to the bottom edge. When nothing is selected the card's place holds the one-line hint, not a hole. Check at 1440x900, 1280x720 and 1920x1080.
2. **Numbers.** One table: label left, value right aligned in tabular figures, one row height, a hairline between rows, the same type sizes as the rest of the window. Values that are "have / need" read as such ("0 of 3"), not "0 / 3". Each row carries a one-line meaning shown on hover and on press (words in `src/ui/strings.ts`, written from what the rule in `src/sim` does; where a rule cannot be put in one true line, say so in the report and leave it out).
3. **Slots that can be read.** Every worn slot is drawn at the size and shape of what it takes, in the same cell unit as the pack, so a two-cell-tall slot looks two cells tall. An empty slot shows its glyph, faint; its name appears on hover and press, not written across the figure. No label may touch or cover another. A worn item is drawn in its slot exactly as it is drawn in the pack (change 7).
4. **The body.** The drawn body goes. In its place: a plain flat silhouette in one quiet colour, standing straight, arms slightly away from the sides, drawn large enough that head, neck, body, hands, belt, legs and feet are distinct places. Each slot is anchored to its part by one table of positions on that silhouette (head on the head, hands at the hands, rings beside the hands, off hand at the other hand, belt at the waist, legs, feet), and the capture checks each slot's centre lies on or beside its part. A drawn figure of the lead character is the art work's, later; build nothing toward it except that the silhouette is one replaceable picture with one table of anchors.
5. **The head says only what he can understand.** The head shows "Mara" and "Level 1". The title ("Scavenger") and "Power" leave the head. Power moves to the top of the numbers as a row named for what it is, with its meaning line built from the real formula (`heroPower` in `src/sim/game.ts`: attack, armour and health together). The same change applies to her card on the map, which shows the same line.
6. **No Stop in this window.** What she is doing, her two bars and Stop belong to her card on the map. On the desk her card stays where it is while the window is open (the window no longer takes those elements); the window's head is her name, level and the close mark. On a phone, where the sheet covers her card, the sheet's head shows the doing line and bars without Stop. Follow the pillar "everything has one home".
7. **A thing fills its shape.** In the pack, in a slot, in a pocket and on the floor tray, an item's picture is drawn across the whole bounding box of its shape (today's glyph scaled and centred, stroke weight held), over cells tinted in its colour, with one outline round the whole shape and no name written on it. Name, kind and numbers are in its card on press and on hover. Stack counts and the turn mark stay, small, in a corner. Drawn pictures per item are the art work's, later: keep one function that returns an item's picture for a given shape and turn, so a picture can replace a glyph without touching layout.

## Out of scope

New art, new rules, new numbers, the drag and keyboard behaviour, the phone sheet's tabs beyond what the changes above need.

## Planner's assumptions (told to the director; reversible)

- A plain silhouette stands in for the body until the art work delivers one.
- Title and power leave the head; power is explained in the numbers.
- Her card stays visible beside the open window on the desk.
- Item names are not written on items at rest.

## Checks

`npm run build`, `npm test`, `git diff origin/main...HEAD -- src/sim` empty, the `ui3-mara` suite extended to the three desk sizes and to assert: no empty band taller than 48 px inside the window; no two labels overlap; each slot on its part; no Stop inside the window; each item's picture spans at least 70% of its shape's box. Bot 30 and floors identical to main. Read the pictures before reporting. Merge `origin/main` first and say what conflicted.

## Report

As in NOTE: branch, final commit, game commit, footer stamp, totals, what was chosen, what is known to be wrong.
