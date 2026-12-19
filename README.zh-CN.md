[English](README.md) · **简体中文** · [MIT](LICENSE) · [CI](https://github.com/LINYEANSHU/microfactory/actions/workflows/ci.yml)

[![微型工厂，起始港的完整机器人产线实景](assets/readme/harbor.jpg)](https://linyeanshu.github.io/microfactory/)

**[▶ 开始玩微型工厂](https://linyeanshu.github.io/microfactory/)**　 ·　 [Windows x64 · v1.0.0](https://github.com/LINYEANSHU/microfactory/releases/download/windows-v1.0.0/microfactory-windows-x64.zip)

## 从矿井到码头，跟着一只齿轮走

选「迷你齿轮入门线」，从采矿机跟着一块铁矿石走过熔炉和冲压机。第一只齿轮出货以后，试着亲手把工厂弄堵。

1. 按空格暂停。选中熔炉和冲压机之间的一格传送带，按 `R` 把它转个方向。
2. 继续运行。哪台机器会先断料？哪台会先塞满？打开统计面板验证你的猜想。
3. 按 `Ctrl+Z` 撤销转向，等队伍疏通，再试试换一条高速带。

| 下一班 | 可以试试 |
| --- | --- |
| **完整机器人产线** | 找出铁矿与铜矿的交汇点，跟着一台成品机器人入库。 |
| **双线高速工厂** | 比较两条线的队列长度，试着挪动一个分流器。 |
| **空白浮岛** | 自己铺第一条线，把蓝图链接发给朋友，看看你们的布局有什么不同。 |

**电脑较慢时**，打开「更多 → 流畅模式」。游戏会记住这个选择，关闭阴影、降低绘制分辨率，生产节拍保持不变。Windows 便携版需完整解压后启动 `MicroFactory.exe`。体验最新蓝图和流畅模式请用当前源码构建。

![微型工厂的三维车间、建造栏与生产统计](assets/readme/windows-desktop.webp)

## 产线为什么会堵

- **物品实际占位**：传送带有容量和最小间距，下游满载会阻挡上游，机器随之停工。
- **端口决定连接**：绿色箭头是输入、橙色箭头是输出；分流器、合流器和仓库调配流量。
- **加工带来价值**：铁矿与铜矿经过锭、齿轮、铜线、电路板，最终装成机器人出货。
- **扩产需要诊断**：统计面板显示利用率、出货速率和堵塞/缺料建议；机器可升至 3 级。
- **回收多余成品**：回收机沿制造树拆回原料锭，为积压物品提供另一条出路。

先把一条线接通，再观察缓冲区与瓶颈；订单和里程碑会给出后续目标。

在订单面板还可接受加急合同。接单后才开始计时和统计目标货物，按时交付可赚取额外奖金。暂停会冻结合同倒计时。

## 扩展到新区域

从右侧「区域与计划」选择路线与种子。两条路线都从 32×32 起始港出发。累计出口 6 个齿轮并支付 60 资金即可开放蕨谷，随后可以开放玻璃泽与望空台。点击已开放区域可以切换镜头。

- **科研远征**需要修复地表、出货测绘探针，再制造轨道载荷并在望空台发射。
- **自动化公司**需要完成常规订单、保留利润并建立跨区货运。制成调度单元后可以启用自动接收加急合同。

每个区域用潮流发电机独立供电。钴矿精炼同时产出合金和炉渣，用筛分器分开两股物料。化工塔将矿晶制成试剂，并把试剂与合金制成复合材料。将生态培养站放在棕色修复位上，送入炉渣和矿晶即可修复地表并继续生产培育基质。选中仓库可筛选入库物品，同频道货运收发站需分布在不同区域。

## 从源码运行浏览器版

需要 Node.js 22.12 或更新的 22.x（也支持 24.x）、npm 和支持 WebGL 2 的现代浏览器。

```bash
git clone https://github.com/LINYEANSHU/microfactory.git
cd microfactory
npm ci
npm run dev
```

打开终端显示的地址，默认是 `http://localhost:5173`。首次打开时选择开局蓝图，以后可在顶栏点击「蓝图」切换。

```bash
npm run build       # 输出 dist/
npm run preview     # 预览生产构建
```

Windows PowerShell 如拦截 npm 脚本，可使用 `npm.cmd` 执行相同命令。

## 操作

| 输入 | 功能 |
| --- | --- |
| 左键 / 左键拖动 | 建造或选择 / 连续铺传送带 |
| 右键拖动 / 中键拖动 | 平移 / 旋转视角 |
| 滚轮 / 方向键 | 缩放 / 平移 |
| `1`–`0` | 选择建筑 |
| `R` / `U` / `M` | 旋转 / 升级 / 搬移选中机器 |
| `E` / `Ctrl+Z` | 吸取建筑类型 / 撤销编辑 |
| `X` / `Q` | 拆除工具 / 选择工具 |
| `Space` / `Escape` | 暂停 / 取消当前操作 |
| `?` / `F3` | 帮助 / 性能详情 |
| `H` / `P` | 拍照模式 / 截图 |

窄屏通过「建造」「概览」切换面板；导入、导出和其他次要操作收在「更多」。

## 存档与迁移

每 20 秒及页面隐藏时自动保存，也可手动保存。存档会保留加急合同、暂停与倍速设置以及镜头位置。
区域存档还保留地图种子、开放区域、修复进度、货运频道和计划阶段。旧存档可在现有工厂上直接选择计划。
如果最新浏览器存档损坏，游戏会尝试恢复上一份。
「更多」中的 JSON 导出/导入用于备份与跨浏览器迁移；搬移中的机器也会写入快照。
导入先在独立模拟中加载，通过后才替换当前工厂。

Windows 桌面版默认在 `%APPDATA%\Entertainment Desktop\microfactory` 保存数据。浏览器版的存档随浏览器配置和站点地址保存。
长期保留的工厂请导出 `microfactory-save.json`。

## 验证与边界

```bash
npm run typecheck
npm test
npm run build
node --import tsx bench/belt-edit.mjs
```

[编辑基准](bench/belt-edit.mjs) 每次在 512 格传送带里转动一格，测量更新场景的 CPU 用时。编辑时重复使用带架和表面几何体。这个测试不计 GPU 绘制时间。生产模拟以固定的 30 Hz 步长运行，另有测试核对物品守恒。

浏览器版需要 WebGL 2。Windows 桌面版使用 SwiftShader 软件渲染，绘制较慢时可以缩小窗口。

## 开发入口

在 Windows x64 上使用 Node.js 24 运行 `node desktop/build.cjs`，桌面包生成到 `desktop/dist/`。[桌面构建脚本](desktop/build.cjs)

`src/sim/` 是模拟和序列化，`src/render/` 是场景与实例化绘制，`src/ui/` 是界面与合成音效。
规则与产品定位见 [PRODUCT.md](PRODUCT.md)，设计说明见 [DESIGN.md](DESIGN.md)。

## 贡献者

[LINYEANSHU](https://github.com/LINYEANSHU)

## 许可与来源

代码采用 [MIT](LICENSE) © 2026 LINYEANSHU。
使用 [Three.js](https://threejs.org/)、[TypeScript](https://www.typescriptlang.org/)、[Vite](https://vite.dev/) 和 [Vitest](https://vitest.dev/)。
界面自托管 [Rajdhani](https://fonts.google.com/specimen/Rajdhani) 字体子集；第三方代码与字体遵循各自许可。
玩法受到 [Factorio](https://factorio.com/) 和 [shapez](https://shapez.io/) 启发。
