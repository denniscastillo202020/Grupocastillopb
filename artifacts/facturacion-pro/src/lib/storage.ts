import { CompanyConfig, SavedDocument, DEFAULT_CONFIG } from './types';

const CONFIG_KEY = 'bizConfig';
const GESTIONES_KEY = 'gestiones';
const ADMIN_PWD = '742211';

export function loadConfig(): CompanyConfig {
  try {
    const s = localStorage.getItem(CONFIG_KEY);
    if (s) return { ...DEFAULT_CONFIG, ...JSON.parse(s) };
  } catch {}
  return { ...DEFAULT_CONFIG };
}

export function saveConfig(cfg: CompanyConfig): void {
  try { localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)); } catch {}
}

export function loadGestiones(): SavedDocument[] {
  try {
    const s = localStorage.getItem(GESTIONES_KEY);
    if (s) return JSON.parse(s);
  } catch {}
  return [];
}

export function saveGestiones(list: SavedDocument[]): void {
  try { localStorage.setItem(GESTIONES_KEY, JSON.stringify(list)); } catch {}
}

export function addGestion(doc: Omit<SavedDocument, 'id' | 'savedAt'>): SavedDocument {
  const list = loadGestiones();
  const newDoc: SavedDocument = { ...doc, id: Date.now(), savedAt: new Date().toISOString() };
  list.unshift(newDoc);
  saveGestiones(list);
  return newDoc;
}

export function deleteGestion(id: number): void {
  const list = loadGestiones().filter(d => d.id !== id);
  saveGestiones(list);
}

export function clearGestiones(): void {
  saveGestiones([]);
}

export function checkPassword(pwd: string): boolean {
  return pwd === ADMIN_PWD;
}
