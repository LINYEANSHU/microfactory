// ============================================================
// MicroFactory · 主入口：游戏循环 / 输入 / 工具 / 存读档 / 性能统计
// ============================================================
import { World } from './render/world';
import { FactoryView } from './render/view';
import { Hud, Tool, goalName, goalDesc, regionName } from './ui/hud';
import { SoundKit } from './ui/sound';
import { Sim, Ent, SaveData, SerEnt } from './sim/engine';
import {
  BACKUP_KEY, SAVE_KEY, BLUEPRINT_HASH_PREFIX,
  decodeFactorySave, loadFactorySave, encodeBlueprintHash, decodeBlueprintHash,
} from './sim/save';
import { buildExample, buildBlueprint, type BlueprintId } from './sim/example';
import { EntKind, Dir, PALETTE_ORDER, ORE_ITEM, type ItemKey } from './core/defs';
import { t, type TKey, getLang, setLang, itemName, kindName } from './ui/i18n';

const STEP = 1 / 30;
const SPEEDS = [1, 2, 4];
const MAX_UNDO = 30;

const container = document.getElementById('app')!;

const sim = new Sim();
const world = new World(container);
const view = new FactoryView(world, sim);
const sound = new SoundKit();

// ---------------- 全局游戏状态 ----------------
let tool: Tool = 'pointer';
let ghostRot: Dir = 3;
let paused = false;
let speedIdx = 0; // SPEEDS 下标，默认 1×，与 HUD 一致
let acc = 0;
let selected: Ent | null = null;
let hoverCell: { x: number; y: number } | null = null;
let dragging = false;
let dragLast: { x: number; y: number } | null = null;
let dragUpgradeOnly = false;
let dragUndoSnap: SaveData | null = null;
let dragMutated = false;
let moving: { data: SerEnt; from: { x: number; y: number }; undoSnap: SaveData } | null = null;
let perfDetail = false;
let photoMode = false;
let welcomeOpen = false;
let protectSave = false;
let lastValidSave: string | undefined;
let lastSavedState: string | undefined;
const undoStack: SaveData[] = [];

// ---------------- HUD ----------------
const uiRoot = document.createElement('div');
uiRoot.id = 'ui';
document.body.appendChild(uiRoot);
const hud = new Hud({
  setTool(t2) { switchTool(t2); },
  setSpeed(i) {
    if (i === 0) { paused = true; } else { paused = false; speedIdx = i - 1; }
    hud.setSpeedBtn(i);
  },
  save: () => saveGame(true),
  load: () => loadGame(),
  acceptContract: () => {
    if (sim.acceptContract()) {
      hud.refreshOrders(sim);
      saveGame(false);
    }
  },
  chooseCampaign: (mode, seed) => {
    if (!sim.chooseCampaign(mode, seed)) { hud.toast(t('frontier.seedInvalid'), 'error-toast'); return; }
    hud.refreshFrontier(sim);
    saveGame(false);
  },
  selectRegion: id => {
    if (!sim.hasRegion(id)) {
      if (!sim.unlockRegion(id)) return;
      world.syncRegions(sim);
      hud.refreshFrontier(sim);
      hud.setCredits(sim.credits);
      hud.toast(t('frontier.regionOpened', { name: regionName(id) }), 'goal-toast');
      sound.play('goal');
    }
    world.focusRegion(id);
    saveGame(false);
  },
  advanceCampaign: () => {
    if (!sim.advanceCampaign()) return;
    const run = sim.campaign!;
    if (run.mode === 'research' && run.stage === 'complete') world.launchPayload();
    hud.refreshFrontier(sim);
    hud.toast(t(`frontier.${run.mode}.${run.stage === 'complete' ? 'complete' : 'charter'}`), 'goal-toast');
    sound.play('goal');
    saveGame(false);
  },
  configure: (key, value) => {
    if (!selected) return;
    const snap = captureUndo();
    const changed = key === 'filter' ? sim.setItemFilter(selected, value === 'any' ? undefined : value as ItemKey)
      : key === 'channel' ? sim.setFreightChannel(selected, Number(value))
        : sim.setAdvancedRecipe(selected, value);
    if (changed) {
      commitUndo(snap);
      saveGame(false);
    }
    refreshInspector();
  },
  exportFile: () => exportFile(),
  importFile: (f: File) => importFile(f),
  reset: () => hud.confirm(t('reset.title'), t('reset.msg'), t('reset.ok'), () => {
    pushUndo();
    clearSim();
    saveGame(false, true);
    hud.toast(t('toast.reset'));
  }),
  example: () => {
    hud.showBlueprintPicker((id) => {
      pushUndo();
      applyStarterBlueprint(id);
    });
  },
  help: () => hud.showHelp(),
  rotate: () => rotateAction(),
  move: () => moveAction(),
  remove: () => removeSelected(),
  upgrade: () => upgradeAction(),
  focusTile: (x, y) => focusTileAction(x, y),
  shareBlueprint: () => shareBlueprintAction(),
  togglePhotoMode: () => setPhotoMode(!photoMode),
  takeSnapshot: () => takeSnapshotAction(),
  get performanceMode() { return world.performanceMode; },
  togglePerformanceMode: () => world.togglePerformanceMode(),
  toggleSound: () => {
    sound.setEnabled(!sound.enabled);
    hud.setSoundOn(sound.enabled);
    sound.unlock();
    if (sound.enabled) sound.play('place');
  },
  toggleLang: () => {
    setLang(getLang() === 'zh' ? 'en' : 'zh');
    applyDocumentLang();
    hud.rebuild();
    // 立即重绘动态面板，不等下一次刷新周期
    hud.refreshStats(sim);
    hud.refreshOrders(sim);
    hud.refreshFrontier(sim);
    hud.refreshGoals(sim);
    hud.refreshGuide(sim);
    refreshInspector();
  },
});
hud.setSoundOn(sound.enabled);

