# Facial expressions: a proposal

Asked by the director on 2026-12-29: "how are going to handle facial expressions?" **A proposal, not a decision, and not part of FIX-4.**

## Where a face can be read at all

The bench shows him at 360, 60 and 12 pixels tall. At 60 his whole head is about 16 pixels, so in play a mood reads through the body (the weary stance, the flinch) and at most through brows and eyelids. A changing face matters in the close views: the worn-gear window (figure about 330 pixels tall), portraits, a gift opening.

## How it is normally done on a figure built from parts

The head stays one picture. The features sit on it as small parts that are swapped: eyes, brows, mouth. An expression is a named set of those parts plus a small move. This is the same swapping the figure already uses for hands and for his three pupil positions.

- Spine staff (Misaki) on this exact question: "Create expression skins and have them switch between expressions by switching skins in the game." or, when there are few, "create animations for each facial expression". https://fr.esotericsoftware.com/forum/d/18158-starting-help-different-character-expressions
- Carlos Cavalcante, Game Developer, 2016: a mouth as "Two sprite images: closed and open mouth.", and life from "cheeks deforming, mouth opening, eyebrows with follow-through motion." https://gamedeveloper.com/design/tips-to-create-funny-and-juicy-character-animations-with-spine-basics
- Toon Boom's page on swapping drawings could not be fetched; not quoted.

## Proposed for us

1. **A small set first:** rest (weary), blink, effort (swing, climb), pain (flinch), wary (look behind), a small smile. Six.
2. **Made by editing the approved head,** never by generating a new head: one sheet, the same head six times with only eyes, brows and mouth changed. The builder cuts the changed patches and checks that every pixel outside them is identical, so the head cannot drift (rule 2) or pop (rule 12).
3. **Each move names its expression;** a blink every few seconds comes from code. Changes take two or three frames.
4. **Side view first,** then the front view for the windows.
5. Two ways to store it: feature patches on one head (no pop, a little more rig) or a whole head per expression (simplest, risks small differences between heads). Proposed: patches.

When: its own small stage after the body holds up.
