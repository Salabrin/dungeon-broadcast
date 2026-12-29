# Carrying a put-away weapon: options

Asked by the director on 2026-12-29: "For the stick holster, find references and give me options that are executable with our workflow and usable for a wide variety of weapon types". **Decided by him the same evening (10:24 PM, card): option 1, "On his back, lying against it".** The details inside option 1 are still the planner's assumptions. Picture: project files, `art-anim/a2-carry/carry-options.jpg` (rough paste-ups by the planner on the FIX-3 figure; the sword, staff, bow and shield are stand-in shapes, not art).

## What was fetched

- TV Tropes, "Sticks to the Back": many games put a put-away weapon on the back or hip with nothing holding it, "holstered this way for simplicity's sake." The page names Dark Souls, The Witcher, Fallout 3, Final Fantasy XI, Halo and Gears of War among its examples. https://tvtropes.org/pmwiki/pmwiki.php/Main/SticksToTheBack (the examples are the page's, not checked by the planner in the games).
- Anjin Anhut, Game Developer, 2010, against it: "It rather strikes me as lazy design." and "Just put some holsters, belts and cords on the model." He also grants the reason for it: "it would be weird to have custom holders for all the weapons in the game." https://gamedeveloper.com/design/the-human-magnet---how-game-designers-are-sticking-it-to-the-man
- Wikipedia, Baldric: "a belt worn over one shoulder that is typically used to carry a weapon". https://en.wikipedia.org/wiki/Baldric
- Wikipedia, Scabbard: "Common depictions of long swords being drawn from the back are a modern invention,". https://en.wikipedia.org/wiki/Scabbard
- Spine (the standard tool for this kind of figure) on swapping gear: "Skins allow a skeleton's animations to be reused with different sets of attachments." and "You can directly assign single source attachments to slots." https://en.esotericsoftware.com/spine-unity-mix-and-match

The planner's own knowledge, not fetched: many side-view games show no put-away weapon at all.

## The options

| | What you see | Weapon kinds it covers | What it costs us | Risk |
| --- | --- | --- | --- | --- |
| **1. On his back, lying against it** | The weapon lies along his back, held by a short keeper on the chest strap he already wears. No bar. It turns with his chest and sways a few degrees. | All: stick, sword, axe, staff, spear, bow, shield. One rule. | Each weapon is one upright picture with two marked points (grip, carry). The body has one carry anchor per view. No holder art per weapon. Draw and Stow stay as accepted. | Not how a real sword is worn; long weapons stick out above the head. |
| **2. At his hip, hanging** | The weapon hangs from a belt at his near hip and swings like a pendulum. | Short ones only: stick, sword, axe, mace. A staff, spear, bow or shield has no place there. | A belt, one hip anchor, new Draw and Stow motion (the accepted ones reach over the shoulder). A second rule is still needed for long weapons. | Two systems. Over the long coat the belt has to sit outside the coat. |
| **3. Not shown until drawn** | Put away, the weapon is simply gone; Draw brings it into his hand from behind him. | All. | Nothing to draw or simulate. | The least physical. His notes so far ask for things to be really carried. |
| **4. Each kind its own place and holder** | Sword in a scabbard at the hip, stick in a belt loop, staff and bow slung on the back, shield on the back, each with its own drawn holder. | All, one by one. | A holder picture, an anchor, a Draw and a Stow per weapon kind, in every view. | Most believable and by far the most work; every new weapon kind is a small stage. |

## Can it be made with generated art and code

- A weapon is a single picture on a plain background. That is the easiest thing the generator does, and the stick already proves it.
- Options 1 and 3 need no picture that depends on both the weapon and the body. Option 2 needs one belt. Option 4 needs a holder that fits each weapon, which is where generated art has failed us so far (the loop and bar of FIX-2 and FIX-3).
- In every option the put-away weapon is one part fixed to one anchor with a depth, so the drawn-picture checks already in use (rules 3, 7, 11 and 12 in [DRAWING-RULES](DRAWING-RULES.md)) apply unchanged.

## The planner's recommendation

**Option 1.** It is the only one that carries every kind of weapon with one rule and keeps the accepted Draw and Stow. Option 3 is the fallback if it still looks awkward after one round. The planner's earlier hip proposal (FIX-3 review) is withdrawn: its main reason was the hidden face, which the director does not mind, and it fails for long weapons.

Assumed in option 1, his to change: the keeper is a short leather loop on the existing chest strap; the weapon rests at about 20 degrees to upright, following his stoop; behind the hair where they overlap.