// 订单播报（欢迎演示播放期间静默，避免打扰选择）
sim.onOrderDone = (idx, reward, item, target) => {
  if (welcomeOpen) return;
  sound.play('order');
  hud.orderToast(t('toast.orderDone', { n: idx + 1, t: target, item: itemName(item), r: reward.toLocaleString('en-US') }));
  const next = sim.currentOrder();
  hud.orderToast(t('toast.orderNext', { n: next.idx + 1, t: next.target, item: itemName(next.item) }));
};
// 单件出货提示音（SoundKit 内部节流 70ms）
sim.onExport = () => { if (!welcomeOpen) sound.play('export'); };
sim.onContractEnd = (reward) => {
  if (welcomeOpen) return;
  if (reward) sound.play('order');
  hud.orderToast(reward ? t('contract.completed', { reward }) : t('contract.expired'));
};

/** 语言应用于文档标题与 <html lang> */
function applyDocumentLang() {
  document.documentElement.lang = getLang() === 'zh' ? 'zh-CN' : 'en';
  document.title = t('app.title');
}
applyDocumentLang();

// ---------------- 工具与操作 ----------------
function ghostRotFor(kind: EntKind, cell: { x: number; y: number }): Dir {
  if (kind === 'belt' || kind === 'turbo') {
    const existing = sim.get(cell.x, cell.y);
    if (existing && (existing.kind === 'belt' || existing.kind === 'turbo') && existing.kind !== kind) {
      return existing.rot;
    }
  }
  return ghostRot;
}

function switchTool(t2: Tool) {
  if (moving && t2 !== 'pointer') { cancelMove(); }
  tool = t2;
  selected = null;
  view.setSelection(null);
  hud.setTool(t2);
  if ((t2 === 'belt' || t2 === 'turbo') && hoverCell) {
    view.setGhost(t2, ghostRotFor(t2, hoverCell), sim.canPlace(t2, hoverCell.x, hoverCell.y));
    view.positionGhost(hoverCell);
  } else if (t2 !== 'pointer' && t2 !== 'bulldoze' && hoverCell) {
    view.setGhost(t2 as EntKind, ghostRot, sim.canPlace(t2 as EntKind, hoverCell.x, hoverCell.y));
    view.positionGhost(hoverCell);
  } else {
    view.setGhost(null, 0, true);
  }
  refreshInspector();
}

function select(ent: Ent | null) {
  selected = ent;
  view.setSelection(ent);
  refreshInspector();
}

function refreshInspector() {
  hud.refreshInspector(selected, sim);
}

function refreshAllHud() {
  hud.setClock(sim.time);
  hud.setCredits(sim.credits);
  hud.refreshOrders(sim);
  hud.refreshFrontier(sim);
  hud.refreshStats(sim);
  hud.refreshGoals(sim);
  hud.refreshGuide(sim);
  refreshInspector();
}

