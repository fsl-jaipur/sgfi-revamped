# Stageshow kit (vendored)

React kit used for the animated athlete-record demo on the home page
(`src/components/record-demo`). Copied unmodified from the Stageshow skill
(MIT). Brand artwork in `brands/` carries its own licenses (see `brands/SOURCES.md`)
and is not used by the site.

Import parts from their own files (`@/vendor/stageshow/motion`, `.../parts`),
not from `index.ts`, so only what a demo uses is bundled. Do not edit these files;
restyle parts through their props and `--ss-*` tokens in the demo's own CSS.
