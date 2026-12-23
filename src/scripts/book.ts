// Livre 3D de la page d'accueil : les pages sont dessinées dans des canvas,
// puis posées sur le modèle 3D du livre (book-model.ts). Ici : dessin des pages, caméra, navigation.
import * as THREE from 'three';
import { createBook, createTable, createRoom, normals, crisp, PAGE_H, TOP_Z, type Mark } from './book-model';
import { Paper } from './book-paper';
import { createBookPosition, FICHE_STORAGE_KEY } from './book-position';

/* ---------- données envoyées par Book.astro ---------- */
type Project = {
  slug: string; title: string; summary: string; period: string; context: string; stack: string[];
  repo?: string; demo?: string; kind: 'data' | 'perso'; href: string;
};
type Step = { when: string; title: string; text: string };
type Skill = { label: string; tools: string };
type Data = {
  lang: 'fr' | 'en';
  name: string;
  t: Record<string, string>;
  hero: { title: string[]; lead: string; status: string };
  about: string[];
  projects: Project[];
  path: Step[];
  skills: Skill[];
  coursework: string;
  contact: { lead: string; user: string; domain: string; linkedin: string; github: string; cv: string };
  classicHref: string;
};
const D: Data = JSON.parse(document.getElementById('book-data')!.textContent!);
const T = D.t;

/* ---------- palette « atelier » ---------- */
const OAK = '#D9C3A0', OAKD = '#CDB48C', GRA = '#2F3437', SLATE = '#3A3F42', IVORY = '#F4EBDD',
  PENCIL = '#23476E', WALNUT = '#4E3F2C', RUST = '#B5532E', PAPER = '#F7F1E6',
  // Encres des petits textes : plus foncées que celles des titres, parce que des lettres fines paraissent plus claires
  INK = '#15181A', SEPIA = '#2E2214', NAVY = '#17324F';
const SLAB = '"Zilla Slab", Rockwell, Georgia, serif', SANS = '"Atkinson Hyperlegible", system-ui, sans-serif';

/* ---------- mise en page d'une page : 1024 × 1454, onglets à part ---------- */
const PW = 1024, PH = 1454, PAD = 88;
type Ctx = CanvasRenderingContext2D;
type Region = { x: number; y: number; w: number; h: number; go?: number; href?: string; mail?: boolean; label?: string; group?: string; fiche?: string };
const F = (w: number, s: number, fam = SANS) => `${w} ${s}px ${fam}`;