// ---------------- 撤销栈（最多 30 步） ----------------
function captureUndo(): SaveData {
  return structuredClone(snapshot());
}

function commitUndo(snap: SaveData) {
  undoStack.push(snap);
  if (undoStack.length > MAX_UNDO) undoStack.shift();
}

function pushUndo() {
  commitUndo(captureUndo());
}

function undoAction() {
  if (moving) {
    cancelMove();
    return;
  }
  const prev = undoStack.pop();
  if (!prev) {
    hud.toast(t('toast.undoEmpty'));
    return;
  }
  sim.load(prev);
  world.syncRegions(sim);
  view.rebuildAll();
  select(null);
  refreshAllHud();
  sound.play('place');
  hud.toast(t('toast.undo'));
}

function eyedropperAction() {
  const ent = (hoverCell ? sim.get(hoverCell.x, hoverCell.y) : null) ?? selected;
  if (!ent) {
    hud.toast(t('toast.eyedropperEmpty'));
    return;
  }
  ghostRot = ent.rot;
  switchTool(ent.kind);
  if (hoverCell) {
    view.setGhost(ent.kind, ghostRotFor(ent.kind, hoverCell), sim.canPlace(ent.kind, hoverCell.x, hoverCell.y));
    view.positionGhost(hoverCell);
  }
  sound.play('place');
  hud.toast(t('toast.eyedropper', { name: kindName(ent.kind) }));
}

function focusTileAction(x: number, y: number) {
  world.focusTile(x, y);
  const ent = sim.get(x, y);
  if (ent) {
    if (tool !== 'pointer') switchTool('pointer');
    select(ent);
    hud.expandInspector();
  }
}

function setPhotoMode(on: boolean) {
  photoMode = on;
  document.body.classList.toggle('photo-mode', on);
  view.overlayRoot.visible = !on;
  if (on) hud.toast(t('toast.photoOn'));
}

function takeSnapshotAction() {
  const prevOverlay = view.overlayRoot.visible;
  view.overlayRoot.visible = false;
  const dataUrl = world.captureSnapshot();
  view.overlayRoot.visible = prevOverlay;
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `microfactory-snapshot-${Date.now()}.png`;
  a.click();
  hud.toast(t('toast.snapshot'));
}

function shareBlueprintAction() {
  const encoded = encodeBlueprintHash(snapshot());
  const hash = BLUEPRINT_HASH_PREFIX + encoded;
  try { history.replaceState(null, '', hash); } catch { /* ignore */ }
  const url = `${location.origin}${location.pathname}${location.search}${hash}`;
  const fallbackCopy = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      hud.toast(t(ok ? 'toast.shareCopied' : 'toast.shareFallback'));
    } catch {
      hud.toast(t('toast.shareFallback'));
    }
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(url).then(() => hud.toast(t('toast.shareCopied')), fallbackCopy);
  } else {
    fallbackCopy();
  }
}

function applyStarterBlueprint(id: BlueprintId) {
  clearSim();
  buildBlueprint(sim, id);
  view.rebuildAll();
  paused = false;
  hud.setSpeedBtn(speedIdx + 1);
  if (id === 'blank' || id === 'mini_gear') hud.setGuideDismissed(false);
  switchTool(id === 'blank' ? 'belt' : 'pointer');
  refreshAllHud();
  hud.toast(t(`toast.bp.${id}` as TKey));
}

function loadDioramaPreview(id: BlueprintId) {
  clearSim();
  buildBlueprint(sim, id);
  if (id !== 'blank') {
    for (let i = 0; i < 16 * 30; i++) sim.tick(STEP);
  }
  view.rebuildAll();
  refreshAllHud();
}

function rotateAction() {
  if (moving) {
    moving.data.r = ((moving.data.r + 1) % 4) as Dir;
    const valid = !!hoverCell && sim.canInsert(moving.data.k, hoverCell.x, hoverCell.y);
    view.setGhost(moving.data.k, moving.data.r, valid);
    return;
  }
  if (tool !== 'pointer' && tool !== 'bulldoze') {
    ghostRot = ((ghostRot + 1) % 4) as Dir;
    if (hoverCell) view.setGhost(tool as EntKind, ghostRotFor(tool as EntKind, hoverCell), sim.canPlace(tool as EntKind, hoverCell.x, hoverCell.y));
    return;
  }
  if (selected) {
    pushUndo();
    selected.rot = ((selected.rot + 1) % 4) as Dir;
    view.onRotated(selected);
    view.setSelection(selected);
    refreshInspector();
  }
}

