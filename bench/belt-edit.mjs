// Run from the repository root with Node.js 24 and npm dependencies installed.
// node --import tsx bench/belt-edit.mjs
// To time an older checkout, use the same file in that checkout's bench/ folder.
import { Scene } from 'three';
import { FactoryView } from '../src/render/view.ts';
import { Sim } from '../src/sim/engine.ts';

// Only the texture painter needs a canvas. No WebGL calls are timed here.
const ctx = new Proxy({}, { get: () => () => {} });
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const sim = new Sim();
const view = new FactoryView({ scene: new Scene() }, sim);
for (let i = 0; i < 512; i++) sim.place(i % 3 ? 'belt' : 'turbo', i % 32, i >> 5, i % 4);

function turn(i) {
  const belt = sim.belts[i % 512];
  belt.rot = (belt.rot + 1) % 4;
  view.onRotated(belt);
  view.update(0, 0);
}
for (let i = 0; i < 15; i++) turn(i);
const ms = [];
for (let i = 0; i < 100; i++) {
  const start = performance.now();
  turn(i);
  ms.push(performance.now() - start);
}
ms.sort((a, b) => a - b);
console.log('Rotate one of 512 belts, CPU view update only (ms)', { p50: ms[50], p95: ms[95] });
