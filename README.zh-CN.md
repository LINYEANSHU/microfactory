<div align="center">

# MicroFactory · 微型工厂 3D 自动化沙盒

**等距 3D 工业物流与自动化沙盒 — 实例化传送带、双路线种子战役、可分享 `#bp` 蓝图与 Windows 便携桌面版**

[![在线试玩](https://img.shields.io/badge/在线试玩-开始玩微型工厂-f59e0b?style=for-the-badge&logo=googlechrome&logoColor=white)](https://linyeanshu.github.io/microfactory/)
[![Windows v1.1.0](https://img.shields.io/badge/Windows_x64-v1.1.0_便携版-0078d4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/LINYEANSHU/microfactory/releases/tag/windows-v1.1.0)
[![CI](https://img.shields.io/github/actions/workflow/status/LINYEANSHU/microfactory/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/LINYEANSHU/microfactory/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

[English](README.md) · **简体中文** · [版本发布](https://github.com/LINYEANSHU/microfactory/releases) · [下载 Windows x64 v1.1.0](https://github.com/LINYEANSHU/microfactory/releases/download/windows-v1.1.0/microfactory-windows-x64.zip)

<br />

<a href="https://linyeanshu.github.io/microfactory/">
  <img src="assets/readme/harbor.jpg" alt="微型工厂：起始港 32x32 完整机器人产线实景" width="100%" />
</a>

<br />

**[▶ 浏览器在线试玩](https://linyeanshu.github.io/microfactory/)** &nbsp;·&nbsp; **[⬇ 下载 Windows x64 v1.1.0](https://github.com/LINYEANSHU/microfactory/releases/download/windows-v1.1.0/microfactory-windows-x64.zip)**

</div>

---

> [!TIP]
> **`v1.1.0` 更新亮点：** 传送带编辑全面实例化渲染提速、端口输入输出箭头精准对齐、持久化「流畅模式」适配核显笔记本、开局蓝图与 `#bp` 链接分享、双路线跨区种子战役（**科研远征** / **自动化公司**）、加急合同与双槽容错存档，以及同步更新的 **Windows x64 `v1.1.0` 便携桌面版**。

## ✨ 核心亮点

| 特性 | 实际体验 |
| --- | --- |
| **真实占位传送带物流** | 矿石、锭、齿轮、电路板与机器人在固定 30 Hz 节拍下按真实间距流动，下游满载自然反压上游并触发停机诊断。 |
| **开局蓝图与一键分享** | 内置「迷你齿轮入门线」「完整机器人产线」「双线高速工厂」「空白浮岛」，支持 `#bp` 分享链接与 JSON 蓝图导入导出。 |
| **双路线多区域种子战役** | 从 32×32 起始港扩张至**蕨谷、玻璃泽、望空台**：既可走「科研远征」修复生态并发射轨道载荷，也可走「自动化公司」搭建跨区货运与自动加急调度。 |
| **瓶颈诊断与回收拆解** | 统计面板实时给出机器利用率、出货速率、缺料/堵塞定位建议；机器可升至 3 级，回收机可沿制造树拆回原料锭。 |
| **实例化渲染 + 流畅模式** | 传送带编辑复用带架与表面几何体；低配电脑开启「更多 → 流畅模式」可降分辨率并关闭阴影，同时保持完整 30 Hz 生产节拍。 |

---

## 🎮 60 秒值班体验：跟着一只齿轮从矿井到码头

1. 打开 **[微型工厂](https://linyeanshu.github.io/microfactory/)**，选择「迷你齿轮入门线」，观察铁矿从采矿机流经熔炉与冲压机。
2. 第一只齿轮出货后按 `Space` 暂停，选中熔炉与冲压机之间一格传送带，按 `R` 旋转制造一次“人为堵塞”。
3. 继续运行并打开统计面板，验证哪台机器先断料、哪台先塞满。
4. 按 `Ctrl+Z` 撤销旋转，等待队列疏通后尝试升级高速带或切换「完整机器人产线」。

---

## 📦 快速开始

### 方式一：下载 Windows x64 便携版（`v1.1.0`）

1. 下载 **[microfactory-windows-x64.zip（`windows-v1.1.0`）](https://github.com/LINYEANSHU/microfactory/releases/download/windows-v1.1.0/microfactory-windows-x64.zip)**。
2. 完整解压后双击 **`MicroFactory.exe`** 启动。

### 方式二：从源码本地运行（Node.js 22.12+ / 24+）

```bash
git clone https://github.com/LINYEANSHU/microfactory.git
cd microfactory
npm ci
npm run dev
```

打开终端提示地址（默认 `http://localhost:5173`）。生产构建命令：

```bash
npm run build       # 输出 dist/
npm run preview     # 预览生产构建
```

*(Windows PowerShell 如限制 npm 脚本，可改用 `npm.cmd`。)*

---

## 🌍 跨区域战役与进阶产线

在右侧「区域与计划」选择路线与地图种子。在起始港累计出货 6 个齿轮并支付 60 资金后，依次解锁**蕨谷**、**玻璃泽**与**望空台**：

- **科研远征：** 钴矿精炼分选合金与炉渣，化工塔合成试剂与复合材料，生态培养站修复棕色地块，出货测绘探针并从望空台发射轨道载荷。
- **自动化公司：** 完成订单、保持盈利、建立跨区同频道货运网络，并部署调度单元自动承接加急合同。

---

## ⌨️ 操作速查与存档机制

| 输入 | 功能 |
| --- | --- |
| 左键 / 左键拖动 | 建造或选中 / 连续铺设传送带 |
| 右键拖动 / 中键拖动 | 平移 / 环绕旋转视角 |
| 滚轮 / 方向键 | 缩放 / 平移 |
| `1`–`0` | 选择建筑 |
| `R` / `U` / `M` | 旋转 / 升级 / 搬移选中机器 |
| `E` / `Ctrl+Z` | 吸取悬停建筑 / 撤销编辑 |
| `X` / `Q` | 拆除工具 / 选择工具 |
| `Space` / `Escape` | 暂停 / 取消当前操作 |
| `?` / `F3` / `H` / `P` | 帮助 / 性能浮层 / 拍照模式 / 截图 |

每 20 秒及切换标签页时自动存档，若最新存档损坏会自动回退上一份备份。可通过「更多 → 导出/导入 JSON」（`microfactory-save.json`）在浏览器与 Windows 桌面版（`%APPDATA%\Entertainment Desktop\microfactory`）之间迁移存档。

---

## 🧪 验证测试与架构目录

```bash
npm run typecheck
npm test
npm run build
node --import tsx bench/belt-edit.mjs
```

- `src/sim/` — 固定 30 Hz 物流模拟、区域战役、加急合同与严格校验的序列化
- `src/render/` — Three.js 场景、实例化传送带与建筑网格渲染
- `src/ui/` — HUD 面板、蓝图分享、产线诊断与合成音效
- [PRODUCT.md](PRODUCT.md) / [DESIGN.md](DESIGN.md) — 产品规则与设计文档

构建 Windows x64 便携桌面版（需 Node.js 24+，输出至 `desktop/dist/`）：

```bash
node desktop/build.cjs
```

---

## 🖼️ 界面预览

<details>
<summary>展开查看桌面端与移动端界面</summary>

<br />

**三维车间、建造栏与生产统计**

![微型工厂 Windows 桌面版](assets/readme/windows-desktop.webp)

**浏览器桌面端**

![微型工厂浏览器界面](assets/readme/current-desktop.png)

**移动端界面**

<img src="assets/readme/current-mobile.png" width="360" alt="微型工厂移动端界面" />

</details>

---

## 贡献者

- [LINYEANSHU](https://github.com/LINYEANSHU)

## 许可与第三方说明

代码采用 [MIT](LICENSE) © 2026 LINYEANSHU。基于 [Three.js](https://threejs.org/)、[TypeScript](https://www.typescriptlang.org/)、[Vite](https://vite.dev/) 与 [Vitest](https://vitest.dev/) 构建，内置 [Rajdhani](https://fonts.google.com/specimen/Rajdhani) 字体子集，第三方库与字体遵循各自许可。玩法灵感致敬 [Factorio](https://factorio.com/) 与 [shapez](https://shapez.io/)。
