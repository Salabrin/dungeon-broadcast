# Motion rules for every character

A standing list. Each rule came from a note the director gave on one move; it is written here in general form so it is applied to every move, every character and every later round. The director asked for this on 2026-12-29: "I'm giving specific notes on specific states but I want to make sure as part of the process we make these instructions more generic so we apply them evenly".

How to use it: a builder applies every rule to every move and reports a table of rule against move (pass, fail, or not applicable with a reason). A new note from the director becomes a new rule or sharpens one here, the same day. When a style guide exists, this list moves into it.

| # | Rule | Where it came from | How it is checked |
| --- | --- | --- | --- |
| 1 | **Who he is comes first.** The veteran is weary and tired, never grumpy or angry. Least effort, then sudden competence. Face and body say the same thing. | "what we're aiming for is more weary and tired than grumpy and angry"; "lacks character and satisfaction" | Eye |
| 2 | **Balance.** In any held pose the centre of mass sits over the feet that carry him. When it leaves them, a foot moves to catch it, or he is falling on purpose. Feet are never nailed down while the body is thrown about. | "In flinch both his feet are rooted in place which looks odd, his center of gravity looks completely off" | Script |
| 3 | **A turn is shared.** Eyes and head go first, then shoulders, then hips, then a foot. No joint goes past what a person's can; the neck alone turns about 60 degrees to a side. | "shouldn't he turn more of his body? The way he does it seems like it'd break his neck" | Script and eye |
| 4 | **The whole body makes the move, in order.** Power starts at the feet and hips and arrives last at the hand or weapon. The other arm counterweights. | "I want more body involved in the swing" | Script |
| 5 | **Hold and snap.** Poses are held, changes are fast, the recovery is longer than the action. Nothing glides evenly. | "they look very generic and lacking in satisfaction" | Script |
| 6 | **Nothing appears or vanishes.** A thing in his hand came from somewhere on him and goes back there. Hair, hands and props exist on every frame. | "the thing he swings appears and disappears" | Script |
| 7 | **Worn and loose things are layers.** Coat, hair, a slung weapon: no move stores anything about them. They hang from the body, obey gravity first, lag behind a change of speed and settle. The body's moves read without them. | "shouldn't the animation for the equipment be separate from the base animations?"; "The way the hair moves looks completly off" | Script |
| 8 | **Moves join up.** Every move can be reached from, and left for, the others without a pop, a slide or a wait that feels dead. | "I want to see some transitions between animation states" | Script and eye |
| 9 | **He matches his model sheet.** Proportions and stance come from the approved sheet, at rest and in motion. | The planner's review; approved sheet | Script |
| 10 | **It reads small.** Every move is still that move at 12 pixels tall. | Zoom range of the game | Script and eye |

Sources for 2 and 8: Larry Lauria on centre of gravity, https://www.awn.com/blog/animation-lesson-center-gravity ("If THE CENTER OF GRAVITY and weight are not centered the character will be off balance"); Spine's runtime guide, https://eu.esotericsoftware.com/spine-applying-animations ("When the AnimationState changes the current animation, it will automatically mix (crossfade) between the animations"); JC Delannoy, https://www.gamedeveloper.com/programming/common-mistakes-in-game-animation (longer blends smooth a transition but risk "a foot sliding effect" and "a few frames of latency in the controls").