// Écrit une ligne ; les petits textes fins reçoivent un trait à peine plus épais, pour rester bien noirs à l'écran
function ink(c: Ctx, t: string, x: number, y: number, size: number, w: number, col: string) {
  c.fillText(t, x, y); if (w > 400 || size > 40) return;
  c.strokeStyle = col; c.lineWidth = .7; c.lineJoin = 'round'; c.strokeText(t, x, y);
}
function wrap(c: Ctx, t: string, x: number, y: number, maxW: number, size: number, w: number, lh: number, col: string, fam = SANS) {
  c.font = F(w, size, fam); c.fillStyle = col; c.textAlign = 'left';
  let line = '';
  for (const wd of t.split(' ')) {
    const tst = line ? line + ' ' + wd : wd;
    if (c.measureText(tst).width > maxW && line) { ink(c, line, x, y, size, w, col); y += size * lh; line = wd } else line = tst;
  }
  if (line) { ink(c, line, x, y, size, w, col); y += size * lh }
  return y;
}
function txt(c: Ctx, t: string, x: number, y: number, size: number, w: number, col: string, al: CanvasTextAlign = 'left', fam = SANS) {
  c.font = F(w, size, fam); c.fillStyle = col; c.textAlign = al; ink(c, t, x, y, size, w, col); c.textAlign = 'left';
}
// Taille de police qui fait tenir un texte sur une largeur donnée
function fitSize(c: Ctx, t: string, maxW: number, size: number, w: number, fam = SANS) {
  c.font = F(w, size, fam); const m = c.measureText(t).width; return m > maxW ? Math.floor(size * maxW / m) : size;
}
function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) {
  c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
}
const num = (c: Ctx, side: number, n: number | string) => txt(c, String(n), side ? PAD : PW - PAD, PH - 64, 28, 400, 'rgba(21,24,26,.75)', side ? 'left' : 'right');
function head(c: Ctx, k: number, kicker: string, title: string, y = PAD + 40) {
  if (kicker) txt(c, kicker.toUpperCase(), PAD, y, 26 * k, 700, NAVY);
  return wrap(c, title, PAD, y + 84 * k, PW - PAD * 2, 74 * k, 700, 1.04, GRA, SLAB) + 16 * k;
}
const para = (c: Ctx, t: string, y: number, k: number, size = 33) => wrap(c, t, PAD, y, PW - PAD * 2, size * k, 400, 1.42, INK) + 18 * k;
// Étiquettes sur plusieurs lignes
function tags(c: Ctx, list: string[], x0: number, y: number, k: number, maxW = PW - PAD * 2) {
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
function button(c: Ctx, R: Region[], label: string, x: number, y: number, filled: boolean, r: Omit<Region, 'x' | 'y' | 'w' | 'h'>, size = 27) {
  c.font = F(700, size); const w = c.measureText(label).width + 52, h = size * 2.2;
  rr(c, x, y, w, h, 6);
  if (filled) { c.fillStyle = GRA; c.fill() } else { c.strokeStyle = GRA; c.lineWidth = 3; c.stroke() }
  txt(c, label, x + 26, y + h * .64, size, 700, filled ? IVORY : GRA);
  R.push({ x, y, w, h, label, ...r });
  return x + w + 14;
}

/* ---------- illustrations des projets ---------- */
const imgs: Record<string, HTMLImageElement> = {};
const loadImg = (k: string, src: string) => new Promise<void>((r) => { const im = new Image(); im.onload = () => { imgs[k] = im; im.decode().catch(() => {}).then(() => r()) }; im.onerror = () => r(); im.src = src });
// Petit générateur pseudo-aléatoire stable, pour que les dessins soient identiques à chaque visite
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const ART: Record<string, (c: Ctx, w: number, h: number) => void> = {
  'feux-satellite'(c, w, h) {
    c.fillStyle = SLATE; c.fillRect(0, 0, w, h); const r = rnd(7);
    for (let x = 30; x < w; x += 34) for (let y = 30; y < h - 120; y += 34) {
      const d = Math.hypot((x - w * .72) / w, (y - h * .62) / h), p = r();
      if (p > .35 + d * 1.6) { c.fillStyle = p > .9 ? '#F2C14E' : p > .7 ? RUST : '#E07B39'; c.beginPath(); c.arc(x, y, 6 + p * 6, 0, 7); c.fill() }
      else { c.fillStyle = 'rgba(244,235,221,.12)'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill() }
    }
    c.strokeStyle = IVORY; c.lineWidth = 4; c.beginPath();
    for (let i = 0; i <= 26; i++) { const x = 40 + i * (w - 80) / 26, y = h - 40 - (Math.sin(i * 1.3) * .3 + .5 + r() * .4) * 60; i ? c.lineTo(x, y) : c.moveTo(x, y) } c.stroke();
  },
  'rag-rapport-annuel'(c, w, h) {
    c.fillStyle = PENCIL; c.fillRect(0, 0, w, h);
    for (let i = 4; i >= 0; i--) { c.fillStyle = i ? `rgba(244,235,221,${.25 + .12 * (4 - i)})` : IVORY; c.fillRect(170 + i * 26, 70 - i * 12, 420, 470) }
    c.fillStyle = 'rgba(47,52,55,.35)'; for (let l = 0; l < 13; l++) c.fillRect(205, 120 + l * 30, l % 4 === 3 ? 220 : 340, 9);
    c.fillStyle = OAK; c.fillRect(198, 263, 354, 26); c.fillStyle = GRA; c.fillRect(205, 270, 300, 11);
    c.strokeStyle = GRA; c.lineWidth = 16; c.beginPath(); c.arc(640, 270, 92, 0, 7); c.stroke();
    c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(705, 340); c.lineTo(800, 440); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = 'rgba(244,235,221,.25)'; c.beginPath(); c.arc(640, 270, 84, 0, 7); c.fill();
    rr(c, 760, 110, 150, 60, 30); c.fillStyle = OAK; c.fill(); txt(c, 'p. 142', 835, 151, 30, 700, GRA, 'center');
  },
  'sav-bouygues'(c, w, h) {
    c.fillStyle = OAKD; c.fillRect(0, 0, w, h); const r = rnd(3);
    for (let i = 0; i < 9; i++) {
      const y = 50 + i * 52, len = 120 + r() * 520 + (i === 2 || i === 6 ? 160 : 0);
      rr(c, 70, y, 90, 34, 6); c.fillStyle = IVORY; c.fill();
      rr(c, 180, y + 6, len, 22, 11); c.fillStyle = len > 560 ? RUST : GRA; c.fill();
    }
    c.setLineDash([14, 12]); c.strokeStyle = PENCIL; c.lineWidth = 5; c.beginPath(); c.moveTo(740, 30); c.lineTo(740, h - 20); c.stroke(); c.setLineDash([]);
  },
  'reseau-social-fullstack'(c, w, h) {
    c.fillStyle = GRA; c.fillRect(0, 0, w, h); const r = rnd(11), pts: number[][] = [];
    for (let i = 0; i < 22; i++) pts.push([60 + r() * (w - 120), 50 + r() * (h - 100), 10 + r() * 22]);
    pts.push([w / 2, h / 2, 48]);
    c.strokeStyle = 'rgba(244,235,221,.35)'; c.lineWidth = 3;
    pts.forEach((p, i) => pts.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 260) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke() } }));
    pts.forEach((p, i) => { c.fillStyle = i === pts.length - 1 ? OAK : i % 3 ? IVORY : '#7FA3C9'; c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); c.fill() });
  },
  'moteur-recherche-films'(c, w, h) {
    c.fillStyle = SLATE; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h / 2 + 40); c.rotate(-.12); c.fillStyle = '#1F2326'; c.fillRect(-w, -110, w * 2, 220);
    c.fillStyle = IVORY; for (let x = -w; x < w; x += 54) { c.fillRect(x, -96, 26, 20); c.fillRect(x, 76, 26, 20) }
    const cols = [OAK, '#7FA3C9', RUST, OAKD, IVORY, PENCIL]; for (let i = -6; i < 6; i++) { c.fillStyle = cols[(i + 12) % 6]; c.fillRect(i * 170 + 10, -62, 150, 124) }
    c.restore();
    rr(c, 140, 60, w - 280, 84, 42); c.fillStyle = IVORY; c.fill();
    c.strokeStyle = GRA; c.lineWidth = 7; c.beginPath(); c.arc(200, 100, 18, 0, 7); c.stroke(); c.beginPath(); c.moveTo(213, 113); c.lineTo(228, 128); c.stroke();
    c.fillStyle = 'rgba(47,52,55,.5)'; c.fillRect(250, 94, 280, 12);
  },
  'scoring-marche'(c, w, h) {
    c.fillStyle = OAK; c.fillRect(0, 0, w, h);
    const v = [.35, .5, .42, .8, .6, .95, .55, .7];
    v.forEach((p, i) => { const bh = p * (h - 140); c.fillStyle = i === 5 ? PENCIL : GRA; c.fillRect(90 + i * 72, h - 60 - bh, 50, bh) });
    c.fillStyle = GRA; c.fillRect(70, h - 60, 590, 5);
    c.lineWidth = 34; c.strokeStyle = 'rgba(47,52,55,.2)'; c.beginPath(); c.arc(830, 330, 110, Math.PI, 0); c.stroke();
    c.strokeStyle = PENCIL; c.beginPath(); c.arc(830, 330, 110, Math.PI, Math.PI * 1.78); c.stroke();
    txt(c, '78', 830, 320, 64, 700, GRA, 'center', SLAB);
  },
  'controle-technique'(c, w, h) {
    c.fillStyle = PENCIL; c.fillRect(0, 0, w, h); const r = rnd(5), sh = [IVORY, OAK, OAKD, '#B89868', WALNUT];
    for (let y = 0; y < 9; y++) for (let x = 0; x < 13; x++) {
      const cx = 150 + x * 58 + (y % 2) * 29, cy = 60 + y * 52, d = Math.hypot(cx - w / 2, (cy - h / 2) * 1.4);
      if (d > 330 + r() * 60) continue;
      c.fillStyle = sh[Math.min(4, Math.floor(r() * 2 + (cx < 450 && cy < 250 ? 3 : cy / h * 3)))];
      c.beginPath(); for (let a = 0; a < 6; a++) { const t = Math.PI / 6 + a * Math.PI / 3; c.lineTo(cx + 30 * Math.cos(t), cy + 30 * Math.sin(t)) } c.fill();
    }
  },
  'serveur-maison'(c, w, h) {
    c.fillStyle = GRA; c.fillRect(0, 0, w, h);
    [[OAKD, 470], [PENCIL, 380], ['#7FA3C9', 290]].forEach(([col, s], i) => { rr(c, w / 2 - +s * .78, h / 2 - +s * .5 + 10, +s * 1.56, +s * .98, 30 - i * 6); c.strokeStyle = col as string; c.lineWidth = 8; c.setLineDash(i === 0 ? [20, 14] : []); c.stroke() });
    c.setLineDash([]);
    for (let i = 0; i < 3; i++) { rr(c, w / 2 - 150, 175 + i * 66, 300, 54, 8); c.fillStyle = IVORY; c.fill(); c.fillStyle = i === 1 ? RUST : '#5BA36B'; c.beginPath(); c.arc(w / 2 + 115, 202 + i * 66, 9, 0, 7); c.fill(); c.fillStyle = 'rgba(47,52,55,.4)'; c.fillRect(w / 2 - 125, 196 + i * 66, 150, 10) }
  },
  menuiserie(c, w, h) {
    const im = imgs['menuiserie'];
    if (im) { const s = Math.max(w / im.width, h / im.height); c.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s); return }
    c.fillStyle = OAK; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? OAKD : '#C9AA78'; c.fillRect(0, i * h / 7, w, h / 7 - 6) }
  },
  // Un manche vu de face : les notes de la pentatonique de la mineur, cases 4 à 17, les la en couleur
  'cours-guitare'(c, w, h) {
    c.fillStyle = SLATE; c.fillRect(0, 0, w, h);
    const x0 = 40, cw = (w - 80) / 14, y0 = h * .2, sg = (h * .62) / 5;
    c.fillStyle = WALNUT; c.fillRect(x0, y0 - 26, cw * 14, sg * 5 + 52);
    c.fillStyle = 'rgba(244,235,221,.25)';
    [5, 7, 9, 15, 17].forEach((f) => { c.beginPath(); c.arc(x0 + (f - 3.5) * cw, y0 + sg * 2.5, 9, 0, 7); c.fill() });
    for (let n = 0; n <= 14; n++) { c.fillStyle = n === 9 ? IVORY : 'rgba(244,235,221,.55)'; c.fillRect(x0 + n * cw - (n === 9 ? 3 : 1.5), y0 - 26, n === 9 ? 6 : 3, sg * 5 + 52) }
    const open = [4, 11, 7, 2, 9, 4], pent = [9, 0, 2, 4, 7];
    open.forEach((o, i) => {
      const y = y0 + i * sg; c.fillStyle = OAKD; c.fillRect(x0, y - 1 - i * .5, cw * 14, 2 + i);
      for (let f = 4; f <= 17; f++) { const n = (o + f) % 12; if (!pent.includes(n)) continue; c.fillStyle = n === 9 ? '#E07B39' : IVORY; c.beginPath(); c.arc(x0 + (f - 3.5) * cw, y, 17, 0, 7); c.fill() }
    });
  },
};
function genericArt(c: Ctx, w: number, h: number, i: number) {
  c.fillStyle = [SLATE, PENCIL, OAKD, GRA][i % 4]; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(244,235,221,.25)'; c.lineWidth = 3; for (let r = 60; r < 600; r += 60) { c.beginPath(); c.arc(w * .7, h * .6, r, 0, 7); c.stroke() }
}

