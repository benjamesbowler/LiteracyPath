# A second way through the Meadow stories

Codex editorial and illustration review · December 12, 2026 · Story Quest policy 2026-08-03.2 · Revision `2026-12-12-branching-1`

These five books are for ages 4–5. Replaying a story should change something a child can point to in the picture. Each first replay offers the other journey. The reader can revisit later choices as more endings become familiar.

| Book | Band | Scenes on one journey | Printed words on one journey | Paths | Endings | New pictures |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Sam and Pam and the Cat | Early | 8–9 | 51–58 | 4 | 3 | 4 |
| The Missing Hat | A | 9 | 46–48 | 4 | 4 | 7 |
| A Quiet Hello | A | 8 | 39–40 | 3 | 3 | 5 |
| The Flying Map | A | 10 | 51–55 | 4 | 4 | 7 |
| The Little Rescue | A | 9–10 | 51–55 | 4 | 4 | 6 |

Word counts cover the printed story alone. The narrator also supports choices, questions and optional picture activities. Those words do not contribute to independent decoding evidence.

## Sam and Pam and the Cat

**Promise.** Sam and Pam need their map before they can set off. The cat has fallen asleep on it.

Sam, in blue and red, taps beside the sleeping ginger cat. It does not move. Pam wears her yellow dress and red hair bows. Dad waits in the teal van. The lunch bag stays on the picnic table while the children kneel on the red checked mat.

| First choice | Consequence | Later choice and outcome |
| --- | --- | --- |
| Pat the cat | Pam pats the cat. It follows the yellow bag. Sam lifts the map. | **Stay for jam** brings Dad to the picnic table for jam on bread. **Go by van** puts the cat in its carrier. |
| Tap the mat | Sam taps a clear spot. The cat sits there and Sam lifts the paper. | **Stay for a nap** leaves the cat asleep on the mat beside the family. **Go by van** puts it in the carrier. |

The van is one shared ending. Both ways of freeing the map have already taken effect. On `page-nap`, the reader can spot the closed eyes or trace the blue river by the cat. The repeated sound in *tap* and *nap* sets up the failed attempt. *Map* and *mat* then name the two surfaces the child can compare. Every body word belongs to the short-a list or the declared common words.

## The Missing Hat

**Promise.** Muddy and Splashy must return Clucky’s hat before she can wear it again. The first red thing each finds is wrong.

Muddy is a pink pig with brown splashes. Splashy is a smaller yellow duckling. Clucky is an adult russet hen. The hat is bright red with a dark band. Mud and water require different repairs.

| First choice | Consequence | Later choice and outcome |
| --- | --- | --- |
| Search the mud | A forked stick fools Muddy. Splashy washes the hat and Muddy rinses the stick. Its fork holds the hat while it dries. | **Hang up the hat** turns the stick into a stand. **Let Muddy try** puts the returned hat over the pig’s ears. |
| Search the pond | The floating red leaf fools Splashy. After the hat comes out of the pond, flapping alone leaves water dripping off the brim. The leaf becomes a fan. | **Jump in the pond** ends in a splash. **Wear the leaf** gives Splashy a hat to match Clucky’s. |

On `p06_brim`, the two clues are drips at the brim and the leaf at the bank. The hat rests on a three-legged stool here. The forked stick belongs to the mud branch. Both first finds have a practical use, even when the child chooses a different ending.

## A Quiet Hello

**Promise.** Cuddly wants to greet Shy without making the little mouse jump again.

Cuddly is an orange kitten with green eyes. Shy is a smaller gray mouse with pink paws. Cuddly steps back after the startling call. Shy leads the walk from the barn to the oak. Cuddly sits down and waits.

| First choice | Consequence | Outcome |
| --- | --- | --- |
| Take one step | Shy raises a foot and then stops. Cuddly keeps both paws down. | **Lean in and hug** lets Shy initiate contact. **Sit a little apart** lets both rest with room between them. |
| Wave from here | Shy lifts a paw first. Cuddly sees it and lifts a paw in reply. | Both wave across the patch of sunshine. The space stays open. |

