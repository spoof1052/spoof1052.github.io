export type Side = 'left' | 'right';
export const FICHE_STORAGE_KEY = 'livre-fiche';
export type PositionOptions = { pages: number; phone: () => boolean };
export type Turn = { sheet: number; to: 0 | 1 };
export type Gesture = { status: 'refused' } | { status: 'moved'; turn?: Turn };
export type Trajet = { status: 'refused' } | { status: 'step'; turn: Turn } | { status: 'finished' };

export function createBookPosition({ pages, phone }: PositionOptions) {
  const sheets = pages / 2;
  let cur = 0, side: Side = 'right', held = false, busy = false, target: { at: number; side: Side } | null = null;
  const next = (): Gesture => {
    if (busy || held || cur === sheets) return { status: 'refused' };
    target = null;
    if (phone() && cur > 0 && side === 'left') { side = 'right'; return { status: 'moved' } }
    const sheet = cur++; side = 'left'; return { status: 'moved', turn: { sheet, to: 1 } };
  };
  const prev = (): Gesture => {
    if (busy || held || cur === 0) return { status: 'refused' };
    target = null;
    if (phone() && cur < sheets && side === 'right') { side = 'left'; return { status: 'moved' } }
    const sheet = --cur; side = 'right'; return { status: 'moved', turn: { sheet, to: 0 } };
  };
  const startTrajet = (at: number, sd: Side = 'left') => {
    if (busy || held) return false;
    target = { at: Math.max(0, Math.min(sheets, at)), side: sd }; return true;
  };
  const trajetStep = (): Trajet => {
    if (busy || held) return { status: 'refused' };
    if (!target) return { status: 'finished' };
    if (cur === target.at) { side = target.side; target = null; return { status: 'finished' } }
    if (cur < target.at) { const sheet = cur++; side = 'left'; return { status: 'step', turn: { sheet, to: 1 } } }
    const sheet = --cur; side = 'right'; return { status: 'step', turn: { sheet, to: 0 } };
  };
  const grab = (sheet: number, dir: number) => {
    if (busy || held || !dir || (dir > 0 ? sheet !== cur || cur >= sheets : sheet !== cur - 1)) return false;
    target = null; held = true; return true;
  };
  const release = (sheet: number, dir: number, turned: boolean): Gesture => {
    if (!held) return { status: 'refused' };
    held = false;
    if (!turned) return { status: 'moved', turn: { sheet, to: dir > 0 ? 0 : 1 } }; // la feuille retombe de son côté
    if (dir > 0) { cur = sheet + 1; side = 'left'; return { status: 'moved', turn: { sheet, to: 1 } } }
    cur = sheet; side = 'right'; return { status: 'moved', turn: { sheet, to: 0 } };
  };
  const openAt = (at: number, sd: Side) => { target = null; cur = Math.max(0, Math.min(sheets, at)); side = sd; held = false };
  const visible = () => cur === 0 ? [0] : cur === sheets ? [pages - 1] : phone() ? [2 * cur - (side === 'left' ? 1 : 0)] : [2 * cur - 1, 2 * cur];
  return { get cur() { return cur }, get side() { return side }, next, prev, startTrajet, trajetStep, grab, release, openAt, visible,
    isHeld: () => held, isBusy: () => busy, setBusy: (value: boolean) => { busy = value } };
}
