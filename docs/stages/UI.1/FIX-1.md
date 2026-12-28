# UI.1 fix round 1: which events are alerts

For the EXISTING builder conversation of UI.1, on `stage/ui.1-frame`. First merge `origin/claude/project-thread-1jsd9k` into the branch: it brings this note and the [review](REVIEW.md).

The brief's rule "kind `bad` is a red alert" was wrong. Replace it with a list by event, kept in one table beside the log's words so the next event gets a deliberate place. No file under `src/sim` changes.

## The list

| Alert | Events (as named in `logLine`) |
|---|---|
| Red, stays | `walkIn` (an enemy catches her), `joined`, `ko`, `attackStart` (the breach, with its "Show me", unchanged), `barricadeBroken` |
| Plain, fades after about nine seconds | `coming`, `noticed`, `exhausted`, `toolBroke`, `retreat`, every line of kind `gold`, a gift arriving |
| History only | `hurt`, `hunchRoll` whatever it rolled, and everything not named above |

## Behaviour

1. A red alert goes away by itself when it stops being true: the caught and joined alerts when that fight ends, the knocked-out alert when she wakes, the breach alerts as they do today. Dismissing by hand still works.
2. The same words never show twice at once: a repeat refreshes the alert already showing.
3. The history is unchanged: every line still goes there with its colour.
4. Report, do not fix: in the review's capture she took two hits while her line read "Waiting". Say what state she is in during those hits and what the line could truthfully read. If it needs a rule to change, stop there.

## Checks

- In `ui1-frame`: a fight shows exactly one red alert however many hits land, and it is gone when the fight ends; a failed hunch and a hit raise no alert and are both in the history; a find raises a plain alert that fades; two finds of the same words show one alert.
- The breach checks stay exactly as they are.
- `npm test`; `npm run bot 30` and `npm run floors` identical to before; the suites touched; no console error or warning. Read the PNGs of a fight at both sizes.
- Add the results under a "FIX-1" heading in the stage note.