/* ---------- les pages ---------- */
type Page = { id: string; short: string; draw: (c: Ctx, R: Region[], k: number, side: number) => number; limit?: number; cover?: boolean };
const idx = (p: Project) => D.projects.indexOf(p);
const shortSummary = (s: string) => {
  if (s.length <= 190) return s;
  const cut = s.indexOf(':'); if (cut > 40 && cut < 200) return s.slice(0, cut).trim() + '.';
  return s.slice(0, s.lastIndexOf(' ', 180)) + '…';
};
const pages: Page[] = [];
const pageOf = (id: string) => pages.findIndex((p) => p.id === id);
let pnum = 0; // numéro imprimé en bas des pages intérieures
const numbered = new Map<string, number>();

// Les plats sont dessinés deux fois : en couleur, puis en masque (dorure et bois incrusté) pour les reflets.
// Masque : vert = rugosité, bleu = métal. La toile est mate, la dorure brille.
const GOLD = '#F6D48A', M_CLOTH = 'rgb(0,222,0)', M_GOLD = 'rgb(0,92,165)', M_WOOD = 'rgb(0,120,0)';
let wood: HTMLImageElement | null = null;
function disc(c: Ctx, x: number, y: number, r: number, mask: boolean) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = mask ? M_WOOD : OAK; c.fill();
  if (!mask) {
    c.clip(); if (wood) c.drawImage(wood, 700, 890, 290, 264, x - r, y - r, r * 2.2, r * 2);
    c.lineWidth = 14; c.strokeStyle = 'rgba(30,16,6,.35)'; c.beginPath(); c.arc(x + 4, y + 5, r + 3, 0, 7); c.stroke();
  }
  c.restore(); c.strokeStyle = mask ? M_GOLD : GOLD; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r + 14, 0, 7); c.stroke();
}
function coverArt(c: Ctx, mask: boolean) {
  const g = mask ? M_GOLD : GOLD;
  c.fillStyle = mask ? M_CLOTH : PENCIL; c.fillRect(0, 0, PW, PH);
  disc(c, PW * .64, PH * .285, PW * .25, mask);
  c.strokeStyle = g; c.lineWidth = 4; c.strokeRect(56, 56, PW - 112, PH - 112);
  // Le réglet du menuisier, gravé sous le disque
  c.fillStyle = g; c.fillRect(110, PH * .545, PW - 220, 4); for (let i = 0; i <= 50; i++) c.fillRect(110 + i * (PW - 224) / 50, PH * .545, 3, i % 10 ? i % 5 ? 14 : 24 : 38);
  txt(c, T.coverKicker, 110, 156, 34, 700, g);
  const [a, b] = D.name.split(' '); const rest = D.name.slice(a.length + 1) || b;
  const s = Math.min(150, fitSize(c, rest, PW - 220, 150, 700, SLAB), fitSize(c, a, PW - 220, 150, 700, SLAB));
  txt(c, a, 110, PH - 470, s, 700, g, 'left', SLAB); txt(c, rest, 110, PH - 470 + s * 1.02, s, 700, g, 'left', SLAB);
  const y = wrap(c, D.hero.title.join(' '), 110, PH - 262, PW - 260, 46, 700, 1.2, g, SLAB);
  wrap(c, T.coverRole, 110, y + 14, PW - 260, 34, 700, 1.35, mask ? M_CLOTH : IVORY);
}
function backArt(c: Ctx, mask: boolean, R?: Region[]) {
  const g = mask ? M_GOLD : GOLD;
  c.fillStyle = mask ? M_CLOTH : PENCIL; c.fillRect(0, 0, PW, PH);
  c.strokeStyle = g; c.lineWidth = 4; c.strokeRect(56, 56, PW - 112, PH - 112);
  disc(c, PW / 2, PH * .72, PW * .13, mask);
  txt(c, T.thanks, PW / 2, 330, fitSize(c, T.thanks, PW - 240, 68, 700, SLAB), 700, g, 'center', SLAB);
  txt(c, D.name, PW / 2, 420, 38, 700, mask ? M_CLOTH : IVORY, 'center');
  const mail = `${D.contact.user}@${D.contact.domain}`;
  txt(c, mail, PW / 2, 486, fitSize(c, mail, PW - 240, 38, 700), 700, g, 'center');
  R?.push({ x: PAD, y: 436, w: PW - PAD * 2, h: 74, mail: true, href: 'mailto:', label: mail });
}
function spineArt(c: Ctx, w: number, h: number, mask: boolean) {
  const g = mask ? M_GOLD : GOLD;
  c.fillStyle = mask ? M_CLOTH : PENCIL; c.fillRect(0, 0, w, h);
  c.fillStyle = g; for (const y of [90, 104, h - 94, h - 108]) c.fillRect(w * .27, y, w * .46, 5);
  c.save(); c.translate(w / 2, h / 2); c.rotate(Math.PI / 2); txt(c, D.name, 0, 20, 62, 700, g, 'center', SLAB); c.restore();
}
pages.push({ id: 'cover', short: T.cover, cover: true, draw(c) { coverArt(c, false); return 0 } });
pages.push({
  id: 'toc', short: T.toc, draw(c, R, k) {
    let y = head(c, k, '', T.toc, PAD - 10);
    const row = (label: string, id: string, main: boolean) => {
      const n = numbered.get(id) ?? '', h = (main ? 76 : 54) * k;
      if (main) { c.fillStyle = '#D9CDB6'; c.fillRect(PAD, y, PW - PAD * 2, 3) }
      const s = (main ? 38 : 27) * k, x = main ? PAD : PAD + 34;
      c.font = F(main ? 700 : 400, s, main ? SLAB : SANS);
      let t = label; const maxW = PW - PAD * 2 - 110 - (x - PAD);
      if (c.measureText(t).width > maxW) { while (c.measureText(t + '…').width > maxW && t.length > 4) t = t.slice(0, -1); t = t.trimEnd() + '…' }
      txt(c, t, x, y + h * .7, s, main ? 700 : 400, main ? GRA : INK, 'left', main ? SLAB : SANS);
      txt(c, String(n), PW - PAD, y + h * .7, s, main ? 700 : 400, main ? GRA : SEPIA, 'right');
      R.push({ x: PAD, y, w: PW - PAD * 2, h, go: pageOf(id), label }); y += h;
    };
    row(T.about, 'about', true);
    row(T.work, D.projects[0] ? 'p-' + D.projects[0].slug : 'about', true);
    D.projects.filter((p) => p.kind === 'data').forEach((p) => row(p.title, 'p-' + p.slug, false));
    const side = D.projects.filter((p) => p.kind === 'perso');
    if (side.length) { row(T.side, 'p-' + side[0].slug, true); side.forEach((p) => row(p.title, 'p-' + p.slug, false)) }
    row(T.path, 'path', true); row(T.skills, 'skills', true); row(T.contact, 'contact', true);
    return y;
  },
});
pages.push({
  id: 'about', short: T.about, draw(c, R, k, side) {
    let y = head(c, k, T.about, D.hero.title.join(' '));
    for (const p of D.about) y = para(c, p, y, k, 31);
    y += 6 * k; c.fillStyle = OAK; rr(c, PAD, y, PW - PAD * 2, 74 * k, 8); c.fill();
    c.fillStyle = '#5BA36B'; c.beginPath(); c.arc(PAD + 34, y + 37 * k, 9, 0, 7); c.fill();
    wrap(c, D.hero.status, PAD + 60, y + 47 * k, PW - PAD * 2 - 80, 26 * k, 700, 1.2, INK);
    num(c, side, numbered.get('about')!); return y + 74 * k;
  },
});
D.projects.forEach((p) => pages.push({
  id: 'p-' + p.slug, short: `${T.projectShort} ${idx(p) + 1}`,
  draw(c, R, k, side) {
    const AH = 540;
    c.save(); c.beginPath(); c.rect(0, 0, PW, AH); c.clip(); (ART[p.slug] ?? ((c, w, h) => genericArt(c, w, h, idx(p))))(c, PW, AH); c.restore();
    const kick = `${p.kind === 'data' ? T.work : T.side} · ${String(idx(p) + 1).padStart(2, '0')}`;
    let y = AH + 78;
    txt(c, kick.toUpperCase(), PAD, y, 26 * k, 700, NAVY); txt(c, p.period, PW - PAD, y, 26 * k, 400, SEPIA, 'right');
    y = wrap(c, p.title, PAD, y + 78 * k, PW - PAD * 2, 66 * k, 700, 1.06, GRA, SLAB) + 10 * k;
    y = para(c, shortSummary(p.summary), y, k, 35);
    y = wrap(c, p.context, PAD, y - 2 * k, PW - PAD * 2, 27 * k, 400, 1.35, SEPIA) + 14 * k;
    const st = p.stack.length > 8 ? [...p.stack.slice(0, 7), `+${p.stack.length - 7}`] : p.stack;
    y = tags(c, st, PAD, y - 12 * k, k * 1.12);
    let x = PAD; const by = Math.max(y + 24 * k, PH - 250);
    const bs = 31 * Math.min(1, k + .1);
    x = button(c, R, T.read + ' →', x, by, true, { href: p.href, group: kick, fiche: p.slug }, bs);
    if (p.demo) x = button(c, R, T.demo, x, by, false, { href: p.demo, group: kick }, bs);
    if (p.repo) button(c, R, T.code, x, by, false, { href: p.repo, group: kick }, bs);
    num(c, side, numbered.get('p-' + p.slug)!); return by + bs * 2.2;
  },
}));
pages.push({
  id: 'path', short: T.path, draw(c, R, k, side) {
    let y = head(c, k, T.cvKicker, T.path);
    for (const s of D.path) {
      c.fillStyle = '#D9CDB6'; c.fillRect(PAD, y, PW - PAD * 2, 3);
      txt(c, s.when, PAD, y + 44 * k, 25 * k, 700, NAVY);
      let yy = wrap(c, s.title, PAD, y + 90 * k, PW - PAD * 2, 34 * k, 700, 1.15, GRA, SLAB);
      yy = wrap(c, s.text, PAD, yy + 2, PW - PAD * 2, 29 * k, 400, 1.36, INK);
      y = yy + 8 * k;
    }
    num(c, side, numbered.get('path')!); return y;
  },
});
pages.push({
  id: 'skills', short: T.skills, draw(c, R, k, side) {
    let y = head(c, k, T.cvKicker, T.skills);
    for (const s of D.skills) {
      c.fillStyle = '#D9CDB6'; c.fillRect(PAD, y, PW - PAD * 2, 3);
      let yy = wrap(c, s.label, PAD, y + 46 * k, PW - PAD * 2, 30 * k, 700, 1.15, GRA, SLAB);
      y = wrap(c, s.tools, PAD, yy + 2, PW - PAD * 2, 27 * k, 400, 1.34, INK) + 6 * k;
    }
    y = wrap(c, D.coursework, PAD, y + 34 * k, PW - PAD * 2, 24 * k, 400, 1.35, SEPIA);
    num(c, side, numbered.get('skills')!); return y;
  },
});
pages.push({
  id: 'contact', short: T.contact, limit: PH - 120, draw(c, R, k, side) {
    let y = head(c, k, T.contact, T.contactTitle);
    y = para(c, D.contact.lead, y + 10 * k, k, 37) + 20 * k;
    const mail = `${D.contact.user}@${D.contact.domain}`, ms = fitSize(c, mail, PW - PAD * 2, 56, 700, SLAB);
    txt(c, mail, PAD, y + 50 * k, ms * Math.min(1, k + .1), 700, PENCIL, 'left', SLAB);
    R.push({ x: PAD, y: y, w: PW - PAD * 2, h: 70, mail: true, href: 'mailto:', label: mail });
    y += 120 * k;
    let x = button(c, R, T.email, PAD, y, true, { mail: true, href: 'mailto:' }, 34);
    button(c, R, T.cv, x, y, false, { href: D.contact.cv }, 34);
    y += 100;
    x = button(c, R, 'LinkedIn', PAD, y, false, { href: D.contact.linkedin }, 34);
    button(c, R, 'GitHub', x, y, false, { href: D.contact.github }, 34);
    y += 170;
    c.fillStyle = '#D9CDB6'; c.fillRect(PAD, y - 60, PW - PAD * 2, 3);
    const ye = wrap(c, T.classicNote, PAD, y, PW - PAD * 2, 28 * k, 400, 1.4, SEPIA);
    R.push({ x: PAD, y: y - 36, w: PW - PAD * 2, h: ye - y + 40, href: D.classicHref, label: T.classic });
    num(c, side, numbered.get('contact')!); return y;
  },
});
// Le dos de couverture doit tomber au verso d'une feuille : on ajoute une page de notes si besoin.
if (pages.length % 2 === 0) pages.push({
  id: 'notes', short: T.notes, draw(c, R, k, side) {
    txt(c, T.notes.toUpperCase(), PAD, PAD + 40, 26, 700, PENCIL);
    c.fillStyle = 'rgba(35,71,110,.18)'; for (let y = PAD + 120; y < PH - 120; y += 64) c.fillRect(PAD, y, PW - PAD * 2, 2);
    return 0;
  },
});
pages.push({
  id: 'back', short: T.end, cover: true, draw(c, R) { backArt(c, false, R); return 0 },
});
pages.forEach((p) => { if (p.id !== 'toc' && !p.cover && p.id !== 'notes') numbered.set(p.id, ++pnum) });