function moveAction() {
  if (!selected || moving) return;
  const undoSnap = captureUndo();
  const data = sim.extractEnt(selected.x, selected.y);
  if (!data) return;
  view.onRemoved(selected);
  moving = { data, from: { x: selected.x, y: selected.y }, undoSnap };
  select(null);
  view.setGhost(data.k, data.r, true);
  if (hoverCell) view.positionGhost(hoverCell);
  hud.hint(t('hint.move'));
}

function placeMoving(cell: { x: number; y: number }) {
  if (!moving) return;
  const { data: d, undoSnap } = moving;
  if (d.k === 'extractor' && !sim.oreAt(cell.x, cell.y)) {
    hud.toast(t('toast.extractorOre'), 'error-toast');
    sound.play('error');
    return;
  }
  if (d.k === 'cultivator' && !sim.isRestorationSite(cell.x, cell.y)) {
    hud.toast(t('frontier.cropInvalid'), 'error-toast');
    sound.play('error');
    return;
  }
  if (!sim.insertEnt({ ...d, x: cell.x, y: cell.y })) {
    hud.toast(t('toast.occupied'), 'error-toast');
    sound.play('error');
    return;
  }
  commitUndo(undoSnap);
  const e = sim.get(cell.x, cell.y)!;
  view.onPlaced(e);
  moving = null;
  view.setGhost(null, 0, true);
  hud.setTool(tool);
  sound.play('place');
  hud.toast(t('toast.moved', { name: kindName(d.k), x: cell.x, y: cell.y }));
}

function cancelMove() {
  if (!moving) return;
  const { data, from } = moving;
  if (sim.get(from.x, from.y) === null) {
    sim.insertEnt(data);
    const e = sim.get(from.x, from.y)!;
    view.onPlaced(e);
    moving = null;
    view.setGhost(null, 0, true);
    hud.setTool(tool);
  } else {
    hud.toast(t('toast.moveBlocked'), 'error-toast');
  }
}

function removeSelected() {
  if (!selected) return;
  pushUndo();
  const e = selected;
  sim.remove(e.x, e.y);
  view.onRemoved(e);
  sound.play('remove');
  select(null);
}

function upgradeAction() {
  if (!selected) return;
  const e = selected;
  if (sim.upgradeCost(e) === null) { hud.toast(t('toast.maxLevel'), 'error-toast'); sound.play('error'); return; }
  const snap = captureUndo();
  if (sim.upgrade(e.x, e.y)) {
    commitUndo(snap);
    view.onUpgraded(e);
    refreshInspector();
    sound.play('upgrade');
    hud.toast(t('toast.upgraded', { name: kindName(e.kind), n: e.level! }));
  } else {
    hud.toast(t('toast.noCredits', { n: sim.upgradeCost(e)! }), 'error-toast');
    sound.play('error');
  }
}

function removeAt(cell: { x: number; y: number }) {
  const e = sim.get(cell.x, cell.y);
  if (!e) return;
  if (!dragging) pushUndo();
  else dragMutated = true;
  if (selected === e) select(null);
  sim.remove(cell.x, cell.y);
  view.onRemoved(e);
  sound.play('remove');
}

function placeAt(cell: { x: number; y: number }, kind: EntKind, rot: Dir) {
  if (!sim.canPlace(kind, cell.x, cell.y)) return false;
  const existing = sim.get(cell.x, cell.y);
  let finalRot = rot;
  if ((kind === 'belt' || kind === 'turbo') && existing && (existing.kind === 'belt' || existing.kind === 'turbo')) {
    if (existing.kind !== kind) {
      // 原地 belt ↔ turbo 升级/降级：保留原朝向与在途物品
      finalRot = existing.rot;
    } else if (existing.rot === rot) {
      return false;
    }
  }
  if (!dragging) pushUndo();
  else dragMutated = true;
  const wasSelected = selected !== null && selected === existing;
  sim.place(kind, cell.x, cell.y, finalRot);
  const e = sim.get(cell.x, cell.y)!;
  view.onPlaced(e);
  if (wasSelected) select(e);
  sound.play('place');
  return true;
}

