// ============================================================
// MicroFactory · 新特性单元测试（精选开局蓝图 / 原地传送带升级 / #bp= 蓝图分享链接）
// ============================================================
import assert from 'node:assert';
import { test } from 'vitest';
import { Sim } from '../sim/engine';
import { buildBlueprint, buildDualRobot, buildMiniGear, STARTER_BLUEPRINTS } from '../sim/example';
import { BLUEPRINT_HASH_PREFIX, decodeBlueprintHash, encodeBlueprintHash } from '../sim/save';
import { ITEM_ORDER } from '../core/defs';

const DT = 1 / 30;

function run(sim: Sim, seconds: number, checkEvery = 15) {
  for (let s = 0; s < seconds; s++) {
    for (let t = 0; t < 30; t++) sim.tick(DT);
    if (checkEvery > 0 && (s + 1) % checkEvery === 0) {
      assert.strictEqual(sim.conservationError(), 0, `守恒失败 @${sim.time.toFixed(0)}s`);
    }
  }
}

test('迷你齿轮入门线：采矿 → 熔炼 → 冲压 → 出货正常产出齿轮且守恒', () => {
  const sim = new Sim();
  buildMiniGear(sim);
  assert.strictEqual(sim.procs.length, 3);
  assert.strictEqual(sim.terminals.length, 1);
  assert.strictEqual(sim.belts.length, 8);
  run(sim, 120);
  assert.ok(sim.ledger.exported.gear >= 25, `120s 应出货 ≥25 齿轮，实际 ${sim.ledger.exported.gear}`);
  assert.strictEqual(sim.conservationError(), 0);
});

test('双线高速机器人工厂：零冲突、双倍产能（≥18 机器人/分）且守恒', () => {
  const sim = new Sim();
  buildDualRobot(sim);
  run(sim, 360, 30);
  const robots = sim.ledger.exported.robot;
  const rate = sim.exportPerMin('robot');
  assert.ok(robots >= 80, `360s 双线应出货 ≥80 机器人，实际 ${robots}`);
  assert.ok(rate >= 18, `稳态产能应 ≥18 机器人/分，实际 ${rate.toFixed(1)}/分`);
  assert.strictEqual(sim.conservationError(), 0);
});

test('所有开局蓝图均可通过 buildBlueprint 正常构建', () => {
  for (const id of STARTER_BLUEPRINTS) {
    const sim = new Sim();
    buildBlueprint(sim, id);
    if (id === 'blank') {
      assert.strictEqual(sim.procs.length + sim.belts.length + sim.nodes.length + sim.terminals.length, 0);
    } else {
      assert.ok(sim.procs.length > 0 && sim.belts.length > 0);
      run(sim, 30, 15);
      assert.strictEqual(sim.conservationError(), 0);
    }
  }
});

test('原地传送带升级（belt ↔ turbo）：保留朝向与在途物品、不重复实体且守恒', () => {
  const sim = new Sim();
  sim.place('extractor', 5, 28, 3);
  sim.place('belt', 5, 27, 3);
  sim.place('belt', 5, 26, 0); // 拐弯向东
  sim.place('belt', 6, 26, 0);
  sim.place('export', 7, 26, 0);
  run(sim, 20, 10);

  const beforeBelts = sim.belts.length;
  const corner = sim.get(5, 26)!;
  const cornerRot = corner.rot;
  const cornerItems = corner.items!.map(i => i.ty);

  // 原地升级普通带 → 高速带（模拟主流程保留原朝向）
  assert.strictEqual(sim.canPlace('turbo', 5, 26), true);
  sim.place('turbo', 5, 26, cornerRot);
  const upgraded = sim.get(5, 26)!;
  assert.strictEqual(upgraded.kind, 'turbo');
  assert.strictEqual(upgraded.rot, cornerRot, '升级后应保留原朝向');
  assert.deepStrictEqual(upgraded.items!.map(i => i.ty), cornerItems, '升级后应保留在途物品');
  assert.strictEqual(sim.belts.length, beforeBelts, '不应产生重复实体');

  // 原地降级高速带 → 普通带
  assert.strictEqual(sim.canPlace('belt', 5, 26), true);
  sim.place('belt', 5, 26, upgraded.rot);
  assert.strictEqual(sim.get(5, 26)!.kind, 'belt');
  assert.strictEqual(sim.get(5, 26)!.rot, cornerRot);
  assert.strictEqual(sim.belts.length, beforeBelts);

  run(sim, 30, 10);
  assert.strictEqual(sim.conservationError(), 0);
  assert.ok(sim.ledger.exported.iron_ore > 10);
});

test('分享蓝图 URL（#bp=...）：紧凑 UTF-8 base64url 往返无损恢复与容错', () => {
  const sim = new Sim();
  buildMiniGear(sim);
  run(sim, 45, 15);

  const encoded = encodeBlueprintHash(sim.serialize());
  assert.ok(/^[A-Za-z0-9_-]+$/.test(encoded), '应为严格 base64url（无 + / =）');

  const decoded = decodeBlueprintHash(BLUEPRINT_HASH_PREFIX + encoded);
  assert.ok(decoded !== null);
  assert.strictEqual(decoded.sim.procs.length, sim.procs.length);
  assert.strictEqual(decoded.sim.belts.length, sim.belts.length);
  assert.strictEqual(decoded.sim.credits, sim.credits);
  assert.strictEqual(decoded.sim.conservationError(), 0);

  const live1 = ITEM_ORDER.reduce((a, k) => a + sim.liveCount()[k], 0);
  const live2 = ITEM_ORDER.reduce((a, k) => a + decoded.sim.liveCount()[k], 0);
  assert.strictEqual(live2, live1, '在途物品数量应完全还原');

  assert.strictEqual(decodeBlueprintHash(''), null);
  assert.strictEqual(decodeBlueprintHash('#other=123'), null);
  assert.throws(() => decodeBlueprintHash('#bp=!!!invalid!!!'));
});