const n = pages.length / 2; // nombre de feuilles
// Une page paire est le recto (à droite) de la feuille i/2 ; une page impaire est le verso (à gauche) de la feuille suivante.
const spreadOf = (pi: number): [number, 'left' | 'right'] => pi % 2 ? [(pi + 1) / 2, 'left'] : [pi / 2, 'right'];

/* ---------- marque-pages ---------- */
const MARKS: Record<number, Mark> = {};
const firstSide = D.projects.find((p) => p.kind === 'perso');
([[T.tabWork, OAK, .05, D.projects[0] ? 'p-' + D.projects[0].slug : 'about'], ...(firstSide ? [[T.tabSide, '#9FB7D3', .285, 'p-' + firstSide.slug]] : []),
  [T.tabCv, IVORY, .52, 'path'], [T.tabContact, '#E3A77E', .755, 'contact']] as [string, string, number, string][])
  .forEach(([label, col, x, id]) => { const page = pageOf(id), sheet = Math.floor(page / 2); if (!MARKS[sheet]) MARKS[sheet] = { label, col, x, page } });

/* ---------- textures ---------- */
const small = matchMedia('(max-width:700px)').matches;
const CW = small ? 768 : 1024, CH = Math.round(PH * CW / PW);
const regions: Region[][] = [], fitK: number[] = []; // zones cliquables, et réduction retenue pour que chaque page tienne
// Le canvas peut être en basse (CW) ou haute définition (pages visibles) : l'échelle suit sa largeur.
// Le verso est dessiné en miroir, parce que la feuille est vue de dos.
function paint(i: number, side: number, cv: HTMLCanvasElement) {
  const c = cv.getContext('2d')!; const page = pages[i * 2 + side];
  const CW = cv.width, K = CW / PW;
  for (const k of [1, .95, .9, .85, .8, .75, .7, .65]) {
    if (k > (fitK[i * 2 + side] ?? 1)) continue;
    fitK[i * 2 + side] = k;
    if (side) c.setTransform(-K, 0, 0, K, CW, 0); else c.setTransform(K, 0, 0, K, 0, 0);
    c.fillStyle = PAPER; c.fillRect(0, 0, PW, PH);
    const R: Region[] = []; const bottom = page.draw(c, R, k, side); regions[i * 2 + side] = R;
    if (!page.cover) {
      // Le modèle ombre déjà la reliure ; on ajoute juste l'assombrissement du fond du pli
      const gx = side ? PW : 0, g = c.createLinearGradient(gx, 0, side ? PW - 90 : 90, 0); g.addColorStop(0, 'rgba(70,45,20,.42)'); g.addColorStop(.3, 'rgba(70,45,20,.14)'); g.addColorStop(1, 'rgba(70,45,20,0)'); c.fillStyle = g; c.fillRect(side ? PW - 90 : 0, 0, 90, PH);
    }
    if (bottom <= (page.limit ?? PH - 110)) break;
  }
}

