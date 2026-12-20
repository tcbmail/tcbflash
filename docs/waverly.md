# The cabinet under the sink

This local preview incorporates Ben’s approved replacement for the single cabinet paragraph in `content/02-story.md`. The earlier paragraph and story digest are recorded in `content/editorial-integrity.json`. The build verifies the whole new file and the new passage, then substitutes the old paragraph in memory to check every surrounding byte against the original. The revision has no publication approval.

The story opens at `/story/#the-cabinet-under-the-sink`. The comparison starts at `/story/#under-the-sink`. The drawing and the two sections are original SVGs in `scripts/sink.mjs`. The lettering, controls and animation live in `src/sink.css` and `src/sink.js`. They use no remote assets.

## What the illustration represents

Ben identified the glued trap, the two flexible connectors and the clamp arrangement. No exact catalog numbers or measurements were supplied for the installation. These current references establish the shape and arrangement of analogous parts.

- [Oatey’s exploded view](https://www.oatey.com/sites/default/files/2023-01/raw_15_038753005782_PRODINSTRUCT%20%281%29.pdf) and [assembly photographs](https://www.oatey.com/resources/project-guides/how-install-p-trap) show the tubular J-bend, elbowed wall tube, adapter and three nut-and-washer connections. The washer tapers into the fitting. The two bend nuts lift for service, leaving the wall connection in place.
- [Charlotte Pipe’s PVC DWV submittal, page 43, 706X](https://www.charlottepipe.com/uploads/documents/technical/SUB-PAC-PVC-DWV.pdf#page=43) shows a hub-to-hub P-trap with a solvent-weld joint. The extensions and trap move together.
- The [Fernco DTC-150](https://www.fernco.com/specs/dtc-150) illustrates the diameter change between a tubular tailpiece and a larger drain pipe. The [1056-150](https://www.fernco.com/specs/1056-150) illustrates a straight coupling between equal outside diameters. Ben calls the flexible sleeves rubber. These modern examples use flexible elastomeric PVC. The historical compound is unknown.
- [Fernco’s coupling sheet](https://www.fernco.com/sites/default/files/documents/2026/10/fernco_coupling_in-house_8-15.pdf) shows two clamps remaining on a sleeve while it moves. In this illustration there is enough exposed wall pipe to park the straight sleeve without crossing a hub. The stepped sleeve lowers with the trap. That clearance and the removal sequence are illustrative.

The two cabinet drawings use the same axes, timing and impact cue. Motion is exaggerated and water damage is compressed into seconds. The sequence depicts a possible failure and Ben’s experience. It provides no load rating, performance guarantee, installation directions or assessment of current code compliance.

## Verification

Run `npm run lint`, `npm run build` and `npm run check:build`. Serve the build locally with `npm run preview -- --host 127.0.0.1 --port 49831 --strictPort`. Both `npm run check:sink` and `npm run check:interactions -- http://127.0.0.1:49831/` use that preview. No deployment is needed.