function finishDrag() {
  if (dragUndoSnap && dragMutated) commitUndo(dragUndoSnap);
  dragUndoSnap = null;
  dragMutated = false;
  dragging = false;
  dragLast = null;
  dragUpgradeOnly = false;
}

function refreshTileHint(cell: { x: number; y: number } | null) {
  if (moving || tool === 'bulldoze') return;
  const ore = cell && sim.oreAt(cell.x, cell.y);
  if (ore) hud.hint(t('frontier.tileOre', { item: itemName(ORE_ITEM[ore]) }));
  else if (cell && sim.isRestorationSite(cell.x, cell.y)) hud.hint(t('frontier.crop'));
  else hud.hint(tool === 'pointer' ? t('hint.pointer') : t('hint.build', { name: kindName(tool) }));
}

// ---------------- 指针输入 ----------------
const dom = world.renderer.domElement;

dom.addEventListener('pointerdown', (ev) => {
  if (ev.button === 1) ev.preventDefault();
  sound.unlock(); // 首次手势解锁 AudioContext（幂等）
  if (ev.button !== 0 || ev.altKey) return; // Alt+左键拖动用于触控板旋转视角
  const cell = view.pickCell(ev.clientX, ev.clientY);
  if (!cell) return;
  if (moving) { placeMoving(cell); return; }
  if (tool === 'pointer') {
    const ent = view.pickEnt(ev.clientX, ev.clientY);
    select(ent);
    return;
  }
  if (tool === 'bulldoze') {
    dragUndoSnap = captureUndo();
    dragMutated = false;
    dragging = true;
    dragLast = cell;
    removeAt(cell);
    return;
  }
  if (tool === 'belt' || tool === 'turbo') {
    const existing = sim.get(cell.x, cell.y);
    dragUpgradeOnly = !!existing && (existing.kind === 'belt' || existing.kind === 'turbo') && existing.kind !== tool;
    dragUndoSnap = captureUndo();
    dragMutated = false;
    dragging = true;
    dragLast = cell;
    placeAt(cell, tool, ghostRot);
    return;
  }
  // 机器类：单击放置
  placeAt(cell, tool as EntKind, ghostRot);
});

dom.addEventListener('pointermove', (ev) => {
  const cell = view.pickCell(ev.clientX, ev.clientY);
  if (cell?.x !== hoverCell?.x || cell?.y !== hoverCell?.y) refreshTileHint(cell);
  hoverCell = cell;
  const mode = tool === 'pointer' ? 'pointer' : tool === 'bulldoze' ? 'bulldoze' : 'build';
  view.setHover(cell, mode);
  if (cell) {
    if (moving) {
      const ok = sim.canInsert(moving.data.k, cell.x, cell.y);
      view.setGhost(moving.data.k, moving.data.r, ok);
      view.positionGhost(cell);
    } else if (tool !== 'pointer' && tool !== 'bulldoze') {
      view.setGhost(tool as EntKind, ghostRotFor(tool as EntKind, cell), sim.canPlace(tool as EntKind, cell.x, cell.y));
      view.positionGhost(cell);
    } else {
      view.positionGhost(null);
    }
  } else {
    view.positionGhost(null);
  }
  if (!dragging || !cell || !dragLast) return;
  if (tool === 'belt' || tool === 'turbo') {
    // 逐格扩展：原地升级模式保持既有带朝向；新建模式自动拐弯
    let dl: { x: number; y: number } = dragLast;
    let guard = 0;
    while ((dl.x !== cell.x || dl.y !== cell.y) && guard++ < sim.W + sim.H) {
      const dx = Math.sign(cell.x - dl.x);
      const dy = Math.sign(cell.y - dl.y);
      let sx = 0, sy = 0;
      if (dx !== 0 && (dy === 0 || Math.abs(cell.x - dl.x) >= Math.abs(cell.y - dl.y))) sx = dx;
      else if (dy !== 0) sy = dy;
      const dir = (sx === 1 ? 0 : sx === -1 ? 2 : sy === 1 ? 1 : 3) as Dir;
      const next: { x: number; y: number } = { x: dl.x + sx, y: dl.y + sy };
      if (!sim.inBounds(next.x, next.y)) break;
      if (dragUpgradeOnly) {
        const target = sim.get(next.x, next.y);
        if (target && (target.kind === 'belt' || target.kind === 'turbo') && target.kind !== tool) {
          placeAt(next, tool, target.rot);
        }
      } else {
        const cur = sim.get(dl.x, dl.y);
        if (cur && cur.kind === tool && cur.rot !== dir) {
          cur.rot = dir;
          view.onRotated(cur);
          dragMutated = true;
        }
        placeAt(next, tool, dir);
      }
      dl = next;
    }
    dragLast = dl;
  } else if (tool === 'bulldoze') {
    removeAt(cell);
    dragLast = cell;
  }
});

