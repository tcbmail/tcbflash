# Cat House · Maximum Catastrophe

[Play Cat House](https://tcbflash.com/cathouse) in a modern browser. Select one of ten cats and cause as much trouble as possible in 90 seconds. Stars mark the 45 targets. The red marker indicates your next swipe. Chain crimes within five seconds for up to 5× points.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | WASD or arrows | Left joystick |
| Swipe | Space | Paw |
| Special | E | Lightning bolt |
| Pause | Esc or P | Pause button |

Hold to keep swiping. Specials recharge in 18 seconds. The gold arrow points toward an available target or another room. The map marks your room in gold and cleared rooms in gray. Standing still near cover lets you hide for two seconds. Dad pursues you through doorways even if you have done nothing wrong. He speeds up as time passes and after every capture. A crash gives him a short burst of speed. The vacuum briefly interrupts movement.

Every game starts with three paw prints. On contact, play freezes in the room where Dad catches you. He bends, lifts your cat and holds it against his chest for two seconds. Tippy takes two tries. Then you lose one paw. You keep your score, damage and remaining time. You return to the living room with three seconds of immunity and Dad returns to the kitchen.

The third capture ends the round with Dad still holding you. Running out of time also ends a round. The Household Damage Report waits for you to select Play again or choose a cat. The pickup uses the player's position and elevation in `engine.js` to animate Dad's arms in `cuddles.js`.

## Files and privacy

The site copies `public/cathouse/` unchanged. The game uses native JavaScript modules, Canvas 2D and synthesized Web Audio. The local Lilita One and DM Sans fonts include their licenses. `engine.js` owns the simulation and room geometry. `house.js` draws the house, characters and effects. `menu.js` and `cats.js` draw the title and cast. `game.js` handles input, timing and the report. `sound.js` generates music and effects.

Only mute preference and household and per-cat best scores use local storage. Sharing requires a player action and uses the device share sheet or clipboard. There are no accounts, servers or third-party runtime requests.

## Build and publish

From the site root, use Node 20.19+ and `npm ci`. Run `npm run build` followed by `npm run check:build`. The checks include the exact public file list, asset paths, reachable targets, all powers, collisions, hazards and timers. Run `node scripts/check-cathouse.mjs` for just the gameplay checks. Preview the built site with `npm run preview` and open [/cathouse/](http://127.0.0.1:49817/cathouse/).

The existing GitHub integration builds main on Vercel with the same checks and serves dist. Keep the explicit /cathouse/ base in index.html so both public URL forms work. Update the game file list in scripts/check-build.mjs whenever assets change.
