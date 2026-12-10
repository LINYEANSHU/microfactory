import { Sim, type SaveData } from './engine';

export const SAVE_KEY = 'microfactory.save.v1';
export const BACKUP_KEY = 'microfactory.save.backup.v1';
export const BLUEPRINT_HASH_PREFIX = '#bp=';

type Position = [number, number, number];

interface Playback {
  paused: boolean;
  speed: number;
}

function position(value: unknown): value is Position {
  return Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
}

export function decodeFactorySave(raw: string) {
  const data = JSON.parse(raw);
  const payload = data?.sim ?? data;
  if (!payload || ![1, 2, 3].includes(payload.v) || !Array.isArray(payload.ents)
    || !payload.ledger || typeof payload.ledger !== 'object' || Array.isArray(payload.ledger)) {
    throw new Error('Invalid factory save');
  }
  const sim = new Sim();
  sim.load(payload);
  const settings = data.playback;
  const playback: Playback = {
    paused: settings?.paused === true,
    speed: Number.isInteger(settings?.speed) && settings.speed >= 0 && settings.speed <= 2 ? settings.speed : 0,
  };
  const camera = position(data.camera?.position) && position(data.camera?.target)
    ? { position: data.camera.position, target: data.camera.target } : null;
  return { sim, playback, camera };
}

export function loadFactorySave(storage: Pick<Storage, 'getItem'>) {
  let error: unknown;
  for (const key of [SAVE_KEY, BACKUP_KEY]) {
    try {
      const raw = storage.getItem(key);
      if (raw !== null) return { ...decodeFactorySave(raw), raw, recovered: key === BACKUP_KEY };
    } catch (cause) {
      error = cause;
    }
  }
  if (error) throw error;
  return null;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(encoded: string): Uint8Array {
  const norm = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 === 0 ? '' : '='.repeat(4 - (norm.length % 4));
  const bin = atob(norm + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** 将工厂存档编码为紧凑的 UTF-8 base64url 字符串（去除历史曲线点以缩短链接） */
export function encodeBlueprintHash(data: SaveData): string {
  const { hist: _hist, ...compact } = data;
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  return bytesToBase64Url(bytes);
}

/** 从 URL hash（#bp=...）解码工厂蓝图；无 #bp= 时返回 null，格式无效时抛错 */
export function decodeBlueprintHash(hash: string) {
  const trimmed = hash.trim();
  const idx = trimmed.indexOf('bp=');
  if (idx < 0) return null;
  if (idx > 0 && trimmed[idx - 1] !== '#' && trimmed[idx - 1] !== '&') return null;
  const rest = trimmed.slice(idx + 3);
  const end = rest.indexOf('&');
  const payload = end >= 0 ? rest.slice(0, end) : rest;
  if (!payload) throw new Error('Empty blueprint hash');
  const json = new TextDecoder().decode(base64UrlToBytes(payload));
  return decodeFactorySave(json);
}
