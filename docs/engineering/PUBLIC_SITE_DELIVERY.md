# Public site delivery

`src/policy/pageMetadata.js` owns public route metadata, the public sitemap
allowlist and fixed application titles. Never put learner names, class names,
report contents, invitation tokens or URL fragments in document metadata.
The family route is excluded from discovery and marked `noindex`; access
continues to depend on authentication and the existing school invitation rules.

`tools/vitePageMetadataPlugin.mjs` writes the root, family and Sound Keys HTML
heads during builds, so crawlers receive metadata before JavaScript runs. It
also adds sharing metadata to the existing legal HTML, generates robots/sitemap
files, and preserves the source legal titles and descriptions. Vercel serves
`public/404.html` as the branded missing-page response with HTTP 404.

Run `node tools/buildUiImageVariants.mjs` to regenerate the navigation, brand
and public homepage delivery renditions. Homepage variants are generated from
the original logo, tile, world badge and panorama WebPs. Vite gives each
variant a content-hashed URL. The original navigation WebP and brand PNG files
are active authoring inputs and must be retained. Runtime UI imports use the
smaller renditions; full-page book artwork is outside this optimisation.

`tools/vitePublicImageStoragePlugin.mjs` omits PNG authoring duplicates only
in its explicit image families, when the build uses the shipped WebP and no
source catalogue or public manifest refers to the PNG. Dynamic game sprites
remain intact. The plugin also omits generated, hash-named Leda recordings
that have no complete URL in source catalogues, frozen banks, publication SQL,
public manifests or the emitted bundle. Dynamically named recordings are excluded from that
rule. Both optimisations change build output only; authoring sources remain
available for generators and future publications. Output must be separate
from, and outside, the source artwork directory.