On `p06_wave`, the child can copy Shy or watch Cuddly’s still paws. The response comes on the next page. The ending needs no further decision about touching.

## The Flying Map

**Promise.** Bouncy and Speedy need the windblown map to find Tiny. Speedy’s first jump leaves the map even farther away.

Bouncy is the yellow lamb with a red neckerchief and two metal spring legs. Speedy is a black-and-white collie. Tiny is a small gray mouse. The same three landmarks appear on the parchment and in the landscape.

| First choice | Consequence | Later choice and outcome |
| --- | --- | --- |
| Jump with Bouncy | The height of the catch reveals the oak. The friends read the old route, walk by the barn and find Tiny with berries. | **Stop for berries** ends in a shared snack. **Follow the map home** brings the friends to the barn gate. |
| Run ahead with Speedy | The low catch reveals an opening in the fence. They compare it with the map, cross through it and find Tiny at the oak. | **Mark the gap** adds a shortcut to the paper. **Lead them home** gives Tiny a ride on Speedy’s back. |

On `p07_gap_map`, the reader can locate the paper barn and compare the long path with the opening in the real fence. The shortcut appears on the paper only after Tiny marks it.

## The Little Rescue

**Promise.** Brave needs to get out of the deep pot with Clucky’s hat. Reaching over the rim has left the chick stuck inside.

Brave is a yellow chick. Tiny, the smaller gray mouse, begins with a coil of rope. Woolly is the cream lamb with a red bow. Clucky is the russet hen. A thin red thread leads into an upright terracotta pot. A wooden crate stands to its right.

| First choice | Consequence | Later choice and outcome |
| --- | --- | --- |
| Tip the pot | Woolly tips the pot onto hay. Brave walks out and rolls the hat to Tiny. The rope stays coiled. | **Share two feathers** gives each helper a gift. **Let Brave try it** puts the hat on Brave alone. |
| Use Tiny’s rope | The pot stays upright. Tiny pulls the hat up by the red thread. Brave’s wings are free to grip the thick rope already tied to the fence. Tiny returns the hat from the crate. | **Give two feathers** marks the deep rim. **Lend the hat** lets both small friends shelter under one brim. |

On `p07_hat_up`, the child can trace the two lines to different objects. The thin thread lifts the hat. The rope supports Brave. Exactly two red feathers mark the upright pot.

## Production evidence

The [catalogue](../../../../src/data/storyQuests.js) supplies every page, narration script, prompt, choice, alternative description and image identity. The [route tests](../../../../tests/unit/meadowBranchingStoryQuests.test.js) walk the complete paths, check their branch-specific order and first replay, and verify the Early code against the printed words. Run them with `node --test tests/unit/meadowBranchingStoryQuests.test.js`.

Codex wrote and reviewed the revisions. New scenes used OpenAI ImageGen with the connected illustrations from the same books at `e97f735971f0` as visual references. Each new picture is a single scene. The 29 new images are 1672 × 941 WebPs under `public/images/story-quests/expanded/meadow/`. No reference grid appears in the reader. Direct review compared all 78 delivered pictures at 374 × 211 with adjacent pages, character actions, prop states and the active route. All 78 image digests differ.

The local evidence folder `.artifacts/story-rebuild/meadow/` contains the reference sheets, final sequence checks, image provenance and hashes in `art.json`, and the ordered manuscript, complete route ledger and exact page audio paths in `ledger.json`. The [narration manifest](../../../../src/content/storyQuestNarrationManifest.generated.json) maps scripts to the en-US Leda voice. File coverage alone cannot establish listening quality. The [review register](../../../../src/content/storyContentReviews.js) owns the final scores, fingerprints and media evidence. This editorial record makes no claim of classroom observation or human listening.
