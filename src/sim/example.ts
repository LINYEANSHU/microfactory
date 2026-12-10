// ============================================================
// MicroFactory · 精选开局蓝图库
// 1. mini_gear  — 迷你齿轮入门线（采矿 → 熔炼 → 冲压 → 出货）
// 2. full_robot — 完整机器人生产线（原示例工厂）
// 3. dual_robot — 双线高速机器人工厂（双产线 + 高速干线 + 分流/合流）
// 4. blank      — 空白浮岛（从零自由建造）
// ============================================================
import { Sim } from './engine';
import { EntKind, Dir } from '../core/defs';

export type BlueprintId = 'mini_gear' | 'full_robot' | 'dual_robot' | 'blank';

export const STARTER_BLUEPRINTS: ReadonlyArray<BlueprintId> = [
  'mini_gear',
  'full_robot',
  'dual_robot',
  'blank',
];

type MachineSpec = [EntKind, number, number, Dir];
type BeltSpec = [number, number, Dir, boolean?];

// ---------------- 1. 迷你齿轮入门线 ----------------
export const MINI_GEAR_MACHINES: MachineSpec[] = [
  ['extractor', 5, 28, 3], // 铁矿采矿机
  ['furnace', 5, 24, 3],   // 铁熔炉
  ['press', 5, 21, 3],     // 齿轮冲压机
  ['export', 5, 17, 0],    // 出货终端
];

export const MINI_GEAR_BELTS: BeltSpec[] = [
  [5, 27, 3], [5, 26, 3], [5, 25, 3],
  [5, 23, 3], [5, 22, 3],
  [5, 20, 3], [5, 19, 3], [5, 18, 3],
];

// ---------------- 2. 完整机器人生产线（原示例工厂） ----------------
// [类型, x, y, rot]  rot: 0东 1南 2西 3北
export const EXAMPLE_MACHINES: MachineSpec[] = [
  ['extractor', 5, 28, 3],   // 铁矿采矿机
  ['extractor', 25, 28, 3],  // 铜矿采矿机
  ['furnace', 5, 21, 3],     // 铁熔炉 1
  ['furnace', 7, 22, 3],     // 铁熔炉 2
  ['furnace', 25, 21, 3],    // 铜熔炉
  ['press', 6, 15, 3],       // 齿轮冲压 1
  ['press', 8, 16, 3],       // 齿轮冲压 2
  ['press', 25, 17, 3],      // 铜线冲压
  ['splitter', 5, 23, 3],    // 矿石分流
  ['splitter', 6, 17, 3],    // 铁锭分流
  ['splitter', 7, 11, 3],    // 齿轮分流
  ['merger', 6, 19, 3],      // 铁锭合流
  ['merger', 7, 13, 3],      // 齿轮合流
  ['assembler', 10, 12, 0],  // 电路板装配
  ['assembler', 12, 9, 2],   // 机器人装配
  ['storage', 10, 6, 0],     // 成品仓库
  ['export', 8, 6, 0],       // 出货终端
];

// [x, y, rot, turbo?]
export const EXAMPLE_BELTS: BeltSpec[] = [
  // 铁矿干线（高速）
  [5, 27, 3, true], [5, 26, 3, true], [5, 25, 3, true], [5, 24, 3, true],
  // 分流 → 两座铁熔炉
  [5, 22, 3],
  [5, 20, 3], [5, 19, 0],
  [6, 23, 0], [7, 23, 3],
  [7, 21, 3], [7, 20, 3], [7, 19, 2],
  // 铁锭合流 → 分流 → 两座齿轮冲压
  [6, 18, 3],
  [6, 16, 3],
  [6, 14, 3], [6, 13, 0],
  [7, 17, 0], [8, 17, 3],
  [8, 15, 3], [8, 14, 3], [8, 13, 2],
  // 齿轮合流 → 分流
  [7, 12, 3],
  // 齿轮 → 机器人装配机（正面输入）
  [7, 10, 3], [7, 9, 0], [8, 9, 0], [9, 9, 1], [9, 10, 0], [10, 10, 0], [11, 10, 0], [12, 10, 3],
  // 齿轮 → 电路板装配机（正面输入）
  [8, 11, 0], [9, 11, 0], [10, 11, 1],
  // 铜线 → 电路板装配机（左侧输入）
  [9, 12, 0],
  // 电路板 → 机器人装配机（左侧输入）
  [11, 12, 0], [12, 12, 0], [13, 12, 3], [13, 11, 3], [13, 10, 3], [13, 9, 2],
  // 机器人 → 仓库 → 出货
  [11, 9, 2], [10, 9, 3], [10, 8, 3], [10, 7, 3],
  [9, 6, 2],
  // 铜矿干线（高速）
  [25, 27, 3, true], [25, 26, 3, true], [25, 25, 3, true], [25, 24, 3, true], [25, 23, 3, true], [25, 22, 3, true],
  // 铜熔炉 → 铜线冲压
  [25, 20, 3], [25, 19, 3], [25, 18, 3],
  // 铜线干线（高速）一路向西
  [25, 16, 2, true],
  [24, 16, 2, true], [23, 16, 2, true], [22, 16, 2, true], [21, 16, 2, true], [20, 16, 2, true],
  [19, 16, 2, true], [18, 16, 2, true], [17, 16, 2, true], [16, 16, 2, true], [15, 16, 2, true],
  [14, 16, 2, true], [13, 16, 2, true], [12, 16, 2, true], [11, 16, 2, true], [10, 16, 2, true],
  [9, 16, 3, true], [9, 15, 3, true], [9, 14, 3, true], [9, 13, 3, true],
];

