# Dino Pals and the second decision

Codex editorial and illustration review · December 12, 2026 · Story Quest policy 2026-08-03.2 · Revision `2026-12-12-branching-1`

Children aged 5–7 get two or three decisions per journey in Sunny Hollow. Each ending remembers the first choice. The first replay offers the other side of that choice, then the reader can revisit smaller forks. A child can try a picture activity or keep reading. Neither guesses nor speed determine which ending opens.

| Level B story | Scenes per journey | Printed words per journey | Endings | New pictures |
| --- | ---: | ---: | ---: | ---: |
| Chompy’s Picnic | 10 | 111–117 | 4 | 9 |
| Sunny’s Rainy Rescue | 11–12 | 123–133 | 4 | 10 |
| Grumpy Needs a Nap | 9–11 | 91–117 | 5 | 8 |
| Bouncy and the Berries | 10–11 | 112–127 | 5 | 9 |
| Shy’s Snail Trail | 10–11 | 116–131 | 4 | 12 |

Word counts include printed story lines only. The five stories have 131 scenes and 22 endings. A single page has at most two lines, eight words per line and fourteen in total. The [reading-band check](../../../../tools/checkStoryQuestLevels.js) covers dialogue, tense, word load and maximum route length.

## Chompy’s Picnic

Chompy’s tummy rumbles. He wants a picnic for everyone, but Grumpy turns away from the first berry. A green leaf basket and a striped melon keep the two searches distinct. On the hill, children can follow the rolling melon or call for help. Beside the stream they can pass a berry or rinse it.

| Decisions in order | What the reader changes |
| --- | --- |
| Visit Grumpy → Call for melon | Sunny brings slices while Grumpy gathers leaves. Chompy sets four plates and his tummy stops rumbling. |
| Visit Grumpy → Fetch a melon | Grumpy stops the runaway melon with his club tail. It splits on the leaves and Bouncy brings back the berries. |
| Find Sunny → Make a clean bowl | Bouncy gathers the spill while Chompy washes the fruit. Sunny folds the bowl the friends pass around. |
| Find Sunny → Start a rinsing line | The friends pass clean berries up to the rock. Bouncy sends the last one back down a leaf slide. |

## Sunny’s Rainy Rescue

The friends need dry shelter before Dozy can nap on his soaked blue star pillow. Even the cave leaks. The rock route uses a leaf as a slide, then as shade. The direct route asks children to track the drip and see what happens when the cup fills. In both, the roof gets patched before the pillow dries.

| Decisions in order | What the reader changes |
| --- | --- |
| Try the rock → Prop up the leaf | Sunny props up the dry leaf. Its shadow reaches Dozy on his dry pillow. |
| Try the rock → Cover his eyes | Dozy wears the dry leaf over his eyes and says goodnight at noon. |
| Try the cave → Rest in the cave | The overflowing cup sends Sunny up to fix the leak. All three settle on the moss. |
| Try the cave → Float a leaf boat | Dozy sleeps while Grumpy nudges the leaf boat back to Sunny. |

## Grumpy Needs a Nap

Every time Grumpy settles, a twig pokes him. Sunny can help him get back to sleep. The child can also try the stream, pat dry grass or find the water before a hind foot slips. Asking for quiet gets a respectful response. The tower route gives Grumpy a chance to repair a different problem caused by his tail.

| Decisions in order | What the reader changes |
| --- | --- |
| Move the twig → Pull with Sunny | Sunny holds the twig while Grumpy shifts it past the root. He sleeps under the bush. |
| Move the twig → Find another spot | Sunny points to cool moss. Grumpy gets his own patch of shade. |
| Try the stream → Sit in the water → Ask for quiet | Chompy gives him space and watches a fish while Grumpy sleeps. |
| Try the stream → Sit in the water → Have one splash | Wiggly’s wave soaks the bank. All three dry out and rest on warm sand. |
| Try the stream → Step onto the bank | Grumpy and Fancy start with the widest stone. The tower stands and Grumpy sleeps under the tree. |

## Bouncy and the Berries

Bouncy wants to get high fruit into Chompy’s woven basket. The size of the bounce determines whether the pair need to gather fallen berries or carry the load past Dozy. A child can roll a berry down the failed ramp, spot the stream or find a place under the handle for the loose berry.

| Decisions in order | What the reader changes |
| --- | --- |
| Try one big bounce → Roll into the basket | The basket catches the berries. Later one bounces off Chompy’s chin. |
| Try one big bounce → Try a leaf ramp | The uphill ramp fails. It works as a washing tray and Chompy catches a rolling berry in his mouth. |
| Try three small bounces → Step round it → Tuck the berry in | Bouncy tucks a wobbling berry under the handle. Three friends picnic on the rock. |
| Try three small bounces → Step round it → Pass the basket | Chompy takes the basket. The friends whisper beside the cave as Dozy sleeps. |
| Try three small bounces → Hop over it | A pebble clicks. Bouncy apologises and invites Dozy to join the picnic. |

## Shy’s Snail Trail

The sand is too hot for the snail. The first support fails either way. A tipping leaf becomes a parasol, and a rolling twig steadies the bark. The child can look for returning feelers or compare a tilted edge with a level one. The destination depends on the material used.

| Decisions in order | What the reader changes |
| --- | --- |
| Offer a leaf → Bend down low | Shy waits by the fern. A feeler peeks past her foot. |
| Offer a leaf → Lift a fern | A fern leaf arches over the shell. Shy peeks through from the other end. |
| Lay a twig → Give it room | Shy steps back. A silver trail follows the snail into the log. |
| Lay a twig → Make a ramp | The snail climbs a bark ramp. Two feelers wave from the doorway. |

## Character and illustration review

The [canon](../../STORY_BIBLE_PART_2_CANON.md) distinguishes Sunny Hollow from the Meadow. Orange Chompy keeps his white neckerchief. Sunny’s yellow frill has coral knobs, and Grumpy stays low on four feet with a round club tail. Dozy’s plates are rounded, Fancy’s are pointed and Wiggly has a smooth blue back and a long tail. Bouncy is the little green dinosaur with separate silver coils. Shy has a long mint-green neck and teal spots. A snail’s-eye view brings her face close at the tunnel ending.

Codex wrote and reviewed the changes. OpenAI ImageGen used the connected illustrations for each book at `e97f735971f0` as visual references. The 48 new pictures were drawn in sequences and each selected scene was exported separately as a 16∶9 WebP under `public/images/story-quests/expanded/dino/`. Retakes addressed Grumpy’s tail, four countable leaves, a single remaining berry and Bouncy’s feet above the two coils. The final set has 131 distinct image hashes. Each of the 25 illustrated activities has two optional targets.

## Reproducing the checks

The [manuscript](../../../../src/data/storyQuests.js) holds the page text, alternative descriptions, targets and choices. Run `node --test tests/unit/dinoStoryQuestBranches.test.js tests/unit/shysSnailShadeStoryQuest.test.js` to walk all paths, check each solution, confirm the first replay and account for the printed target words. The [reader check](../../../../tests/release/shys-snail-shade-story-quest.spec.js) follows the fern and ramp journeys in desktop and mobile Chromium.

Local evidence under `.artifacts/story-rebuild/dino/` includes `ledger.json` with ordered routes, scripts, image hashes and audio paths, and `provenance.json` with source digests and selected panel coordinates. The [Leda manifest](../../../../src/content/storyQuestNarrationManifest.generated.json) owns exact narration and the [review register](../../../../src/content/storyContentReviews.js) records release evidence. These editorial checks establish no child observation or human listening result.