/* ---------- scène ---------- */
const stage = document.getElementById('stage')!, $ = (id: string) => document.getElementById(id)!;
let renderer: THREE.WebGLRenderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }) } catch { location.replace(D.classicHref); throw new Error('webgl') }
// Une seule définition, en mouvement comme à l'arrêt : celle de l'écran, pixel pour pixel. La netteté du texte vient de la
// matière des pages (voir « crisp »). Seule limite : un très grand écran, au-delà de 9 millions de pixels.
// Un téléphone très dense (3 pixels par point) qui peine peut descendre à 2 pendant le mouvement, jamais en dessous.
const area = () => Math.max(1, innerWidth * innerHeight), dpr = () => devicePixelRatio || 1;
const fullRatio = () => Math.max(Math.min(dpr(), 1.25), Math.min(dpr(), 3, Math.sqrt(9e6 / area())));
let effort = 0; // 0 : tout ; 1 : définition 2 pendant le mouvement, sur un téléphone très dense seulement
const motionRatio = () => effort ? Math.min(fullRatio(), Math.max(2, fullRatio() * .66)) : fullRatio();
renderer.setPixelRatio(fullRatio()); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping;
stage.prepend(renderer.domElement);
const FOV = 22, TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2)); // champ vertical de la zone du livre
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .25, 40);
scene.background = new THREE.Color(0xb08d5f); scene.environment = createRoom(renderer); scene.environmentIntensity = .62;
// « pose » incline la table entière (comme si on déplaçait la caméra) ; « inner » place le livre sur la table
const pose = new THREE.Group(), inner = new THREE.Group(); pose.add(inner); scene.add(pose);
const sun = new THREE.DirectionalLight(0xfff4e4, 2.55); sun.position.set(-2, 1.9, 4); sun.castShadow = true;
sun.shadow.mapSize.setScalar(1024); Object.assign(sun.shadow.camera, { left: -1.75, right: 1.75, top: 1.5, bottom: -1.5, near: .5, far: 9 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .006; sun.shadow.radius = 4;
const table = createTable(); pose.add(sun, sun.target, table.mesh);

const model = createBook(n, MARKS, PENCIL,
  (c, m, w, h) => {
    c.fillStyle = m.col; rr(c, 2, 2, w - 4, h + 20, [30, 30, 0, 0]); c.fill();
    txt(c, m.label, w / 2, h * .52, fitSize(c, m.label, w - 50, 74, 700, SLAB), 700, GRA, 'center', SLAB);
  }, spineArt);
inner.add(model.book);
const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy()); // la lecture en quatre points fait le reste
const tex = (cv: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(cv); t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t };
const mkCanvas = (w = CW, h = CH) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
// Matière qui porte la page (i, côté) : le plat pour les deux couvertures, la feuille pour les autres
const matOf = (i: number, sd: number) => (i === 0 && !sd ? model.front.face : i === n - 1 && sd ? model.back.face : sd ? model.leaves[i].mB : model.leaves[i].mF).material as THREE.MeshStandardMaterial;
// Une texture par page, à la taille de l'écran. Elles sont toutes dessinées dans la même feuille de brouillon,
// puis envoyées à la carte graphique : une seule grande image en mémoire, au lieu d'une par page.
const draft = mkCanvas(), prints = pages.map((_, pi) => { const t = tex(draft); matOf(pi >> 1, pi % 2).map = t; return t });
const masks = [false, true].map((isBack) => {
  const cv = mkCanvas(1024, PH), t = tex(cv, false), m = matOf(isBack ? n - 1 : 0, +isBack); m.roughnessMap = m.metalnessMap = t;
  return () => { const c = cv.getContext('2d')!; c.setTransform(isBack ? -1 : 1, 0, 0, 1, isBack ? PW : 0, 0); (isBack ? backArt : coverArt)(c, true); t.needsUpdate = true };
});
function repaint() {
  fresh.fill(false); fitK.length = 0; masks.forEach((m) => m()); model.repaint(); posed = false; around(); wake();
}
// Les pages sont dessinées à la demande : celles qu'on voit et leurs voisines tout de suite, les autres une par une
// quand le livre est immobile. Le chargement ne bloque pas, et aucune page n'arrive sans son texte.
const fresh: boolean[] = Array(2 * n).fill(false), widths: number[] = Array(2 * n).fill(0);
const maxTex = Math.min(renderer.capabilities.maxTextureSize, 4096), memory = small ? 170e6 : 340e6;
// Largeur d'une page dessinée : deux points par pixel d'écran (jusqu'à 3 par pixel CSS), pour la lecture en quatre points,
// dans la limite de la mémoire prévue pour l'ensemble des pages
function pageWidth(pi: number) {
  const closed = pi === 0 || pi === 2 * n - 1, px = stage.clientHeight * Math.max(fullRatio(), Math.min(dpr() * 2, 3)) / (2 * (distance(closed) - TOP_Z) * TAN);
  const cap = Math.sqrt(memory / (2 * n) / (PH / PW * 4 * 4 / 3));
  return Math.max(256, Math.min(maxTex, cap, Math.ceil(px * 1.03 / 32) * 32)) & ~3;
}
function print(pi: number, over?: (c: CanvasRenderingContext2D) => void) {
  const W = pageWidth(pi), H2 = Math.round(PH * W / PW), t = prints[pi];
  if (draft.width !== W || draft.height !== H2) { draft.width = W; draft.height = H2 }
  paint(pi >> 1, pi % 2, draft); over?.(draft.getContext('2d')!);
  if (widths[pi] !== W) { t.dispose(); widths[pi] = W }
  t.needsUpdate = true; renderer.initTexture(t); fresh[pi] = true;
}
function ensure(pi: number) { if (pi >= 0 && pi < 2 * n && !fresh[pi]) print(pi) }
function around() { for (let pi = 2 * reading.cur - 3; pi <= 2 * reading.cur + 2; pi++) ensure(pi) }
let ready = false, preparing = false;
function prepare() {
  const next = fresh.map((ok, pi) => ok ? -1 : pi).filter((pi) => pi >= 0).sort((a, b) => Math.abs(a - 2 * reading.cur) - Math.abs(b - 2 * reading.cur))[0];
  preparing = ready && next !== undefined; if (!preparing) return;
  if (!running && !fly) ensure(next);
  setTimeout(prepare, running ? 150 : 24);
}
// La fenêtre a changé de taille : les pages sont redessinées à leur nouvelle taille une fois le geste fini
let retouch: ReturnType<typeof setTimeout>;
function resize() {
  clearTimeout(retouch); retouch = setTimeout(() => {
    widths.forEach((w, pi) => { if (fresh[pi] && Math.abs(pageWidth(pi) / w - 1) > .04) fresh[pi] = false });
    if (fresh.every(Boolean)) return; around(); wake(); if (!preparing) prepare();
  }, 200);
}
// La carte graphique peut perdre sa mémoire (onglet resté longtemps en arrière-plan) : on redessine tout
renderer.domElement.addEventListener('webglcontextrestored', () => { scene.environment = createRoom(renderer); repaint(); if (!preparing) prepare() });

/* ---------- pose du livre ---------- */
const H = PAGE_H;
const Pp = Array(n).fill(0), V = Array(n).fill(0), Tg = Array(n).fill(0), S = Array(n).fill(1);
// Les feuilles du milieu suivent la simulation du papier ; les deux plats, rigides, un simple ressort.
const sheet = Array.from({ length: n }, () => new Paper()), rigid = (i: number) => i === 0 || i === n - 1;
let drag: { i: number; dir: number; p: number; s: number; y: number } | null = null;
const mq = matchMedia('(max-width:700px)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let q: ReturnType<typeof setInterval>; // tourne plusieurs pages à la suite
const reading = createBookPosition({ pages: pages.length, phone: () => mq.matches });
// [x du livre, y du livre, rotation du livre sur la table, inclinaison de la table, pivot de la table]
const POSES: Record<string, number[]> = {
  closed: [-.47, .02, .17, -.55, .22], back: [.47, .02, -.17, -.55, -.22],
  center: [0, 0, 0, -.1, 0], right: [-.5, 0, 0, -.06, 0], left: [.5, 0, 0, -.06, 0],
};
const pz = [...POSES.closed], vz = Array(pz.length + 1).fill(0), GLIDE = 7; // vitesses (la dernière : distance de la caméra), et raideur du mouvement
function poseName() { if (reading.cur === 0) return 'closed'; if (reading.cur === n) return 'back'; return mq.matches ? reading.side : 'center' }
// Distance de la caméra pour que le livre, fermé ou ouvert, tienne dans la fenêtre
function distance(closed: boolean) {
  const needW = closed ? (mq.matches ? .76 : .68) : mq.matches ? .54 : 1.2, needH = closed ? .8 : mq.matches ? .8 : .83;
  return Math.max(needH / TAN, needW / (TAN * stage.clientWidth / stage.clientHeight)) + TOP_Z;
}
function fit() {
  // Le canvas couvre toute la fenêtre (la table passe sous l'en-tête et les boutons), mais la caméra
  // est cadrée sur la zone du livre : une page qui se soulève n'est donc jamais coupée.
  const w = stage.clientWidth, h = stage.clientHeight, r = stage.getBoundingClientRect(), W = renderer.domElement.clientWidth, H2 = renderer.domElement.clientHeight;
  if (!w || !h) return;
  // Redimensionner recrée toute l'image : seulement si la fenêtre a vraiment changé
  const size = W + 'x' + H2 + '@' + dpr(), resized = size !== lastSize; if (resized) { lastSize = size; setRatio(motionRatio()); renderer.setSize(W, H2, false); resize() }
  camera.aspect = w / h;
  camera.userData.d = distance(reading.cur === 0 || reading.cur === n);
  camera.setViewOffset(w, h, -r.left, -r.top, W, H2);
  wake(); if (resized) draw();
}
let lastSize = '';
camera.userData.d = 5; camera.position.set(0, 0, 5);

/* ---------- animation : on ne calcule d'images que lorsque quelque chose bouge ---------- */
let last = 0, begun = 0, running = false, spent = 0, count = 0, before = 0, slow = 0, locked = false, posed = false;
function wake() { if (!running) { running = true; last = begun = 0; spent = count = 0; setRatio(motionRatio()); requestAnimationFrame(frame) } }
// Redessine sans lancer d'animation (un bouton qui s'enfonce, par exemple)
function touch() { if (!running) draw() }
// Si les images tardent deux fois de suite sur un téléphone très dense, on baisse un peu la définition. Si cela n'accélère rien (téléphone bridé à
// 30 images par seconde pour économiser la batterie), on revient en arrière et on n'y touche plus.
function pace() {
  const mean = spent / count; spent = count = 0; if (locked) return;
  if (before && mean > before * .92) { effort = 0; locked = true } else { before = 0; slow = mean > 21 ? slow + 1 : 0; if (slow > 1 && !effort && fullRatio() > 2) { before = mean; effort = 1 } }
  setRatio(motionRatio());
}
function setRatio(r: number) { if (renderer.getPixelRatio() !== r) renderer.setPixelRatio(r) }
const settled = () => !drag && Pp.every((p, i) => p === Tg[i] && sheet[i].still);

/* ---------- « Lire la fiche » : la page se détache du livre et vient remplir l'écran ----------
   La feuille volante part de la forme exacte de la page (sommet par sommet) et finit à plat devant la caméra.
   Le bord extérieur part en premier : la page se décolle comme si on la tirait. Au retour, on joue le film à l'envers. */
type Fly = { mesh: THREE.Mesh; from: Float32Array; i: number; sd: number; t: number; dir: 1 | -1; done: () => void };
let fly: Fly | null = null;
const veil = $('veil'), FLY = .95;
const blank = (() => { const c = mkCanvas(64, 91), x = c.getContext('2d')!; x.fillStyle = PAPER; x.fillRect(0, 0, 64, 91); return tex(c) })();
const store = { set(k: string, v: string) { try { sessionStorage.setItem(k, v) } catch { /* stockage bloqué : pas d'effet à l'arrivée */ } }, take(k: string) { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v } catch { return null } } };
function takeOff(pi: number, dir: 1 | -1, done: () => void) {
  land(); reading.setBusy(true); const i = Math.floor(pi / 2), sd = pi % 2; draw(); // la page est posée : sa géométrie est à jour
  const src = sd ? model.leaves[i].mB : model.leaves[i].mF, mat = matOf(i, sd), geo = src.geometry.clone();
  geo.applyMatrix4(src.matrixWorld);
  const mesh = new THREE.Mesh(geo, crisp(mat.clone())); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  mat.map = blank; fly = { mesh, from: Float32Array.from(geo.attributes.position.array), i, sd, t: dir > 0 ? 0 : 1, dir, done }; wake();
}
const chrome = (o: number) => document.querySelectorAll<HTMLElement>('.book-head, .foot').forEach((e) => { e.style.opacity = o === 1 ? '' : String(o) });
// Retire la feuille volante et remet la page dans le livre
function land() {
  if (!fly) return; const { mesh, i, sd } = fly; fly = null; reading.setBusy(false); posed = false;
  matOf(i, sd).map = (mesh.material as THREE.MeshStandardMaterial).map; scene.remove(mesh); mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); veil.style.opacity = '0'; chrome(1);
}
const corner = new THREE.Vector3(), eye = new THREE.Vector3();
function flap() {
  if (!fly) return; const { mesh, from, sd, t } = fly, pos = mesh.geometry.attributes.position, uv = mesh.geometry.attributes.uv;
  // Rectangle d'arrivée : face à la caméra, juste assez près pour déborder de l'écran
  camera.updateMatrixWorld(); eye.copy(camera.position);
  const at = (x: number, y: number) => { corner.set(x, y, .5).unproject(camera).sub(eye); return [corner.x / -corner.z, corner.y / -corner.z] };
  const [l, b] = at(-1, -1), [r, u] = at(1, 1), q = Math.max(.3, .94 * Math.min(1 / (r - l), H / (u - b))), cx = eye.x + (l + r) / 2 * q, cy = eye.y + (b + u) / 2 * q, cz = eye.z - q;
  for (let k = 0; k < pos.count; k++) {
    const s = uv.getX(k), v = uv.getY(k), x = sd ? .5 - s : s - .5; // s = 0 à la reliure
    const lag = .3 * (1 - s) + .08 * v, e = Math.min(1, Math.max(0, (t * 1.38 - lag))), m = e * e * e * (e * (e * 6 - 15) + 10);
    const wob = Math.sin(Math.PI * m) * .05 * Math.sin(s * 5 + t * 7);
    pos.setXYZ(k, from[k * 3] + (cx + x - from[k * 3]) * m, from[k * 3 + 1] + (cy + (v - .5) * H - from[k * 3 + 1]) * m, from[k * 3 + 2] + (cz - from[k * 3 + 2]) * m + wob + .002);
  }
  pos.needsUpdate = true; normals(mesh.geometry);
  veil.style.opacity = String(Math.min(1, Math.max(0, (t - .68) / .24)));
  chrome(Math.max(0, 1 - t / .3)); // l'en-tête et les boutons s'effacent devant la page
}
function openFiche(r: Region) {
  if (reading.isBusy() || reading.isHeld()) return; const pi = pageOf('p-' + r.fiche), href = r.href!;
  if (reduce.matches || !visible().includes(pi) || !settled()) { location.assign(href); return }
  const pre = document.createElement('link'); pre.rel = 'prefetch'; pre.href = href; document.head.append(pre);
  takeOff(pi, 1, () => {
    store.set(FICHE_STORAGE_KEY, new URL(href, location.href).pathname); store.set('livre-retour', r.fiche!);
    history.replaceState(null, '', '#' + r.fiche); location.assign(href);
  });
}
// Retour d'une fiche : le livre est déjà ouvert à la bonne page, et la feuille vient s'y reposer
function comeBack(slug: string) {
  const pi = pageOf('p-' + slug); if (pi < 0 || reduce.matches) return false;
  if (!fly) { openAt(...spreadOf(pi)); veil.style.opacity = '1'; takeOff(pi, -1, land) } else { fly.dir = -1; fly.done = land; wake() }
  return true;
}
// Livre ouvert d'emblée à un endroit, sans animation
function openAt(at: number, sd: 'left' | 'right') {
  clearInterval(q); reading.openAt(at, sd); for (let i = 0; i < n; i++) { sheet[i].set(Tg[i] = Pp[i] = i < at ? 1 : 0); V[i] = 0 }
  posed = false; ui(); POSES[poseName()].forEach((v, i) => { pz[i] = v }); vz.fill(0); camera.position.z = camera.userData.d;
}
// Un bouton imprimé sur la page s'enfonce brièvement quand on le touche
function press(pi: number, r: Region) {
  if (!settled()) return;
  print(pi, (c) => { c.fillStyle = 'rgba(181,83,46,.45)'; rr(c, r.x, r.y, r.w, r.h, 6); c.fill() }); touch();
  setTimeout(() => { print(pi); touch() }, 190);
}

