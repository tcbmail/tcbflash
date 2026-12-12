# Use Them with My Love

This separate static section is built after the existing Vite and Grace cookbook steps. Only built pages, styles, scripts, fonts, the cover and dish WebPs, and the reading PDF belong in dist/mombook. Private manuscripts, generation prompts, render proofs, and editorial work stay outside this repository.

## Update the text

The original edition was imported from Linda_Cookbook_Source/master_recipes.json using the reading order and explicit parent IDs. Edit recipes.json for the site. Keep identifiers stable even if a title changes. For a new entry, copy a similar entry into its chapter in reading order. Assign an unused r followed by four digits. Keep the chapter key in chapters.json. The first-draft source remains the authority for original wording and measures. Keep unfilled information empty. Do not add internal fields or records marked omit.

Use kind recipe for standalone dishes, component for an accompaniment, and notes for non-recipe material. Set parent_id on a component only when a relationship is documented. Otherwise it appears in the shared components and notes section. Ingredient and step items are checkable. Use prose sections for prose. Keep the ordered section and item positions stable where possible since progress keys include those positions. Use family-notes.json for later family additions keyed by ID. The dedication is in build.mjs, and reference.json contains the reading edition’s kitchen guidance.

## Update the artwork

Keep original images, prompts and private review records outside Git. Maintain a private JSON object mapping IDs to absolute paths of high-resolution landscape originals, with a cover key for the cover. A subset with only changed IDs also works. After checking each image against the recipe, run `node mombook/pictures.mjs "path/to/sources.json"` from the project root. This creates 480 and up to 1280 pixel WebPs in public/mombook/images and records file dimensions and hashes in mombook/images.json. Keep the source at least 1280 pixels wide. Remove only stale sizes for a replaced ID. Update any recipe-specific description in the photo function and the private image coverage report. Review both sizes. The web Guantis image reflects Ben’s description. The printed original is preserved.

## Replace the reading PDF

Replace public/mombook/downloads/use-them-with-my-love.pdf with the full reader edition. Verify page count and read the dedication and final pages. Update the SHA-256 in check.mjs and any edition-specific wording in build.mjs. Keep the same filename and the PDF headers in vercel.json.

## Build, verify and deploy

Use Node 24 and `npm ci`. Run `npm run build` then `npm run check:build` from the repository root. For an intentional addition, update the expected counts in mombook/check.mjs. These checks validate the text and photo associations, complete PDF hash, routes, decoded images, exact output inventory, and the existing site's checks. Run `npm run preview` and open `http://127.0.0.1:49817/mombook/` with the trailing slash. Rebuild for preview after content edits.

Check chapter and ingredient searches, saved hearts, keyboard navigation, touch, printing, copy, recipe-scoped progress, cooking view and screen wake on a supported browser. Compare the rest of dist with the unmodified build. Review the staged paths before publishing. The authorized release path is the tcbmail/tcbflash GitHub main branch with Vercel project tcbflash/tcbflash. Confirm the parent SHA first. After deployment check the production alias against the pushed commit, open /mombook, reload recipe links, and download and compare the PDF bytes. No other site routes, indexing settings or domains need to change.