// ---------------- 3. 双线高速机器人工厂 ----------------
// 两条独立并行矿脉→机器人产线，零交叉，全高速干线 + 分流/合流演示（≈24 机器人/分）
export const DUAL_ROBOT_MACHINES: MachineSpec[] = [
  // 北线（外环）：铁矿 A (5,28) + 铜矿 B (26,28) → 装配 (16,9)/(16,6) → 仓库/出货 (16,4)/(16,2)
  ['extractor', 5, 28, 3],
  ['splitter', 5, 23, 3],
  ['furnace', 5, 21, 3],
  ['furnace', 7, 22, 3],
  ['merger', 6, 19, 3],
  ['splitter', 6, 17, 3],
  ['press', 6, 15, 3],
  ['press', 8, 16, 3],
  ['merger', 7, 13, 3],
  ['splitter', 14, 8, 0],
  ['extractor', 26, 28, 3],
  ['furnace', 26, 23, 3],
  ['press', 26, 21, 3],
  ['assembler', 16, 9, 3],   // 电路板装配 1（背=南铜线，左=西齿轮）
  ['assembler', 16, 6, 3],   // 机器人装配 1（背=南电路板，左=西齿轮）
  ['storage', 16, 4, 3],
  ['export', 16, 2, 0],

  // 南线（内环）：铁矿 B (10,28) + 铜矿 A (24,28) → 装配 (17,14)/(17,17) → 仓库/出货 (19,17)/(21,17)
  ['extractor', 10, 28, 3],
  ['splitter', 10, 23, 3],
  ['furnace', 10, 21, 3],
  ['furnace', 12, 22, 3],
  ['merger', 11, 19, 3],
  ['splitter', 11, 17, 3],
  ['press', 11, 15, 3],
  ['press', 13, 16, 3],
  ['merger', 12, 13, 3],
  ['splitter', 15, 12, 0],
  ['extractor', 24, 28, 3],
  ['furnace', 24, 23, 3],
  ['press', 24, 21, 3],
  ['assembler', 17, 14, 1],  // 电路板装配 2（背=北齿轮，左=东铜线）
  ['assembler', 17, 17, 0],  // 机器人装配 2（背=西齿轮，左=北电路板）
  ['storage', 19, 17, 0],
  ['export', 21, 17, 0],
];