function step(real: number) {
  // Sur un appareil lent, la physique avance en plusieurs petits pas pour garder la même vitesse
  const steps = Math.ceil(real / .02), dt = real / steps;
  for (let st = 0; st < steps; st++) physics(dt);
  const tg = POSES[poseName()]; let rest = settled();
  // La vue suit un ressort sans rebond : elle prend de la vitesse, glisse, puis ralentit. Si on change d'avis en route,
  // elle repart de sa vitesse du moment, sans à-coup. La formule est exacte, donc la même à 30, 60 ou 120 images par seconde.
  const decay = Math.exp(-GLIDE * real);
  const glide = (i: number, a: number, b: number) => {
    const d = a - b; if (reduce.matches || (Math.abs(d) < .0003 && Math.abs(vz[i]) < .004)) { vz[i] = 0; return b }
    const m = (vz[i] + GLIDE * d) * real; rest = false; vz[i] = (vz[i] - GLIDE * m) * decay; return b + (d + m) * decay;
  };
  for (let i = 0; i < pz.length; i++) pz[i] = glide(i, pz[i], tg[i]);
  camera.position.z = glide(pz.length, camera.position.z, camera.userData.d);
  if (fly) {
    fly.t = Math.min(1, Math.max(0, fly.t + fly.dir * real / FLY)); rest = false;
    if (fly.t === (fly.dir > 0 ? 1 : 0)) { rest = true; const f = fly.done; fly.done = () => {}; f() }
  }
  return rest;
}
function draw() {
  // Formes et ombres ne sont recalculées que si une page ou le livre a bougé depuis la dernière image
  const still = settled(); if (!still || !posed) model.update(Pp, V, S, sheet);
  // L'ombre suit la page à chaque image : en retard d'une seule, la page se ferait de l'ombre à elle-même et clignoterait
  const place = pz[0] + ',' + pz[1] + ',' + pz[2]; if (!posed || !still || fly || place !== lastPlace) renderer.shadowMap.needsUpdate = true;
  posed = still; lastPlace = place;
  inner.position.set(pz[0], pz[1], 0); inner.rotation.z = pz[2]; pose.rotation.set(pz[3], pz[4], 0); flap();
  renderer.render(scene, camera);
}
let lastPlace = '';
function frame(ts: number) {
  if (last && ts - last < 250) { spent += ts - last; count++ }
  // Les premières images d'un mouvement sont parfois plus longues : on ne rattrape pas ce retard, sinon la vue sauterait
  const real = Math.min(begun++ < 4 ? .017 : .07, (ts - (last || ts)) / 1000) || .016; last = ts;
  const rest = step(real);
  if (count >= 14) pace();
  draw();
  if (rest) { running = false; if (renderer.getPixelRatio() !== fullRatio()) { setRatio(fullRatio()); draw() } } else requestAnimationFrame(frame);
}
function physics(dt: number) {
  for (let i = 0; i < n; i++) {
    const held = drag && drag.i === i ? drag : null;
    if (reduce.matches) { if (held) { Pp[i] = held.p; sheet[i].u.fill(held.p) } else sheet[i].set(Pp[i] = Tg[i]); V[i] = 0; S[i] = 1; continue }
    if (!rigid(i)) { if (held) sheet[i].hold(held.s, held.y, held.p); sheet[i].step(dt); continue }
    if (held) {
      const np = Pp[i] + (held.p - Pp[i]) * Math.min(1, dt * 20); V[i] = (np - Pp[i]) / dt; Pp[i] = np;
      S[i] += (-held.dir - S[i]) * Math.min(1, dt * 9);
    } else {
      // Un plat est plus lourd qu'une page : il tourne plus lentement
      V[i] += ((Tg[i] - Pp[i]) * 42 - V[i] * 12) * dt; Pp[i] += V[i] * dt;
      if (Pp[i] < 0) { Pp[i] = 0; V[i] = 0 } if (Pp[i] > 1) { Pp[i] = 1; V[i] = 0 }
      S[i] += ((V[i] >= 0 ? 1 : -1) - S[i]) * Math.min(1, dt * 5);
      if (Math.abs(Tg[i] - Pp[i]) < .001 && Math.abs(V[i]) < .02) { Pp[i] = Tg[i]; V[i] = 0 }
    }
    sheet[i].u.fill(Pp[i]);
  }
  if (reduce.matches) return;
  for (let i = 0; i < n - 1; i++) Paper.separate(sheet[i], sheet[i + 1]);
  for (let i = 1; i < n - 1; i++) { const s = sheet[i]; Pp[i] = s.still ? s.target : s.mean(); V[i] = s.speed() }
}