window.addEventListener('pointerup', finishDrag);
window.addEventListener('pointercancel', finishDrag);
window.addEventListener('blur', finishDrag);
dom.addEventListener('pointerleave', () => {
  hoverCell = null;
  view.setHover(null, 'pointer');
  view.positionGhost(null);
  refreshTileHint(null);
});
dom.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------- 键盘 ----------------
window.addEventListener('keydown', (ev) => {
  const target = ev.target as HTMLElement;
  if (hud.modalOpen || target.closest('input, textarea, select, [contenteditable="true"]')) return;
  // Ctrl+Z / Cmd+Z 撤销（允许修饰键）
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === 'z') {
    ev.preventDefault();
    sound.unlock();
    undoAction();
    return;
  }
  if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if ((ev.key === ' ' || ev.key === 'Enter') && target.closest('button, summary, [role="button"]')) return;
  sound.unlock(); // 首次手势解锁 AudioContext（幂等）
  if (ev.key === '?') { hud.showHelp(); return; }
  const k = ev.key.toLowerCase();
  if (k >= '1' && k <= '9') {
    const idx = parseInt(k) - 1;
    if (idx < PALETTE_ORDER.length) switchTool(PALETTE_ORDER[idx]);
    return;
  }
  if (k === '0') { switchTool(PALETTE_ORDER[9]); return; }
  switch (k) {
    case 'q': switchTool('pointer'); break;
    case 'x': switchTool('bulldoze'); break;
    case 'e': eyedropperAction(); break;
    case 'r': rotateAction(); break;
    case 'm': moveAction(); break;
    case 'u': upgradeAction(); break;
    case 'h': setPhotoMode(!photoMode); break;
    case 'p': takeSnapshotAction(); break;
    case ' ': ev.preventDefault(); togglePause(); break;
    case 'escape':
      if (photoMode) setPhotoMode(false);
      else if (moving) cancelMove();
      else if (tool !== 'pointer') switchTool('pointer');
      else select(null);
      break;
    case 'f3': ev.preventDefault(); perfDetail = !perfDetail; document.body.classList.toggle('perf-detail', perfDetail); break;
  }
});

function togglePause() {
  paused = !paused;
  hud.setSpeedBtn(paused ? 0 : speedIdx + 1);
}

// ---------------- 存读档 ----------------
function emptySave(): SaveData {
  return { v: 1, time: 0, ledger: { produced: {}, consumed: {}, exported: {}, destroyed: {} }, ents: [], goals: [] };
}

function saveGame(verbose: boolean, replace = verbose) {
  if (protectSave && !replace) return;
  try {
    const data = saveData();
    const state = JSON.stringify(data);
    if (state !== lastSavedState || verbose) {
      if (lastValidSave) {
        try { localStorage.setItem(BACKUP_KEY, lastValidSave); } catch { /* A full store may still fit the primary. */ }
      }
      const raw = JSON.stringify({ ...data, ts: Date.now() });
      localStorage.setItem(SAVE_KEY, raw);
      lastValidSave = raw;
      lastSavedState = state;
    }
    protectSave = false;
    if (verbose) hud.toast(t('toast.saved'));
  } catch (e) {
    if (verbose) hud.toast(t('toast.saveFail'), 'error-toast');
  }
}

function loadGame(verbose = true) {
  try {
    const save = loadFactorySave(localStorage);
    if (!save) {
      if (verbose) hud.toast(t('toast.noSave'), 'error-toast');
      return false;
    }
    applySave(save);
    lastValidSave = save.raw;
    lastSavedState = undefined;
    protectSave = false;
    if (save.recovered || verbose) hud.toast(t(save.recovered ? 'toast.recovered' : 'toast.loaded'));
    return true;
  } catch {
    protectSave = true;
    hud.toast(t('toast.localSaveInvalid'), 'error-toast');
    return false;
  }
}

