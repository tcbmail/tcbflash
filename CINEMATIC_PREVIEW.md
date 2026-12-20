# Ben Hornung · local editorial preview

This is a preview of the seven biographical routes, based on `77096f24893ec9195d4ac2ae4eede5308d5141a8`. The approved V2 source files remain the editorial authority. The supplied drafts and four photographs are byte-locked by `content/editorial-integrity.json`. The new opening sentence and reel descriptions are proposed display copy. The original biography, timeline and essays remain verbatim. The live domain remains separate. No release, indexing change or portrait reuse permission is implied.

## Source

- `scripts/generate-editorial.mjs` composes the pages. Edit the generator instead of the seven generated HTML files.
- `scripts/cinema.mjs` contains the chapter list, responsive picture helper, cover markup, edit demonstration and parts workflow. The artwork and photos are served locally. The feature image combines original facial detail with an AI-relit and extended environment. The contact page uses a direct monochrome crop. Other photographic derivatives come from the supplied river photo and four higher-resolution archive sources. Scenes credited as illustrations are AI-generated. The cabinet and alternator SVGs are schematic drawings.
- `src/site.js` handles navigation, the short bio, old bookmarks and the footer. `src/motion.js` controls the optional reel, two cut timings, parts and water. The viewing area never captures vertical scrolling.
- `scripts/alternator.mjs`, `src/alternator.js`, `src/alternator.css`, `scripts/sink.mjs` and `src/sink.css` hold the mechanical illustrations and their motion. Their final states work without scripts. Other styles live in `src/site.css`, `src/film.css` and `src/pages.css`.
- `content/cinema-assets.json` pins all public derivatives, including the new sharing card. Keep original source packets, full-resolution studies, private inventory, recordings and QA materials outside the deployable tree. Any new derivative requires review of visible content, privacy, metadata, width descriptors and its own manifest entry. Both new typefaces ship with their licenses.
- `public/robots.txt`, noindex metadata, the original canonical URLs, old hash destinations and all unrelated projects remain in effect.

## Verification

With project dependencies installed, run `npm run lint`, `npm run build` and `npm run check:build`. These include script-free editorial copy comparisons, image hashing and metadata, destinations, responsive assets, games and both cookbooks.

The additional interaction suite uses Playwright Chromium and WebKit. With both browser binaries installed, serve the build with `npm run preview -- --host 127.0.0.1 --port 49829 --strictPort` and run `npm run check:interactions`. An alternate preview URL can be supplied as the first argument. It exercises native touch dragging in Chromium, keyboard controls, timing of both cuts, all chapters, the six workflow steps, motion settings, reading progress, navigation, the short bio with a mock clipboard and the seven routes without scripts. It blocks external requests.