/* ---------- navigation ---------- */
// Pages visibles : les deux pages de la double page, ou une seule sur téléphone
function visible(): number[] {
  return reading.visible();
}
const linksBox = $('links');
function ui() {
  const vis = visible(); around();
  $('label').textContent = reading.cur === 0 ? T.open : vis.map((p) => pages[p].short).join(' · ');
  $('ctrl').style.setProperty('--done', String(reading.cur === 0 ? 0 : (vis[vis.length - 1] + 1) / pages.length)); // avancée dans le livre
  ($('prev') as HTMLButtonElement).disabled = reading.cur === 0; ($('next') as HTMLButtonElement).disabled = reading.cur === n;
  // Liens de la page visible, aussi en HTML : utilisables au clavier et par les lecteurs d'écran
  linksBox.replaceChildren(...vis.flatMap((p) => {
    const regs = (regions[p] ?? []).filter((r) => r.href && r.label && !(r.mail && r.label.includes('@')));
    if (!regs.length) return [];
    const g = document.createElement('span');
    if (regs[0].group) { const b = document.createElement('b'); b.textContent = pages[p].short + ' :'; g.append(b) }
    g.append(...regs.map((r) => {
      const a = document.createElement('a'); a.textContent = r.label!.replace(' →', '');
      a.href = r.mail ? '#contact' : r.href!; if (/^https?:/.test(r.href!)) { a.target = '_blank'; a.rel = 'noopener' }
      if (r.fiche) a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); openRegion(r) });
      if (r.mail) a.addEventListener('click', (e) => { e.preventDefault(); openRegion(r) });
      return a;
    }));
    return [g];
  }));
  fit();
}
function turn(i: number, t: number) { posed = false; Tg[i] = t; if (!rigid(i)) sheet[i].turn(t); wake() }
function next() { const result = reading.next(); if (result.status === 'refused') return; if (result.turn) turn(result.turn.sheet, result.turn.to); ui() }
function prev() { const result = reading.prev(); if (result.status === 'refused') return; if (result.turn) turn(result.turn.sheet, result.turn.to); ui() }
function go(t: number, sd: 'left' | 'right' = 'left') {
  if (!reading.startTrajet(t, sd)) return; clearInterval(q);
  const step = () => { const result = reading.trajetStep(); if (result.status === 'refused') { clearInterval(q); return } if (result.status === 'step') turn(result.turn.sheet, result.turn.to); else clearInterval(q); ui() };
  step(); q = setInterval(step, reduce.matches ? 0 : 170);
}
const goPage = (pi: number) => { const [t, sd] = spreadOf(pi); go(t, sd) };
function openRegion(r: Region) {
  if (r.go !== undefined) return goPage(r.go);
  if (r.mail) { location.href = `mailto:${D.contact.user}@${D.contact.domain}`; return }
  if (!r.href) return;
  if (r.fiche) return openFiche(r);
  // Un vrai lien cliqué : marche aussi là où window.open est bloqué
  const a = document.createElement('a'); a.href = r.href;
  if (/^https?:/.test(r.href)) { a.target = '_blank'; a.rel = 'noopener' }
  document.body.append(a); a.click(); a.remove();
}
$('next').onclick = next; $('prev').onclick = prev;
addEventListener('keydown', (e) => { if ((e.target as HTMLElement).closest?.('a,button,input')) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev() });

