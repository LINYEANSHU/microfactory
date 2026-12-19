import assert from 'node:assert/strict';
import * as THREE from 'three';
import { test, vi } from 'vitest';
import { FactoryView } from '../render/view';
import type { World } from '../render/world';
import { cellX, cellZ } from '../render/materials';
import { Sim } from '../sim/engine';
import { DIRS } from '../core/defs';

// 仅替换需要 DOM 的纹理画布，其余使用真实 Three.js 几何体与变换。
vi.mock('../render/materials', async importOriginal => ({
  ...await importOriginal<typeof import('../render/materials')>(),
  makeBeltTexture: () => new THREE.Texture(),
}));

function factory() {
  const sim = new Sim();
  const view = new FactoryView({ scene: new THREE.Scene() } as World, sim);
  return { sim, view };
}

test('铺带、旋转、升级、拆除复用网格，更新实例范围和裁剪边界', () => {
  const { sim, view } = factory();
  const belt = sim.place('belt', 2, 3, 0);
  belt.items!.push({ ty: 'iron_ore', p: 0.5, entry: 0 });
  view.update(0, 0);
  const meshes = [...view.beltRoot.children] as THREE.InstancedMesh[];
  const [frame, surface, turbo, turboSurface] = meshes;
  assert.equal(frame.instanceMatrix, surface.instanceMatrix);
  assert.equal(turbo.instanceMatrix, turboSurface.instanceMatrix);
  assert.deepEqual(meshes.map(m => m.count), [1, 1, 0, 0]);
  const item = view.itemRoot.children.find(m => m.visible) as THREE.InstancedMesh;
  assert.deepEqual(item.instanceMatrix.updateRanges, [{ start: 0, count: 16 }]);

  belt.rot = 1;
  view.onRotated(belt);
  view.onPlaced(sim.place('belt', 31, 31, 2));
  view.update(0, 0);
  assert.deepEqual(meshes.map(m => m.count), [2, 2, 0, 0]);
  assert.deepEqual(frame.instanceMatrix.updateRanges, [{ start: 0, count: 32 }]);
  const matrix = new THREE.Matrix4();
  surface.getMatrixAt(0, matrix);
  const end = new THREE.Vector3(1, 0, 0).applyMatrix4(matrix);
  assert.ok(end.distanceTo(new THREE.Vector3(cellX(2), 0, cellZ(3) + 1)) < 1e-6);
  assert.ok(surface.boundingSphere!.containsPoint(new THREE.Vector3(cellX(31), 0, cellZ(31))));

  const upgraded = sim.place('turbo', 2, 3, 1);
  view.onPlaced(upgraded);
  view.update(0, 0);
  assert.deepEqual(meshes.map(m => m.count), [1, 1, 1, 1]);
  sim.remove(2, 3);
  view.onRemoved(upgraded);
  view.update(0, 0);
  assert.equal(item.visible, false);
  assert.deepEqual(meshes.map(m => m.visible), [true, true, false, false]);
  view.reset();
  assert.ok(meshes.every((m, i) => !m.visible && m === view.beltRoot.children[i]));
});

test('预览和选中状态下，熔炼炉端口随机器位置及四个朝向同步变化', () => {
  const { sim, view } = factory();
  const furnace = sim.place('furnace', 13, 7, 3);
  const center = new THREE.Vector3(cellX(furnace.x), 0.2, cellZ(furnace.y));
  for (const rot of [3, 0, 1, 2] as const) {
    furnace.rot = rot;
    view.setGhost(furnace.kind, rot, true);
    view.positionGhost(furnace);
    view.setSelection(furnace);
    const direction = new THREE.Vector3(DIRS[rot].x, 0, DIRS[rot].y);
    const arrows: THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial>[] = [];
    view.overlayRoot.traverse(obj => {
      if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.ConeGeometry) arrows.push(obj);
    });
    assert.equal(arrows.length, 4);
    for (const arrow of arrows) {
      const input = arrow.material.color.getHex() === 0x4ade80;
      const target = center.clone().addScaledVector(direction, input ? -0.58 : 0.58);
      assert.ok(arrow.getWorldPosition(new THREE.Vector3()).distanceTo(target) < 1e-6);
      const tip = new THREE.Vector3(0, 1, 0).applyQuaternion(arrow.getWorldQuaternion(new THREE.Quaternion()));
      assert.ok(tip.distanceTo(direction) < 1e-6);
    }
  }
});