function applySave(save: ReturnType<typeof decodeFactorySave>) {
  sim.load(save.sim.serialize());
  world.syncRegions(sim);
  paused = save.playback.paused;
  speedIdx = save.playback.speed;
  acc = 0;
  if (save.camera) {
    world.camera.position.fromArray(save.camera.position);
    world.controls.target.fromArray(save.camera.target);
    world.controls.update();
  }
  hud.setSpeedBtn(paused ? 0 : speedIdx + 1);
  view.rebuildAll();
  moving = null;
  switchTool('pointer');
  hud.refreshOrders(sim);
  hud.refreshFrontier(sim);
  hud.setCredits(sim.credits);
  hud.refreshStats(sim);
  hud.refreshGoals(sim);
  hud.refreshGuide(sim);
}

function saveData() {
  return {
    sim: snapshot(),
    playback: { paused, speed: speedIdx },
    camera: { position: world.camera.position.toArray(), target: world.controls.target.toArray() },
  };
}

function exportFile() {
  const blob = new Blob([JSON.stringify({ ...saveData(), ts: Date.now() }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'microfactory-save.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  hud.toast(t('toast.exportedFile'));
}

function importFile(f: File) {
  f.text().then(txt => {
    try {
      applySave(decodeFactorySave(txt));
      if (protectSave) saveGame(false, true);
      hud.toast(t('toast.imported'));
    } catch { hud.toast(t('toast.parseFail'), 'error-toast'); }
  }).catch(() => hud.toast(t('toast.parseFail'), 'error-toast'));
}

function snapshot() {
  const data = sim.serialize();
  // A machine in transit is extracted from cells but still belongs to the factory.
  if (moving) data.ents.push({ ...moving.data, x: moving.from.x, y: moving.from.y });
  return data;
}

function clearSim() {
  sim.load(emptySave());
  world.syncRegions(sim);
  world.focusRegion('harbor');
  view.rebuildAll();
  select(null);
  moving = null;
  view.setGhost(null, 0, true);
  switchTool('pointer');
  hud.refreshFrontier(sim);
}

// 自动存档（首次欢迎引导尚未选择时不写入空存档）
setInterval(() => {
  if (!welcomeOpen) saveGame(false);
}, 20000);
window.addEventListener('pagehide', () => {
  if (!welcomeOpen) saveGame(false);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !welcomeOpen) saveGame(false);
});

// ---------------- 性能统计 ----------------
let frames = 0;
let perfAcc = 0;
let frameMsAcc = 0;
let simMsAcc = 0;
let lastFps = 60;
let lastItems = 0;

function countItems(): number {
  let n = 0;
  for (const b of sim.belts) n += b.items!.length;
  for (const n2 of sim.nodes) n += n2.queue!.length;
  return n;
}

function updatePerf(rawDt: number, simMs: number) {
  frames++;
  perfAcc += rawDt;
  frameMsAcc += rawDt * 1000;
  simMsAcc += simMs;
  if (perfAcc >= 0.5) {
    lastFps = frames / perfAcc;
    const frameMs = frameMsAcc / frames;
    const sms = simMsAcc / frames;
    const calls = world.renderer.info.render.calls;
    lastItems = countItems();
    if (perfDetail) {
      hud.setPerf(t('perf.detail', {
        fps: lastFps.toFixed(0), fm: frameMs.toFixed(1), sm: sms.toFixed(2),
        c: calls, i: lastItems, bt: sim.belts.length, m: sim.procs.length,
      }), lastFps < 50);
    } else {
      hud.setPerf(t('perf.simple', { fps: lastFps.toFixed(0), fm: frameMs.toFixed(1), i: lastItems }), lastFps < 50);
    }
    frames = 0; perfAcc = 0; frameMsAcc = 0; simMsAcc = 0;
  }
}

// ---------------- 周期性 UI 刷新 ----------------
let uiAcc = 0;
let statsAcc = 0;
function refreshUi(rawDt: number) {
  uiAcc += rawDt;
  if (uiAcc >= 0.3) {
    uiAcc = 0;
    hud.setClock(sim.time);
    hud.setCredits(sim.credits);
    hud.refreshOrders(sim);
    hud.refreshFrontier(sim);
    hud.refreshGuide(sim);
    refreshInspector();
  }
  statsAcc += rawDt;
  if (statsAcc >= 1) {
    statsAcc = 0;
    hud.refreshStats(sim);
    if (!welcomeOpen) {
      const fresh = hud.consumeNewGoals(sim);
      for (const id of fresh) {
        hud.goalToast(goalName(id), goalDesc(id));
        sound.play('goal');
      }
    }
  }
}

// ---------------- 调试钩子（自动化测试用） ----------------
(window as any).__mf = {
  sim, view, world, hud,
  select: (x: number, y: number) => select(sim.get(x, y)),
  place: (k: EntKind, x: number, y: number, r: Dir = 0) => placeAt({ x, y }, k, r),
  remove: (x: number, y: number) => removeAt({ x, y }),
  upgrade: (x: number, y: number) => { const ok = sim.upgrade(x, y); if (ok) { const e = sim.get(x, y); if (e) view.onUpgraded(e); } return ok; },
  buildExample: () => { clearSim(); buildExample(sim); view.rebuildAll(); },
  stats: () => ({
    time: sim.time,
    exported: { ...sim.ledger.exported },
    robotsPerMin: sim.exportPerMin('robot'),
    conservationError: sim.conservationError(),
    items: lastItems,
    fps: lastFps,
    machines: sim.procs.length + sim.nodes.length + sim.terminals.length + sim.generators.length,
    belts: sim.belts.length,
  }),
  setSpeed: (i: number) => { paused = false; speedIdx = Math.max(0, Math.min(2, i)); hud.setSpeedBtn(speedIdx + 1); },
  pause: () => { paused = true; hud.setSpeedBtn(0); },
  resume: () => { paused = false; hud.setSpeedBtn(speedIdx + 1); },
};

// ---------------- 主循环 ----------------
let last = performance.now();
function frame(now: number) {
  const rawDt = Math.min(0.1, (now - last) / 1000);
  last = now;
  let simMs = 0;
  let simDt = 0;
  if (!paused) {
    acc += rawDt * SPEEDS[speedIdx];
    let steps = 0;
    const t0 = performance.now();
    const maxSteps = 6 * SPEEDS[speedIdx];
    while (acc >= STEP && steps < maxSteps) {
      sim.tick(STEP);
      acc -= STEP;
      steps++;
    }
    if (acc > STEP * 10) acc = STEP * 10; // 防死亡螺旋
    simMs = performance.now() - t0;
    simDt = steps * STEP;
  }
  world.animate(rawDt, sim.time);
  world.syncRestoration(sim);
  view.update(simDt, sim.time);
  world.render();
  updatePerf(rawDt, simMs);
  refreshUi(rawDt);
  requestAnimationFrame(frame);
}

// ---------------- 启动 ----------------
function tryLoadBlueprintFromHash(): boolean {
  if (!window.location.hash) return false;
  try {
    const bp = decodeBlueprintHash(window.location.hash);
    if (!bp) return false;
    applySave(bp);
    protectSave = true; // 打开他人分享链接时不自动覆盖本地存档，手动保存即可接管
    paused = false;
    hud.setSpeedBtn(speedIdx + 1);
    hud.toast(t('toast.blueprintLoaded'), 'goal-toast');
    return true;
  } catch {
    hud.toast(t('toast.blueprintInvalid'), 'error-toast');
    return false;
  }
}

window.addEventListener('hashchange', () => {
  if (window.location.hash.includes('bp=')) {
    welcomeOpen = false;
    hud.closeModal();
    tryLoadBlueprintFromHash();
  }
});

const loadedFromHash = tryLoadBlueprintFromHash();
const hasSave = loadedFromHash || loadGame(false);
hud.setTool('pointer');
refreshAllHud();
if (!hasSave) {
  // 首次访问：在欢迎弹窗背后直接运行预热好的 3D 动态示例微缩工厂
  welcomeOpen = true;
  loadDioramaPreview('full_robot');
  paused = false;
  hud.setSpeedBtn(1);
  hud.showWelcome(
    false,
    'full_robot',
    (previewId) => loadDioramaPreview(previewId),
    (chosenId) => {
      welcomeOpen = false;
      speedIdx = 0;
      applyStarterBlueprint(chosenId);
    },
  );
}
requestAnimationFrame(frame);