/* ---------- pointeur : clic, onglets, glisser ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function cast(e: PointerEvent) { const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera) }
type Hit = { i: number; sd: number; tab?: boolean; reg?: Region };
function pick(e: PointerEvent): Hit | null {
  cast(e); const hit = ray.intersectObjects(model.pickables.filter((o) => o.visible), false)[0]; if (!hit) return null;
  const { i, side: sd, tab, board, spine } = hit.object.userData as { i: number; side: number; tab?: boolean; board?: boolean; spine?: boolean };
  if (spine) return reading.cur === 0 ? { i: 0, sd: 0 } : reading.cur === n ? { i: n - 1, sd: 1 } : null;
  if (tab) return { i, sd, tab: true };
  // Livre ouvert, le bord d'un plat qui dépasse compte comme la page posée dessus
  if (board && reading.cur > 0 && reading.cur < n) return i === 0 ? { i: reading.cur - 1, sd: 1 } : { i: reading.cur, sd: 0 };
  const u = hit.uv!.x, lx = (sd ? 1 - u : u) * PW, ly = (1 - hit.uv!.y) * PH;
  return { i, sd, reg: (regions[i * 2 + sd] || []).find((R) => lx >= R.x && lx <= R.x + R.w && ly >= R.y && ly <= R.y + R.h) };
}
function local(e: PointerEvent) {
  cast(e); inner.updateMatrixWorld(); const inv = new THREE.Matrix4().copy(inner.matrixWorld).invert(); const r = ray.ray.clone().applyMatrix4(inv);
  const t = (TOP_Z - r.origin.z) / r.direction.z; return t > 0 ? r.origin.clone().add(r.direction.clone().multiplyScalar(t)) : null;
}
let pd: { x: number; y: number; h: Hit | null; dir: number; i: number; gx: number; gy: number } | null = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.button > 0 || reading.isBusy() || reading.isHeld()) return; const h = pick(e); let dir = 0; const i = h ? h.i : -1;
  if (h && !h.tab) { if (i === reading.cur && reading.cur < n && (!mq.matches || reading.cur === 0 || reading.side === 'right')) dir = 1; else if (i === reading.cur - 1 && (!mq.matches || reading.cur === n || reading.side === 'left')) dir = -1 }
  const L = local(e); pd = { x: e.clientX, y: e.clientY, h, dir, i, gx: L ? Math.max(-.98, Math.min(.98, L.x)) : dir, gy: L ? (L.y + H / 2) / H : .5 }; stage.setPointerCapture(e.pointerId);
});
let hover: PointerEvent | null = null;
stage.addEventListener('pointermove', (e) => {
  if (!pd) {
    // Survol : au plus une recherche par image, et aucune pendant qu'une page tourne
    if (!hover && !running) requestAnimationFrame(() => { const at = hover; hover = null; if (!at || pd || running) return; const h = pick(at); stage.style.cursor = h && (h.tab || h.reg) ? 'pointer' : 'grab' });
    hover = running ? null : e; return;
  }
  const dx = e.clientX - pd.x;
  if (!drag && pd.dir && Math.abs(dx) > 6 && Math.sign(dx) === -pd.dir && reading.grab(pd.i, pd.dir)) { clearInterval(q); drag = { i: pd.i, dir: pd.dir, p: Pp[pd.i], s: Math.abs(pd.gx), y: pd.gy }; wake(); stage.style.cursor = 'grabbing' }
  if (drag) {
    const L = local(e); if (L) {
      // la page suit le doigt depuis l'endroit où on l'a attrapée
      const sg = drag.dir, lx = Math.max(-1, Math.min(1, L.x)) * sg, g0 = Math.acos(pd.gx * sg), qq = Math.max(0, Math.min(1, (Math.acos(lx) - g0) / (Math.PI - g0)));
      drag.p = sg > 0 ? qq : 1 - qq; wake();
    }
  }
});
function release(e: PointerEvent) {
  if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y;
  if (drag) {
    const { i, dir } = drag, p = drag.p; drag = null; stage.style.cursor = 'grab';
    const turned = dir > 0 ? p > .32 || V[i] > 1.1 : p < .68 || V[i] < -1.1;
    const result = reading.release(i, dir, turned); if (result.status === 'refused') return; if (result.turn) turn(result.turn.sheet, result.turn.to); ui();
  } else if (e.type === 'pointerup') {
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && pd.h) {
      const h = pd.h;
      if (h.tab) goPage(MARKS[h.i].page);
      else if (h.reg && reading.cur > 0 && reading.cur < n || h.reg && h.reg.mail) { press(h.i * 2 + h.sd, h.reg!); openRegion(h.reg!) }
      else (h.i < reading.cur ? prev : next)();
    }
  }
  pd = null;
}
stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);
new ResizeObserver(fit).observe(stage); addEventListener('resize', fit); mq.addEventListener('change', ui);

/* ---------- liens profonds : /#travaux, /#contact, /#<projet> ---------- */
const HASH: Record<string, string> = { travaux: D.projects[0] ? 'p-' + D.projects[0].slug : 'about', work: D.projects[0] ? 'p-' + D.projects[0].slug : 'about', 'a-propos': 'about', about: 'about', parcours: 'path', background: 'path', competences: 'skills', skills: 'skills', contact: 'contact', sommaire: 'toc' };
function fromHash() {
  if (reading.isHeld() || reading.isBusy()) return;
  const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
  const pi = pageOf(HASH[h] ?? 'p-' + h); if (pi >= 0) setTimeout(() => goPage(pi), 450);
}
addEventListener('hashchange', fromHash);

/* ---------- démarrage ---------- */
camera.position.z = 0; repaint(); ui(); camera.position.z = camera.userData.d; $('load').remove();
// Au retour d'une fiche, on attend que les pages soient dessinées avant de reposer la feuille
const retour = store.take('livre-retour'), back = retour && retour === location.hash.slice(1) && pageOf('p-' + retour) >= 0 && !reduce.matches ? retour : null;
if (back) { veil.style.opacity = '1'; openAt(...spreadOf(pageOf('p-' + back))) } else fromHash();
addEventListener('pageshow', (e) => { if (e.persisted && fly) { store.take('livre-retour'); comeBack(pages[fly.i * 2 + fly.sd].id.slice(2)) } });
Promise.all([
  ...[[400, SANS], [700, SANS], [500, SLAB], [700, SLAB]].map(([w, f]) => document.fonts.load(F(+w, 40, f as string))),
  loadImg('menuiserie', '/photos/range-buches-apres.jpg'),
  loadImg('chene', '/livre/chene.webp').then(() => { wood = imgs['chene'] ?? null; if (wood) { table.setWood(wood as HTMLImageElement); wake() } }),
]).catch(() => {}).then(() => {
  repaint(); ui(); if (back) comeBack(back);
  // Montre une fois à la carte graphique les feuilles encore cachées, sans rien en dessiner : elle prépare
  // leurs matières maintenant, et la première page tournée ne l'attend pas
  const hidden = model.leaves.flatMap((l) => [l.mF, l.mB]).filter((m) => !m.visible);
  for (const m of hidden) { m.visible = true; m.geometry.setDrawRange(0, 0) }
  renderer.render(scene, camera);
  for (const m of hidden) { m.visible = false; m.geometry.setDrawRange(0, Infinity) }
  ready = true; prepare();
});
(window as unknown as Record<string, unknown>).__book = { next, prev, go, goPage, pages, Pp,
  // Pour les captures : fige le livre dans un état donné, sans attendre l'animation
  snap(at: number, sd: 'left' | 'right' = 'left', part = 0, vel = 0) {
    openAt(at, sd); if (part) { Pp[at] = part; V[at] = vel; S[at] = 1 } running = true; setRatio(fullRatio()); draw();
  },
  // Avance la simulation d'un certain temps puis dessine une image
  film(sec: number, hold?: [number, number, number, number]) { for (let t = 0; t < sec; t += 1 / 60) { if (hold) sheet[hold[0]].hold(hold[1], hold[2], hold[3]); step(1 / 60) } setRatio(fullRatio()); draw(); return [settled(), ...Pp] },
  // Même chose sans dessiner, et accès au modèle : pour mesurer que rien ne traverse les plats
  advance(sec: number) { for (let t = 0; t < sec - 1e-6; t += 1 / 60) step(1 / 60); model.update(Pp, V, S, sheet); posed = false }, model,
  view: () => [...pz, camera.position.z], comeBack, flyAt(slug: string, t: number) { if (!fly) takeOff(pageOf('p-' + slug), 1, () => {}); fly!.t = t; running = true; draw() } };