export const DUAL_ROBOT_BELTS: BeltSpec[] = [
  // ---- 北线铁矿 → 熔炉 → 冲压 ----
  [5, 27, 3, true], [5, 26, 3, true], [5, 25, 3, true], [5, 24, 3, true],
  [5, 22, 3], [5, 20, 3], [5, 19, 0],
  [6, 23, 0], [7, 23, 3], [7, 21, 3], [7, 20, 3], [7, 19, 2],
  [6, 18, 3, true],
  [6, 16, 3], [6, 14, 3], [6, 13, 0],
  [7, 17, 0], [8, 17, 3], [8, 15, 3], [8, 14, 3], [8, 13, 2],
  // 北线齿轮高速干线 → 分流器 (14,8)
  [7, 12, 3, true], [7, 11, 3, true], [7, 10, 3, true], [7, 9, 3, true],
  [7, 8, 0, true], [8, 8, 0, true], [9, 8, 0, true], [10, 8, 0, true],
  [11, 8, 0, true], [12, 8, 0, true], [13, 8, 0, true],
  // 齿轮分流 → 电路板1 / 机器人1
  [14, 9, 0, true], [15, 9, 0, true],
  [14, 7, 3, true], [14, 6, 0, true], [15, 6, 0, true],
  // 北线铜矿 → 熔炉 → 冲压 → 铜线高速干线 → 电路板1
  [26, 27, 3, true], [26, 26, 3, true], [26, 25, 3, true], [26, 24, 3, true],
  [26, 22, 3, true],
  [26, 20, 3, true], [26, 19, 3, true], [26, 18, 3, true], [26, 17, 3, true], [26, 16, 3, true],
  [26, 15, 3, true], [26, 14, 3, true], [26, 13, 3, true], [26, 12, 3, true], [26, 11, 3, true],
  [26, 10, 2, true], [25, 10, 2, true], [24, 10, 2, true], [23, 10, 2, true], [22, 10, 2, true],
  [21, 10, 2, true], [20, 10, 2, true], [19, 10, 2, true], [18, 10, 2, true], [17, 10, 2, true],
  [16, 10, 3, true],
  // 北线电路板1 → 机器人1 → 仓库 → 出货
  [16, 8, 3, true], [16, 7, 3, true],
  [16, 5, 3, true], [16, 3, 3, true],

  // ---- 南线铁矿 → 熔炉 → 冲压 ----
  [10, 27, 3, true], [10, 26, 3, true], [10, 25, 3, true], [10, 24, 3, true],
  [10, 22, 3], [10, 20, 3], [10, 19, 0],
  [11, 23, 0], [12, 23, 3], [12, 21, 3], [12, 20, 3], [12, 19, 2],
  [11, 18, 3, true],
  [11, 16, 3], [11, 14, 3], [11, 13, 0],
  [12, 17, 0], [13, 17, 3], [13, 15, 3], [13, 14, 3], [13, 13, 2],
  // 南线齿轮高速干线 → 分流器 (15,12)
  [12, 12, 0, true], [13, 12, 0, true], [14, 12, 0, true],
  // 齿轮分流 → 电路板2（北输入）/ 机器人2（西输入）
  [16, 12, 0, true], [17, 12, 1, true], [17, 13, 1, true],
  [15, 13, 1, true], [15, 14, 1, true], [15, 15, 1, true], [15, 16, 1, true],
  [15, 17, 0, true], [16, 17, 0, true],
  // 南线铜矿 → 熔炉 → 冲压 → 铜线高速干线 → 电路板2（东输入）
  [24, 27, 3, true], [24, 26, 3, true], [24, 25, 3, true], [24, 24, 3, true],
  [24, 22, 3, true],
  [24, 20, 3, true], [24, 19, 3, true], [24, 18, 3, true], [24, 17, 3, true], [24, 16, 3, true], [24, 15, 3, true],
  [24, 14, 2, true], [23, 14, 2, true], [22, 14, 2, true], [21, 14, 2, true], [20, 14, 2, true], [19, 14, 2, true], [18, 14, 2, true],
  // 南线电路板2 → 机器人2 → 仓库 → 出货
  [17, 15, 1, true], [17, 16, 1, true],
  [18, 17, 0, true], [20, 17, 0, true],
];

function placeLayout(sim: Sim, machines: MachineSpec[], belts: BeltSpec[], label: string) {
  for (const [k, x, y, r] of machines) {
    if (!sim.canPlace(k, x, y)) throw new Error(`${label}冲突: ${k} @ ${x},${y}`);
    sim.place(k, x, y, r);
  }
  for (const [x, y, r, turbo] of belts) {
    const kind: EntKind = turbo ? 'turbo' : 'belt';
    if (!sim.canPlace(kind, x, y)) throw new Error(`${label}传送带冲突: @ ${x},${y}`);
    sim.place(kind, x, y, r);
  }
}

export function buildMiniGear(sim: Sim) {
  placeLayout(sim, MINI_GEAR_MACHINES, MINI_GEAR_BELTS, '迷你齿轮线');
}

export function buildExample(sim: Sim) {
  placeLayout(sim, EXAMPLE_MACHINES, EXAMPLE_BELTS, '示例工厂');
}

export function buildDualRobot(sim: Sim) {
  placeLayout(sim, DUAL_ROBOT_MACHINES, DUAL_ROBOT_BELTS, '双线机器人工厂');
}

export function buildBlueprint(sim: Sim, id: BlueprintId) {
  switch (id) {
    case 'mini_gear': buildMiniGear(sim); break;
    case 'full_robot': buildExample(sim); break;
    case 'dual_robot': buildDualRobot(sim); break;
    case 'blank': break;
  }
}
