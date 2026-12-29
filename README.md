<div align="center">

# MicroFactory · 3D Factory Automation Sandbox

**Isometric Three.js Logistics & Automation Game — Seeded Frontier Campaigns, Instanced Belts, Shareable `#bp` Blueprints & Windows Desktop**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Play_MicroFactory-f59e0b?style=for-the-badge&logo=googlechrome&logoColor=white)](https://linyeanshu.github.io/microfactory/)
[![Windows v1.1.0](https://img.shields.io/badge/Windows_x64-v1.1.0_Portable-0078d4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/LINYEANSHU/microfactory/releases/tag/windows-v1.1.0)
[![CI](https://img.shields.io/github/actions/workflow/status/LINYEANSHU/microfactory/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/LINYEANSHU/microfactory/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

**English** · [简体中文](README.zh-CN.md) · [Releases](https://github.com/LINYEANSHU/microfactory/releases) · [Windows Desktop v1.1.0](https://github.com/LINYEANSHU/microfactory/releases/download/windows-v1.1.0/microfactory-windows-x64.zip)

<br />

<a href="https://linyeanshu.github.io/microfactory/">
  <img src="assets/readme/harbor.jpg" alt="MicroFactory — Isometric 3D robot production line on the 32x32 Harbor island" width="100%" />
</a>

<br />

**[▶ Play Live in Browser](https://linyeanshu.github.io/microfactory/)** &nbsp;·&nbsp; **[⬇ Download Windows x64 v1.1.0](https://github.com/LINYEANSHU/microfactory/releases/download/windows-v1.1.0/microfactory-windows-x64.zip)**

</div>

---

> [!TIP]
> **What's New in `v1.1.0`:** Instanced conveyor rendering for smooth live belt edits, aligned port direction arrows, persistent **Performance mode** for integrated GPUs, starter blueprints & shareable `#bp` links, two multi-region seeded campaigns (**Research Expedition** & **Automation Company**), rush contracts with resilient backup saves, and an updated portable Windows x64 desktop build.

## ✨ Highlights

| Capability | What You Get |
| --- | --- |
| **Physical Belt Logistics** | Every ore, ingot, gear, circuit, and robot occupies real belt spacing at a fixed 30 Hz simulation tick — downstream congestion backs up upstream lines naturally. |
| **Starter Dioramas & Shareable Blueprints** | Launch directly into **Mini Gear Starter**, **Full Robot Line**, **Dual-Line High Throughput**, or a **Blank Island**, and share layouts via `#bp` URLs or JSON snapshots. |
| **Two Multi-Region Seeded Campaigns** | Expand beyond the 32×32 Harbor into **Fernwash**, **Glassfen**, and **Skyreach** — either restore habitats & launch an orbital payload (**Research Expedition**) or scale cross-region freight & automated rush contracts (**Automation Company**). |
| **Bottleneck Diagnostics & Recycling** | Live utilization metrics, shipment throughput, starved/blocked alerts, level-3 machine upgrades, and recyclers that break surplus items back down their crafting tree. |
| **Instanced Three.js + Performance Mode** | Reuses instanced belt frames and surfaces across edits; toggle **More → Performance mode** on slower laptops to cut shadow/pixel cost while keeping the exact 30 Hz simulation rate. |

---

## 🎮 60-Second Shift: Follow One Gear From Mine to Dock

1. Launch **[MicroFactory](https://linyeanshu.github.io/microfactory/)** and pick **Mini Gear Starter**. Watch iron ore travel from extractor to furnace and press.
2. Once the first gear ships, press `Space` to pause, click a belt between furnace and press, and rotate it with `R`.
3. Resume and open **Statistics** — verify which machine starves and which one backs up.
4. Press `Ctrl+Z` to undo the sabotage, watch the queue clear, and upgrade to a faster belt or try **Full Robot Line**.

---

## 📦 Quick Start

### Option 1 — Portable Windows x64 Desktop (`v1.1.0`)

1. Download **[microfactory-windows-x64.zip (`windows-v1.1.0`)](https://github.com/LINYEANSHU/microfactory/releases/download/windows-v1.1.0/microfactory-windows-x64.zip)**.
2. Extract the entire archive and launch **`MicroFactory.exe`**.

### Option 2 — Run From Source (Node.js 22.12+ / 24+)

```bash
git clone https://github.com/LINYEANSHU/microfactory.git
cd microfactory
npm ci
npm run dev
```

Open `http://localhost:5173`. Production build commands:

```bash
npm run build       # output: dist/
npm run preview     # preview production build
```

*(On Windows PowerShell, use `npm.cmd` if script execution policy restricts `npm`.)*

---

## 🌍 Multi-Region Campaigns & Progression

Choose a campaign and world seed under **Regions & projects**. After shipping 6 gears and spending 60 credits on the 32×32 Harbor, unlock **Fernwash**, **Glassfen**, and **Skyreach**:

- **Research Expedition:** Refine cobalt alloy & slag, synthesize chemical reagents, restore brown plots with ecological cultivators, ship survey probes, and launch an orbital payload from Skyreach.
- **Automation Company:** Fulfill contracts, maintain positive margin, connect cross-region freight channels, and commission dispatch units to auto-accept rush contracts.

---

## ⌨️ Controls & Saves

| Input | Action |
| --- | --- |
| Left click / drag | Build or select / lay a continuous conveyor run |
| Right-drag / middle-drag | Pan / orbit camera |
| Scroll / arrow keys | Zoom / pan |
| `1`–`0` | Pick building |
| `R` / `U` / `M` | Rotate / upgrade / move selected machine |
| `E` / `Ctrl+Z` | Eyedropper hovered building / undo edit |
| `X` / `Q` | Demolish / select tool |
| `Space` / `Escape` | Pause / cancel current action |
| `?` / `F3` / `H` / `P` | Help / performance HUD / photo mode / snapshot |

Autosaves run every 20 seconds and on tab hide, keeping a fallback copy if the newest slot is damaged. Use **More → Export/Import JSON** (`microfactory-save.json`) to back up or migrate factories between browser and Windows desktop (`%APPDATA%\Entertainment Desktop\microfactory`).

---

## 🧪 Verification & Architecture

```bash
npm run typecheck
npm test
npm run build
node --import tsx bench/belt-edit.mjs
```

- `src/sim/` — deterministic 30 Hz logistics simulation, campaigns, rush contracts & validated serialization
- `src/render/` — Three.js scene, instanced conveyor/building meshes & camera controller
- `src/ui/` — HUD, blueprint sharing, diagnostics & synthesized audio
- [PRODUCT.md](PRODUCT.md) / [DESIGN.md](DESIGN.md) — product rules & design notes (Chinese)

Build the portable Windows x64 Electron package (Node.js 24+, output in `desktop/dist/`):

```bash
node desktop/build.cjs
```

---

## 🖼️ Workspace Preview

<details>
<summary>Expand desktop and mobile views</summary>

<br />

**3D Factory Floor, Build Bar & Production Diagnostics**

![MicroFactory Windows desktop view](assets/readme/windows-desktop.webp)

**Browser Desktop View**

![MicroFactory browser desktop view](assets/readme/current-desktop.png)

**Mobile View**

<img src="assets/readme/current-mobile.png" width="360" alt="MicroFactory mobile view" />

</details>

---

## Contributors

- [LINYEANSHU](https://github.com/LINYEANSHU)

## License & Third-Party Notices

Code: [MIT](LICENSE) © 2026 LINYEANSHU. Built with [Three.js](https://threejs.org/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/), and [Vitest](https://vitest.dev/). Bundles a self-hosted [Rajdhani](https://fonts.google.com/specimen/Rajdhani) font subset; third-party packages and fonts retain their respective licenses. Inspired by [Factorio](https://factorio.com/) and [shapez](https://shapez.io/).
