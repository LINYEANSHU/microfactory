**English** · [简体中文](README.zh-CN.md) · [MIT](LICENSE) · [CI](https://github.com/LINYEANSHU/microfactory/actions/workflows/ci.yml)

[![MicroFactory • A running robot line on the Harbor island](assets/readme/harbor.jpg)](https://linyeanshu.github.io/microfactory/)

**[▶ Play MicroFactory](https://linyeanshu.github.io/microfactory/)**　 ·　 [Windows x64 · v1.0.0](https://github.com/LINYEANSHU/microfactory/releases/download/windows-v1.0.0/microfactory-windows-x64.zip)

## Follow one gear from the mine to the dock

Choose **Mini Gear Starter**. Watch an ore block leave the extractor and trace it through the furnace and press. When your first gear ships, try a small act of sabotage.

1. Press `Space` to pause. Select a belt between the furnace and press and turn it with `R`.
2. Resume. Which machine runs dry? Which one fills up? Check your prediction in Statistics.
3. Press `Ctrl+Z` to undo the turn. Watch the queue clear before trying a faster belt.

| Your next shift | What to try |
| --- | --- |
| **Full Robot Line** | Find the point where iron and copper meet. Follow a finished robot into storage. |
| **Dual-Line High Throughput** | Compare the queues on both lines. Try moving one splitter. |
| **Blank Island** | Lay out your own line. Share the blueprint link with a friend and compare layouts. |

**On a slower laptop** open **More → Performance mode**. The setting persists and reduces shadows and drawing resolution while production continues at the same simulation rate. On Windows, extract the entire ZIP and open `MicroFactory.exe`. Use the current source build for the latest blueprints and performance controls.

![The 3D factory, build tools and production statistics](assets/readme/windows-desktop.webp)

## Why the line stops

- **Items occupy space.** Belts have capacity and minimum spacing; a full destination blocks upstream traffic and stops machines.
- **Ports define connections.** Green arrows mark inputs, orange arrows outputs; splitters, mergers and storage distribute the flow.
- **Processing adds value.** Iron and copper become ingots, gears, wire and circuits, then micro-robots ready to ship.
- **Expansion needs diagnosis.** Statistics show utilization, shipment rates and blocked/starved-machine advice. Machines reach level 3.
- **Surplus can be recycled.** The recycler breaks products back into ingots along their crafting tree.

Connect one working line, then inspect its buffers and bottlenecks. Orders and milestones supply the next targets.

## Expand into neighboring regions

Choose a project and enter a world seed in **Regions & projects**. Both projects start on the original 32×32 Harbor. Ship six gears and spend 60 credits to open Fernwash, then work toward Glassfen and Skyreach. Select an open region to move the camera there.

- **Research expedition:** restore habitat, ship survey probes, and launch a manufactured orbital payload from Skyreach.
- **Automation company:** fulfill orders, retain profit, and build a regional freight network. Commission dispatch units to let the corporation accept rush contracts automatically.

Each region needs its own generators. Sort the slag from cobalt alloy, combine alloy and mineral reagent in a chemical tower, and feed slag and biomineral to a cultivator on a brown restoration plot. Inspect Storage to filter its intake. Set freight senders and receivers in separate regions to the same channel.

## Run the browser version from source

Requires Node.js 22.12 or a newer 22.x release (or 24.x), npm and a modern browser with WebGL 2 support.

```bash
git clone https://github.com/LINYEANSHU/microfactory.git
cd microfactory
npm ci
npm run dev
```

Open the address printed in the terminal, normally `http://localhost:5173`.
Choose a starter layout on first launch. Use the blueprint button to switch layouts.

```bash
npm run build       # output: dist/
npm run preview     # preview the production build
```

If Windows PowerShell blocks npm scripts, use `npm.cmd` for the same commands.

## Controls

| Input | Action |
| --- | --- |
| Left click / left-drag | Build or select / lay a conveyor run |
| Right-drag / middle-drag | Pan / orbit |
| Scroll / arrow keys | Zoom / pan |
| `1`–`0` | Select a building |
| `R` / `U` / `M` | Rotate / upgrade / move the selected machine |
| `E` / `Ctrl+Z` | Pick the hovered building / undo an edit |
| `X` / `Q` | Demolish tool / select tool |
| `Space` / `Escape` | Pause / cancel the current action |
| `?` / `F3` | Help / performance details |
| `H` / `P` | Photo mode / snapshot |

Narrow layouts switch panels through “Build” and “Overview”; “More” holds import, export and secondary actions.

## Saves and migration

Accept a rush contract in the Orders panel to earn a bonus for shipments made before its deadline. The contract clock stops when the game is paused.

The game autosaves every 20 seconds and when the page is hidden. Manual saving is also available. Saves preserve the active contract, pause state, speed, and camera. If the latest browser save is damaged, the game tries the previous one.
Frontier saves also retain the seed, restored plots, freight configuration, and project progress. Existing factories can choose a project in place.
Use JSON export/import under “More” for backups or migration. Snapshots include a machine currently being moved.
Imports load into an isolated simulation before replacing the active factory.

The Windows app stores data in `%APPDATA%\Entertainment Desktop\microfactory` by default. Browser saves are tied to the browser profile and site address.
Export `microfactory-save.json` to keep a long-lived factory.

## Verification and limits

```bash
npm run typecheck
npm test
npm run build
node --import tsx bench/belt-edit.mjs
```

The [edit benchmark](bench/belt-edit.mjs) rotates one of 512 belts and measures CPU time to update the scene. The renderer reuses the frame and surface geometry across edits. This benchmark excludes GPU drawing. Simulation runs at a fixed 30 Hz, with separate tests for inventory conservation.

The browser needs WebGL 2. The Windows app uses SwiftShader for software rendering. Try a smaller window if drawing is slow.

## Development entry points

On Windows x64 with Node.js 24, run `node desktop/build.cjs` to produce the desktop package in `desktop/dist/`. [Desktop build script](desktop/build.cjs)

`src/sim/` contains simulation and serialization, `src/render/` the scene and instanced drawing, and `src/ui/` the interface and synthesized audio.
See [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) for the product and design notes (Chinese).

## Contributors

[LINYEANSHU](https://github.com/LINYEANSHU)

## License and sources

Code: [MIT](LICENSE) © 2026 LINYEANSHU.
Built with [Three.js](https://threejs.org/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/) and [Vitest](https://vitest.dev/).
The UI bundles a [Rajdhani](https://fonts.google.com/specimen/Rajdhani) font subset; third-party code and fonts retain their respective licenses.
Gameplay draws inspiration from [Factorio](https://factorio.com/) and [shapez](https://shapez.io/).
