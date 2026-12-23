// Outils de dessin des pages du livre : couleurs, polices, textes, étiquettes et boutons.
/* ---------- palette « atelier » ---------- */
export const OAK = '#D9C3A0', OAKD = '#CDB48C', GRA = '#2F3437', SLATE = '#3A3F42', IVORY = '#F4EBDD',
  PENCIL = '#23476E', WALNUT = '#4E3F2C', RUST = '#B5532E', PAPER = '#F7F1E6',
  // Encres des petits textes : plus foncées que celles des titres, parce que des lettres fines paraissent plus claires
  INK = '#15181A', SEPIA = '#2E2214', NAVY = '#17324F';
export const SLAB = '"Zilla Slab", Rockwell, Georgia, serif', SANS = '"Atkinson Hyperlegible", system-ui, sans-serif';

/* ---------- mise en page d'une page : 1024 × 1454, onglets à part ---------- */
export const PW = 1024, PH = 1454, PAD = 88;
export type Ctx = CanvasRenderingContext2D;
export type Region = { x: number; y: number; w: number; h: number; go?: number; href?: string; mail?: boolean; label?: string; group?: string; fiche?: string };
export const F = (w: number, s: number, fam = SANS) => `${w} ${s}px ${fam}`;

// Écrit une ligne ; les petits textes fins reçoivent un trait à peine plus épais, pour rester bien noirs à l'écran
export function ink(c: Ctx, t: string, x: number, y: number, size: number, w: number, col: string) {
  c.fillText(t, x, y); if (w > 400 || size > 40) return;
  c.strokeStyle = col; c.lineWidth = .7; c.lineJoin = 'round'; c.strokeText(t, x, y);
}
export function wrap(c: Ctx, t: string, x: number, y: number, maxW: number, size: number, w: number, lh: number, col: string, fam = SANS) {
  c.font = F(w, size, fam); c.fillStyle = col; c.textAlign = 'left';
  let line = '';
  for (const wd of t.split(' ')) {
    const tst = line ? line + ' ' + wd : wd;
    if (c.measureText(tst).width > maxW && line) { ink(c, line, x, y, size, w, col); y += size * lh; line = wd } else line = tst;
  }
  if (line) { ink(c, line, x, y, size, w, col); y += size * lh }
  return y;
}
export function txt(c: Ctx, t: string, x: number, y: number, size: number, w: number, col: string, al: CanvasTextAlign = 'left', fam = SANS) {
  c.font = F(w, size, fam); c.fillStyle = col; c.textAlign = al; ink(c, t, x, y, size, w, col); c.textAlign = 'left';
}
// Taille de police qui fait tenir un texte sur une largeur donnée
export function fitSize(c: Ctx, t: string, maxW: number, size: number, w: number, fam = SANS) {
  c.font = F(w, size, fam); const m = c.measureText(t).width; return m > maxW ? Math.floor(size * maxW / m) : size;
}
export function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) {
  c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
}
export const num = (c: Ctx, side: number, n: number | string) => txt(c, String(n), side ? PAD : PW - PAD, PH - 64, 28, 400, 'rgba(21,24,26,.75)', side ? 'left' : 'right');
export function head(c: Ctx, k: number, kicker: string, title: string, y = PAD + 40) {
  if (kicker) txt(c, kicker.toUpperCase(), PAD, y, 26 * k, 700, NAVY);
  return wrap(c, title, PAD, y + 84 * k, PW - PAD * 2, 74 * k, 700, 1.04, GRA, SLAB) + 16 * k;
}
export const para = (c: Ctx, t: string, y: number, k: number, size = 33) => wrap(c, t, PAD, y, PW - PAD * 2, size * k, 400, 1.42, INK) + 18 * k;
// Étiquettes sur plusieurs lignes
export function tags(c: Ctx, list: string[], x0: number, y: number, k: number, maxW = PW - PAD * 2) {
  const s = 23 * k, h = 42 * k; c.font = F(700, s); let x = x0;
  for (const t of list) {
    const w = c.measureText(t).width + 32 * k;
    if (x + w > x0 + maxW && x > x0) { x = x0; y += h + 10 * k }
    c.strokeStyle = GRA; c.lineWidth = 2.5; rr(c, x, y, w, h, 6); c.stroke();
    txt(c, t, x + 16 * k, y + h * .68, s, 700, INK); x += w + 10 * k;
  }
  return y + h + 14 * k;
}
// Bouton dessiné sur la page, cliquable dans le livre
export function button(c: Ctx, R: Region[], label: string, x: number, y: number, filled: boolean, r: Omit<Region, 'x' | 'y' | 'w' | 'h'>, size = 27) {
  c.font = F(700, size); const w = c.measureText(label).width + 52, h = size * 2.2;
  rr(c, x, y, w, h, 6);
  if (filled) { c.fillStyle = GRA; c.fill() } else { c.strokeStyle = GRA; c.lineWidth = 3; c.stroke() }
  txt(c, label, x + 26, y + h * .64, size, 700, filled ? IVORY : GRA);
  R.push({ x, y, w, h, label, ...r });
  return x + w + 14;
}




