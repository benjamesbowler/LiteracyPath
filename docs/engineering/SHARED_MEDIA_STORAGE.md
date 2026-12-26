# Shared public media: free static hosting

The user requires **zero spend**, not a billable service with a free allowance.
Do not activate R2, upgrade a plan, add paid bindings or accept usage-based billing.
The earlier R2 implementation is superseded and remains recoverable in Git.

The checked-in release pins four published, verified collections. All 60,178
served files passed full-byte verification before activation. A READY Vercel
preview verified all recent song assets, all 27 Cycle Shorts pictures, all four
collections, private-header removal, conditional caching and native video ranges.
Chrome playback reached the end of the full video and replayed after seeking;
the eight-page reader, page/game audio controls and all eight game rounds worked.
Phone-width rendering and the real Books publication receipt were also checked.
These are browser and HTTP checks, not physical-device or human-listening proof.

## Hosting and limits

[Cloudflare static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
have no storage charge and free unlimited static requests. This deployment has
**no Worker script**, R2, KV, D1 or other metered binding. Keep Workers Free;
limits must fail without an upgrade or charge.

The publisher uses four collections: isolated words, assessment/instruction
speech, story recordings and other public media. Each stays below 19,000 files,
leaving headroom under the [20,000-file Free limit](https://developers.cloudflare.com/workers/platform/limits/).
Files above 25 MiB remain on Vercel. The complete recent Hop and Stop pack also
stays local, preserving its existing video, audio and reader delivery. The bulk
library externalizes about 3.75 GB; canonical source assets are retained.

## Publication and ongoing builds

Existing browser URLs stay on literacy.guide. `vercel.mjs` keeps canonical base
headers and routes from `config/vercel-base.json`, checks the local filesystem
first, then forwards public media to immutable Cloudflare version origins.
Cookies, authorization and client-address headers are cleared for forwarding.
Browser CSP, media controls and offline-cache URLs stay unchanged.

Each collection includes a source hash/size catalog. Publication stages clones
of final build media, deploys assets-only Workers, pins their exact public version
URLs, then downloads and SHA-256 verifies **every** served file. No source or
deployment copy is removed during publication. It produces an ignored candidate;
it does not automatically activate routing or modify Production.

To publish or refresh media, with authorized local Wrangler access:

```sh
SHARED_MEDIA_PREPARE=1 npm run build
npm run shared-media:plan
CLOUDFLARE_ACCOUNT_ID=<account-id> npm run shared-media:publish
```

Review `.artifacts/shared-media-free/verified-candidate.json`, place the verified
receipt in `config/shared-media-release.json`, then build and test a READY Vercel
preview. Check served hashes, actual pictures/audio, video playback and seeking,
reader/page audio, game rounds, offline loading, security/cache headers and
actual removal of private request headers. Verify live only after preview proof
and normal protected-branch checks. Retain the preceding working deployment.

Regular builds require **no Cloudflare credential in Vercel**. Postbuild fetches
all four pinned catalogs and verifies their checked-in digests before pruning.
Only identical published files are removed from generated `dist`. New, changed
or oversized files remain local and work through filesystem precedence. Refresh
shared media when new local copies become material; never strip unverified files.
A failed catalog/hash check stops the build before removal.

## Rollback and cleanup

Old deployments keep their own pinned immutable media versions. Never delete a
retained version or disable its Version URL while a retained deployment uses it.
To disable shared hosting for a new release, disable the receipt and rebuild;
do not change routing on already stripped prebuilt output.

The additional production fallback is `dpl_AjjPAja6M1ScNXQ3DxKc4T5s8yZ3`
(source `ed34c60351eacfe41577567b17feb0cff8a53211`), assigned to
`literacy-path-rollback-safe.vercel.app`. Its alias requires Vercel sign-in;
the public production aliases are separate. Preserve this explicit fallback
and its immutable media versions alongside the live release and at least two
other successful production rollbacks. Do not remove or reassign its alias
during routine cleanup.

Run `node --test tests/unit/sharedMediaStorage.test.js` for free-only receipt,
routing precedence, source/staging boundaries, exact-byte verification and
failure-safety checks. Remove task-created staging clones and full builds after
compact proof is retained. Keep native song/animation work and protected shelves
untouched. Vercel's historical storage metric will not clear immediately.

## Deployment input and output inventory

`.vercelignore` excludes authoring canvases, editor/task notes and temporary
speech-generator files. Production still receives source-art JSON receipts and
the exact World Discovery reference images needed for the prebuild lineage
checks. Keep those exceptions current when a production gate gains a new input;
never disable the gate to make a filtered build pass. Originals remain in Git.

Postbuild writes `.artifacts/shared-media/deployment-inventory.json` with final
served bytes, directory totals, largest files and omitted atomic audio scratch.
This receipt stays outside `dist`. Upload-input savings are separate from served
output and from Vercel's reported Deployment Storage; do not report them as billed
quota savings. New or changed media stays local until separately published and
fully verified under the process above.

## Version 3 storage boundary

Version 2 receipts remain supported for retained deployments. Version 3 uses six
collections: words, speech, stories, readers, app and art. Reader assets use the
`/guided-reading/` prefix; emitted client assets use `/assets/`. Both retain the
same canonical browser URLs, filesystem precedence and private-header removal.
Each collection still has the 19,000-file and 25 MiB per-file guards. Publication
must verify every served byte before the candidate receipt is activated.

Normal version 3 builds fail if final served output exceeds 150,000,000 bytes.
Refresh verified static collections before releasing new growth. Full-media
preparation is permitted locally, but fails when VERCEL is set so it cannot ship
as an oversized production build. This guards output size per release; it does
not by itself bound the number of retained deployments or erase existing usage.
Preserve the live site, active previews and at least three prior production
rollbacks when reviewing retention. Never remove immutable versions still used
by retained releases.

## Version 4 collection growth

The current library exceeds the Free file count in the original words and
stories collections. Version 4 splits each of those into `-a` (filenames
starting with ASCII A–M, case insensitive) and `-b` (all other filenames).
Speech, readers, app and art keep their existing groups, giving eight bounded
collections. Routing uses the same partition as publication and verification;
older version 2 and 3 receipts remain supported for rollbacks.
Version 4 also routes eligible `/learn-decks/` files through the art collection.
Two original classroom PowerPoints are byte-verified there. Files above 25 MiB
and the complete recent action-song pack retain native Vercel delivery.

The publisher now prepares version 4. Every collection must still fit the
19,000-file guard, every served file must pass full-byte verification, and final
normal deployment output must remain at most 150 MB. These guards stop releases
when growth needs a fresh publication; they never upgrade the account. On macOS,
publication staging uses independent native APFS clones in bounded copy batches
because Node's Linux clone flag otherwise falls back to full copies.
Vercel builds enforce the same output budget even if an older receipt is
selected; changing receipt versions cannot disable the deployment limit.

`tools/ignoreUnchangedDeployment.mjs` skips Git builds when only documentation,
tests or CI files changed since Vercel's last successful deployment for that
branch. Only Markdown documentation is skipped; JSON data and test fixtures
remain build inputs, including production lineage receipts. It compares the
whole change set using `VERCEL_GIT_PREVIOUS_SHA`, so a
docs-only last commit cannot hide earlier application changes in the same push.
Missing history or any other changed path always builds. This leaves repository
checks running while avoiding another stored copy of an unchanged app.
An explicit redeploy with no Git differences still builds, preserving
environment-only updates.
The existing production-only automatic build policy is retained. Run an
intentional verification preview with a per-deployment Ignore Build Step
override; do not enable automatic builds for every development push.
