# Research: opening a gift, and a floor that ends on a clock (2026-12-28)

Source material for the windows work. It explains intent; it is not a specification. Quotes are from pages fetched on 2026-12-28; lines marked (memory) were not checked against a page. His words that started it are in [history](../history/DECISIONS-2026-12-28-t.md).

Mock of the five openings: https://claude.ai/artifact/EAQZVTuLVN9KPPDpFwp6k5 (source in [mocks/gift-opening](mocks/gift-opening/)).

## How games open a box

| Source | What it says | What we take |
|---|---|---|
| N3TWORK, "Choreographed Emotion" ([article](https://medium.com/n3twork/choreographed-emotion-6-steps-to-a-great-card-reveal-ux-a6e6bb8487dd)) | Six steps: start with the player's gesture, a short summon, a preview that marks the rare ones before they flip, the reveal (big for rare, quick for common), a summary to read at leisure, repeat. Mark only the top tiers; do not rely on tint alone. | The order of beats. A press starts it. Shape and motion change with the tier, not only colour. |
| Overwatch ([PC Gamer](https://www.pcgamer.com/behind-the-addictive-psychology-and-seductive-art-of-loot-boxes/?target=blank), [Kotaku](https://kotaku.com/why-opening-loot-boxes-feels-like-christmas-according-1793446800)) | "It's all about building the anticipation." "Seeing purple or gold you start to think about what specific legendary or epic you've unlocked." Coloured lights shown early were removed: "this was too early, and it killed your anticipation". "We let those moments be fun at every level". | A colour tell in the breath before the reveal, not at rest. Every tier gets a small good moment. |
| Hearthstone (same PC Gamer piece) | "As much ceremony as we want to put into the pack opening, we need to keep it concise." "We don't immediately flip them, we let player agency take a seat". | Common is about a second. The player's press releases it. |
| Halo 5 (Kotaku) | "You don't want to make anything too long because some users open multiple in a row." | A queue of crates, and Skip on the long ones. |
| Duelyst (Kotaku) | "The crate blows open, each side flies off, and we shoot off some wisps of light that carry into the cosmetics". | The burst carries into the item card. |
| Brawl Stars, Starr Drop ([article](https://mechanicsofmagic.com/2026/05/22/how-brawl-stars-rebuilt-chance-after-swearing-it-off/)) | It "opens at 'Rare' and may 'upgrade' up the ladder"; the result is "locked the moment the drop is awarded, not when you tap to open it." | The luck-of-the-draw beat: a crate can come out better than it looked. A new rule; his to choose. |
| Genshin Impact, Honkai: Star Rail ([PC Gamer](https://www.pcgamer.com/uk/honkai-star-rails-gacha-animations-have-no-right-to-go-this-hard/)) | "Shooting stars rain from the sky, with one shining more brightly than the rest." Music differs by tier; the top sequence runs about ten seconds. | Sound carries the tier as much as light. The top tier may be long. |

Not found on a fetched page: a per-tier breakdown for one game with five tiers. Voice lines per rarity in Hearthstone, the coloured drone in Apex Legends and the spinner in Counter-Strike are (memory).

## Today in the game

Five tiers (`giftTiers`), set by viewers when the crate is awarded (`tierBounds` 150, 250, 500, 1000). The opening dims, leaks light in the tier's colour, shows a card back, then flips on a press; the wait is 1, 1, 2, 3, 3 seconds. The tier is fixed and shown on the map, so nothing is drawn by luck but the item.

## Proposed ladder

Presses 1, 1, 2, 3, 3. The breath before: 0.2, 0.4, 0.7, 1.0, 1.7 seconds, the last with the crate lifted and the sound cut. The screen dims more each tier; rays from rare; a flash from rare, a shake from epic; sparks 10 to 200; the viewers chip jumps from epic; the legendary card shines. Each crate says why it came ("For walking in blind · 520 viewers"). Several crates open in a line, lowest first. All numbers are the mock's.

## The books (Dungeon Crawler Carl), as fan pages report them

Principles only may be used; names, voice and terms stay theirs ([limits](../../AGENTS.md#limits-on-content)).

**Boxes** ([DCC Database](https://www.dccdatabase.com/wiki/loot_boxes/), [sponsors](https://booksofbrilliance.com/2026/12/06/dungeon-crawler-carl-sponsors-explained/), [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Literature/DungeonCrawlerCarl)). Six tiers, Bronze to Celestial. Boxes are "generally distributed to crawlers by the System AI as rewards for earning Achievements", the kind of box "tailored to the achievement". Loot is "semi-random", sometimes chosen "to help or hurt the crawler for the sake of ratings". Sponsors, who appear from the fourth floor, buy Benefactor Boxes whose "contents can be deliberately chosen by the patron"; fans can pay for boxes too, one "with a choice of different rewards". Crawlers see their "views, followers, and favorites". Boxes open only in safe rooms, all at once: they line up by tier, lowest first, and open one at a time; the top pops, the box goes "in a puff of smoke", the items appear and move into the inventory.

What translates: a gift names its reason (the deed, the size of the crowd); a later kind of crate chosen by a named backer; crates opened in a line, lowest first. What we already differ on: our crate lands on the map and she walks to it.

**The collapse** ([First Floor](https://www.dccdatabase.com/wiki/first_floor/), [floors](https://booksofbrilliance.com/2026/11/26/dungeon-crawler-carl-floors-explained/), TV Tropes). "Each floor of the World Dungeon remains open for only a limited time"; the first has "5 Days". Exits are not there at the start: "Roughly (32) hours after the Dungeon opens, 75,000 stairwells are 'randomly' distributed". "Any players who haven't reached a stairwell in that time are killed in the collapse." Going down early: with more than six hours left the crawler is "held in stasis until the collapse"; within the last six hours they get "a head start on the Second Floor". "The number of exits generally decreases deeper into the dungeon, while the consequences of failure rise."

## How a clock could translate (a proposal for discussion, nothing decided)

1. **Every floor has a clock.** Quiet until it matters: nothing at rest, a readout in the floor chip in the last quarter, a red alert in the last minute.
2. **The end is seen on the map.** The floor goes dark room by room from the far end toward the gate; she has to be through the gate before it reaches her. The summary window follows.
3. **Staying is the bet.** More rooms, more crates and a bigger crowd, against the clock. The crowd grows as it gets close.
4. **The gate.** Today the floor ends when the Gatekeeper falls. With a clock the gate becomes a place she can leave by, early or late.
5. **Open, his to choose:** what running out costs (thrown out with what she carries; or the run ends); whether leaving early is free; whether the gate is there from the start; what the clock does while he is away (today nothing happens while the page is closed); what we call it.
