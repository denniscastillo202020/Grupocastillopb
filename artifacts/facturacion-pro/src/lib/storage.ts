import { CompanyConfig, SavedDocument, DEFAULT_CONFIG, DocumentItem, Comprobante } from './types';

const CONFIG_KEY = 'bizConfig';
const GESTIONES_KEY = 'gestiones';
const SCREEN_KEY = 'currentScreen';
const COT_DRAFT_KEY = 'cotDraft';
const FAC_DRAFT_KEY = 'facDraft';
const COT_COUNTER_KEY = 'cotCounter';
const FAC_COUNTER_KEY = 'facCounter';
const COMPROBANTES_KEY = 'comprobantes';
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

// ─── Correlativo auto-incremental ────────────────────────────────────────────

export function getNextNum(type: 'cotizacion' | 'factura'): string {
  const key = type === 'cotizacion' ? COT_COUNTER_KEY : FAC_COUNTER_KEY;
  const prefix = type === 'cotizacion' ? 'COT' : 'F';
  try {
    const current = parseInt(localStorage.getItem(key) || '0', 10);
    return `${prefix}-${String(current + 1).padStart(4, '0')}`;
  } catch {
    return type === 'cotizacion' ? 'COT-0001' : 'F-0001';
  }
}

export function bumpCounter(type: 'cotizacion' | 'factura'): string {
  const key = type === 'cotizacion' ? COT_COUNTER_KEY : FAC_COUNTER_KEY;
  const prefix = type === 'cotizacion' ? 'COT' : 'F';
  try {
    const next = parseInt(localStorage.getItem(key) || '0', 10) + 1;
    localStorage.setItem(key, String(next));
    return `${prefix}-${String(next).padStart(4, '0')}`;
  } catch {
    return type === 'cotizacion' ? 'COT-0001' : 'F-0001';
  }
}

// ─── Screen persistence ─────────────────────────────────────────────────────

export function saveCurrentScreen(screen: string): void {
  try { localStorage.setItem(SCREEN_KEY, screen); } catch {}
}

export function loadCurrentScreen(): string {
  try { return localStorage.getItem(SCREEN_KEY) || 'home'; } catch { return 'home'; }
}

// ─── Draft persistence ───────────────────────────────────────────────────────

export interface DraftDoc {
  num: string;
  fecha: string;
  vence?: string;
  cliente: string;
  telefono: string;
  clienteRtn: string;
  discDesc: string;
  discVal: string;
  items: DocumentItem[];
  tax?: boolean;
}

export function saveDraft(type: 'cotizacion' | 'factura', data: DraftDoc): void {
  const key = type === 'cotizacion' ? COT_DRAFT_KEY : FAC_DRAFT_KEY;
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
}

export function loadDraft(type: 'cotizacion' | 'factura'): DraftDoc | null {
  const key = type === 'cotizacion' ? COT_DRAFT_KEY : FAC_DRAFT_KEY;
  try {
    const s = localStorage.getItem(key);
    if (s) return JSON.parse(s);
  } catch {}
  return null;
}

export function clearDraft(type: 'cotizacion' | 'factura'): void {
  const key = type === 'cotizacion' ? COT_DRAFT_KEY : FAC_DRAFT_KEY;
  try { localStorage.removeItem(key); } catch {}
}

// ─── Comprobantes de pago ─────────────────────────────────────────────────────

export function loadComprobantes(): Comprobante[] {
  try {
    const s = localStorage.getItem(COMPROBANTES_KEY);
    if (s) return JSON.parse(s);
  } catch {}
  return [];
}

export function saveComprobantes(list: Comprobante[]): void {
  try { localStorage.setItem(COMPROBANTES_KEY, JSON.stringify(list)); } catch {}
}

export function addComprobante(c: Omit<Comprobante, 'id' | 'savedAt'>): Comprobante {
  const list = loadComprobantes();
  const newC: Comprobante = { ...c, id: Date.now(), savedAt: new Date().toISOString() };
  list.unshift(newC);
  saveComprobantes(list);
  return newC;
}

export function deleteComprobante(id: number): void {
  const list = loadComprobantes().filter(c => c.id !== id);
  saveComprobantes(list);
}

/** Devuelve la lista de nombres de clientes únicos (de gestiones + comprobantes) */
export function getClienteNames(): string[] {
  const fromGestiones = loadGestiones().map(g => g.cliente).filter(Boolean);
  const fromComprobantes = loadComprobantes().map(c => c.clienteNombre).filter(Boolean);
  return [...new Set([...fromGestiones, ...fromComprobantes])].sort((a, b) => a.localeCompare(b));
}
