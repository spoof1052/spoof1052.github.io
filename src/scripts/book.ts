// Livre 3D de la page d'accueil : les pages sont dessinées dans des canvas,
// posées sur des feuilles souples (three.js) qui se courbent quand on les tourne.
import * as THREE from 'three';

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
  PENCIL = '#23476E', WALNUT = '#4E3F2C', RUST = '#B5532E', PAPER = '#F7F1E6';
const SLAB = '"Zilla Slab", Rockwell, Georgia, serif', SANS = '"Atkinson Hyperlegible", system-ui, sans-serif';

/* ---------- mise en page d'une page : 1024 × 1454, onglets dans une bande au-dessus ---------- */
const PW = 1024, PH = 1454, BAND = 132, PAD = 88;
type Ctx = CanvasRenderingContext2D;
type Region = { x: number; y: number; w: number; h: number; go?: number; href?: string; mail?: boolean; label?: string; group?: string };
const F = (w: number, s: number, fam = SANS) => `${w} ${s}px ${fam}`;

function wrap(c: Ctx, t: string, x: number, y: number, maxW: number, size: number, w: number, lh: number, col: string, fam = SANS) {
  c.font = F(w, size, fam); c.fillStyle = col; c.textAlign = 'left';
  let line = '';
  for (const wd of t.split(' ')) {
    const tst = line ? line + ' ' + wd : wd;
    if (c.measureText(tst).width > maxW && line) { c.fillText(line, x, y); y += size * lh; line = wd } else line = tst;
  }
  if (line) { c.fillText(line, x, y); y += size * lh }
  return y;
}
function txt(c: Ctx, t: string, x: number, y: number, size: number, w: number, col: string, al: CanvasTextAlign = 'left', fam = SANS) {
  c.font = F(w, size, fam); c.fillStyle = col; c.textAlign = al; c.fillText(t, x, y); c.textAlign = 'left';
}
// Taille de police qui fait tenir un texte sur une largeur donnée
function fitSize(c: Ctx, t: string, maxW: number, size: number, w: number, fam = SANS) {
  c.font = F(w, size, fam); const m = c.measureText(t).width; return m > maxW ? Math.floor(size * maxW / m) : size;
}
function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) {
  c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
}
const num = (c: Ctx, side: number, n: number | string) => txt(c, String(n), side ? PAD : PW - PAD, PH - 64, 28, 400, 'rgba(47,52,55,.5)', side ? 'left' : 'right');
function head(c: Ctx, k: number, kicker: string, title: string, y = PAD + 40) {
  if (kicker) txt(c, kicker.toUpperCase(), PAD, y, 26 * k, 700, PENCIL);
  return wrap(c, title, PAD, y + 84 * k, PW - PAD * 2, 74 * k, 700, 1.04, GRA, SLAB) + 16 * k;
}
const para = (c: Ctx, t: string, y: number, k: number, size = 33) => wrap(c, t, PAD, y, PW - PAD * 2, size * k, 400, 1.42, 'rgba(47,52,55,.9)') + 18 * k;
// Étiquettes sur plusieurs lignes
function tags(c: Ctx, list: string[], x0: number, y: number, k: number, maxW = PW - PAD * 2) {
  const s = 23 * k, h = 42 * k; c.font = F(700, s); let x = x0;
  for (const t of list) {
    const w = c.measureText(t).width + 32 * k;
    if (x + w > x0 + maxW && x > x0) { x = x0; y += h + 10 * k }
    c.strokeStyle = GRA; c.lineWidth = 2.5; rr(c, x, y, w, h, 6); c.stroke();
    txt(c, t, x + 16 * k, y + h * .68, s, 700, GRA); x += w + 10 * k;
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
const loadImg = (k: string, src: string) => new Promise<void>((r) => { const im = new Image(); im.onload = () => { imgs[k] = im; r() }; im.onerror = () => r(); im.src = src });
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

pages.push({
  id: 'cover', short: T.cover, cover: true, draw(c) {
    c.fillStyle = PENCIL; c.fillRect(0, 0, PW, PH);
    c.fillStyle = OAK; c.beginPath(); c.arc(PW * .9, PH * .17, PW * .4, 0, 7); c.fill();
    c.strokeStyle = 'rgba(244,235,221,.18)'; c.lineWidth = 3; for (let x = 120; x < PW; x += 64) { c.beginPath(); c.moveTo(x, PH * .55); c.lineTo(x, PH * .55 + 22); c.stroke() }
    c.fillStyle = 'rgba(244,235,221,.18)'; c.fillRect(110, PH * .55, PW - 110, 3);
    txt(c, T.coverKicker, 110, 150, 34, 700, IVORY);
    const [a, b] = D.name.split(' '); const rest = D.name.slice(a.length + 1) || b;
    const s = Math.min(150, fitSize(c, rest, PW - 200, 150, 700, SLAB), fitSize(c, a, PW - 200, 150, 700, SLAB));
    txt(c, a, 110, PH - 520, s, 700, IVORY, 'left', SLAB); txt(c, rest, 110, PH - 520 + s * 1.02, s, 700, IVORY, 'left', SLAB);
    let y = wrap(c, D.hero.title.join(' '), 110, PH - 300, PW - 260, 46, 700, 1.2, OAK, SLAB);
    wrap(c, T.coverRole, 110, y + 18, PW - 260, 32, 400, 1.35, IVORY);
    const g = c.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(.75, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 70, PH);
    return 0;
  },
});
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
      txt(c, t, x, y + h * .7, s, main ? 700 : 400, GRA, 'left', main ? SLAB : SANS);
      txt(c, String(n), PW - PAD, y + h * .7, s, main ? 700 : 400, main ? GRA : WALNUT, 'right');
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
    wrap(c, D.hero.status, PAD + 60, y + 47 * k, PW - PAD * 2 - 80, 26 * k, 700, 1.2, GRA);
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
    txt(c, kick.toUpperCase(), PAD, y, 26 * k, 700, PENCIL); txt(c, p.period, PW - PAD, y, 26 * k, 400, WALNUT, 'right');
    y = wrap(c, p.title, PAD, y + 78 * k, PW - PAD * 2, 66 * k, 700, 1.06, GRA, SLAB) + 10 * k;
    y = para(c, shortSummary(p.summary), y, k, 35);
    y = wrap(c, p.context, PAD, y - 2 * k, PW - PAD * 2, 27 * k, 400, 1.35, WALNUT) + 14 * k;
    const st = p.stack.length > 8 ? [...p.stack.slice(0, 7), `+${p.stack.length - 7}`] : p.stack;
    y = tags(c, st, PAD, y - 12 * k, k * 1.12);
    let x = PAD; const by = Math.max(y + 24 * k, PH - 250);
    const bs = 31 * Math.min(1, k + .1);
    x = button(c, R, T.read + ' →', x, by, true, { href: p.href, group: kick }, bs);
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
      txt(c, s.when, PAD, y + 44 * k, 25 * k, 700, PENCIL);
      let yy = wrap(c, s.title, PAD, y + 90 * k, PW - PAD * 2, 34 * k, 700, 1.15, GRA, SLAB);
      yy = wrap(c, s.text, PAD, yy + 2, PW - PAD * 2, 29 * k, 400, 1.36, '#3A3F42');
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
      y = wrap(c, s.tools, PAD, yy + 2, PW - PAD * 2, 27 * k, 400, 1.34, '#3A3F42') + 6 * k;
    }
    y = wrap(c, D.coursework, PAD, y + 34 * k, PW - PAD * 2, 24 * k, 400, 1.35, WALNUT);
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
    const ye = wrap(c, T.classicNote, PAD, y, PW - PAD * 2, 28 * k, 400, 1.4, WALNUT);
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
  id: 'back', short: T.end, cover: true, draw(c, R) {
    c.fillStyle = PENCIL; c.fillRect(0, 0, PW, PH);
    c.fillStyle = OAK; c.beginPath(); c.arc(PW * .12, PH * .84, PW * .3, 0, 7); c.fill();
    txt(c, T.thanks, PAD, 260, 60, 700, IVORY, 'left', SLAB);
    txt(c, D.name, PAD, 340, 34, 400, IVORY);
    const mail = `${D.contact.user}@${D.contact.domain}`;
    txt(c, mail, PAD, 400, fitSize(c, mail, PW - PAD * 2, 34, 700), 700, OAK);
    R.push({ x: PAD, y: 350, w: PW - PAD * 2, h: 70, mail: true, href: 'mailto:', label: mail });
    const g = c.createLinearGradient(PW, 0, PW - 70, 0); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(PW - 70, 0, 70, PH);
    return 0;
  },
});
pages.forEach((p) => { if (p.id !== 'toc' && !p.cover && p.id !== 'notes') numbered.set(p.id, ++pnum) });

const n = pages.length / 2; // nombre de feuilles
// Une page paire est le recto (à droite) de la feuille i/2 ; une page impaire est le verso (à gauche) de la feuille suivante.
const spreadOf = (pi: number): [number, 'left' | 'right'] => pi % 2 ? [(pi + 1) / 2, 'left'] : [pi / 2, 'right'];

/* ---------- marque-pages ---------- */
const TABW = .21;
type Mark = { label: string; col: string; x: number; page: number };
const MARKS: Record<number, Mark> = {};
const firstSide = D.projects.find((p) => p.kind === 'perso');
([[T.tabWork, OAK, .05, D.projects[0] ? 'p-' + D.projects[0].slug : 'about'], ...(firstSide ? [[T.tabSide, '#9FB7D3', .285, 'p-' + firstSide.slug]] : []),
  [T.tabCv, IVORY, .52, 'path'], [T.tabContact, '#E3A77E', .755, 'contact']] as [string, string, number, string][])
  .forEach(([label, col, x, id]) => { const page = pageOf(id), sheet = Math.floor(page / 2); if (!MARKS[sheet]) MARKS[sheet] = { label, col, x, page } });

/* ---------- textures ---------- */
const CW = matchMedia('(max-width:700px)').matches ? 768 : 1024, CH = Math.round((PH + BAND) * CW / PW);
const regions: Region[][] = [];
// Le canvas peut être en basse (CW) ou haute définition (pages visibles) : l'échelle suit sa largeur.
// Sans `base`, on dessine dans le canvas `cv` (texture). Avec `base`, on dessine directement sur un autre
// contexte (le calque net), `base` envoyant le repère de la page (PW × PH+BAND) vers les pixels de l'écran.
function paint(i: number, side: number, cv: HTMLCanvasElement | null, base?: { c: Ctx; m: DOMMatrix }) {
  const c = base ? base.c : cv!.getContext('2d')!; const page = pages[i * 2 + side];
  const CW = base ? PW : cv!.width, CH = base ? PH + BAND : cv!.height, K = CW / PW;
  const setT = (a: number, b: number, cc: number, d: number, e: number, f: number) =>
    base ? c.setTransform(base.m.multiply(new DOMMatrix([a, b, cc, d, e, f]))) : c.setTransform(a, b, cc, d, e, f);
  for (const k of [1, .95, .9, .85, .8, .75, .7, .65]) {
    setT(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, CW, CH);
    if (side) setT(-K, 0, 0, K, CW, 0); else setT(K, 0, 0, K, 0, 0);
    const mk = MARKS[i];
    if (mk) {
      const lx = (side ? 1 - mk.x - TABW : mk.x) * PW, w = TABW * PW; c.fillStyle = mk.col; rr(c, lx, 10, w, BAND + 20, [22, 22, 0, 0]); c.fill();
      const g = c.createLinearGradient(0, BAND - 30, 0, BAND + 6); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(lx, BAND - 30, w, 36);
      txt(c, mk.label, lx + w / 2, 80, fitSize(c, mk.label, w - 30, 38, 700, SLAB), 700, GRA, 'center', SLAB);
    }
    c.translate(0, BAND);
    c.save(); rr(c, 0, 0, PW, PH, side ? [16, 4, 4, 16] : [4, 16, 16, 4]); c.clip(); c.fillStyle = PAPER; c.fillRect(0, 0, PW, PH);
    const R: Region[] = []; const bottom = page.draw(c, R, k, side); regions[i * 2 + side] = R;
    if (!page.cover) {
      const gx = side ? PW : 0, g = c.createLinearGradient(gx, 0, side ? PW - 110 : 110, 0); g.addColorStop(0, 'rgba(70,45,20,.26)'); g.addColorStop(1, 'rgba(70,45,20,0)'); c.fillStyle = g; c.fillRect(side ? PW - 110 : 0, 0, 110, PH);
      const ox = side ? 0 : PW, g2 = c.createLinearGradient(ox, 0, side ? 40 : PW - 40, 0); g2.addColorStop(0, 'rgba(70,45,20,.08)'); g2.addColorStop(1, 'rgba(70,45,20,0)'); c.fillStyle = g2; c.fillRect(side ? 0 : PW - 40, 0, 40, PH);
    }
    c.restore();
    if (bottom <= (page.limit ?? PH - 110)) break;
  }
}

/* ---------- scène ---------- */
const stage = document.getElementById('stage')!, $ = (id: string) => document.getElementById(id)!;
let renderer: THREE.WebGLRenderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { location.replace(D.classicHref); throw new Error('webgl') }
const small = matchMedia('(max-width:700px)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(22, 1, .1, 60);
scene.add(new THREE.HemisphereLight(0xffffff, 0xb09070, 1.9));
const sun = new THREE.DirectionalLight(0xfff4e0, 1.9); sun.position.set(-1.8, 2.4, 4.2); sun.castShadow = true;
sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: .5, far: 12 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .015;
scene.add(sun); scene.add(sun.target);
const pose = new THREE.Group(), inner = new THREE.Group(); pose.add(inner); scene.add(pose);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .3 })); ground.position.z = -.035; ground.receiveShadow = true; inner.add(ground);

const H = 1.42, HB = BAND / PW, HT = H + HB, COLS = 56, ROWS = 12, EPS = .0006, THICK = .024;
// Les deux piles ont toujours la même épaisseur (THICK) : pas de marche à la reliure.
// Les feuilles ne sont décalées que d'un cheveu (EPS), juste assez pour rester dans l'ordre.
type Sheet = { geo: THREE.PlaneGeometry; base: Float32Array; cvs: HTMLCanvasElement[]; T: THREE.CanvasTexture[]; mF: THREE.Mesh; mB: THREE.Mesh; stiff: boolean; sig: string };
const sheets: Sheet[] = [], maxAniso = renderer.capabilities.getMaxAnisotropy();
const tex = (cv: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(cv); t.anisotropy = maxAniso; t.colorSpace = THREE.SRGBColorSpace; return t };
for (let i = 0; i < n; i++) {
  const geo = new THREE.PlaneGeometry(1, HT, COLS, ROWS); geo.translate(.5, HB / 2, 0);
  const base = Float32Array.from(geo.attributes.position.array as Float32Array);
  const cvs = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c });
  const Tx = cvs.map(tex);
  const stiff = i === 0 || i === n - 1;
  const mat = (t: THREE.Texture, side: THREE.Side) => new THREE.MeshStandardMaterial({ map: t, side, alphaTest: .5, roughness: stiff ? .55 : .92, metalness: 0 });
  const mF = new THREE.Mesh(geo, mat(Tx[0], THREE.FrontSide)), mB = new THREE.Mesh(geo, mat(Tx[1], THREE.BackSide));
  for (const [m, t] of [[mF, Tx[0]], [mB, Tx[1]]] as [THREE.Mesh, THREE.Texture][]) {
    m.castShadow = m.receiveShadow = true;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .5, side: THREE.DoubleSide });
    m.userData = { i, side: m === mB ? 1 : 0 }; inner.add(m);
  }
  sheets.push({ geo, base, cvs, T: Tx, mF, mB, stiff, sig: '' });
}
// tranche du livre : blocs de papier sous les piles
// Les blocs vont jusqu'à la reliure, sans creux, et leur tranche reste claire comme du papier
const edgeMat = new THREE.MeshStandardMaterial({ color: 0xf1e8d8, emissive: 0x9a9080, roughness: .95 });
const blockR = new THREE.Mesh(new THREE.BoxGeometry(1, H, 1), edgeMat), blockL = blockR.clone();
blockR.position.x = .5; blockL.position.x = -.5;
for (const b of [blockR, blockL]) { b.castShadow = b.receiveShadow = true; inner.add(b) }
function repaint() { sheets.forEach((s, i) => { paint(i, 0, s.cvs[0]); paint(i, 1, s.cvs[1]); s.T[0].needsUpdate = s.T[1].needsUpdate = true }); hiKey = ''; sharpen(); paintGen++ }

/* ---------- pages visibles en haute définition ----------
   Toutes les feuilles ont une texture légère (CW). Les pages ouvertes à l'écran sont redessinées
   dans deux textures à la taille réelle de la page en pixels d'écran : le texte reste net
   sans charger en mémoire une grande texture par page. */
const maxTex = Math.min(renderer.capabilities.maxTextureSize, 4096);
type Hi = { cv: HTMLCanvasElement; t: THREE.CanvasTexture | null };
const hiSlots: Hi[] = [0, 1].map(() => ({ cv: document.createElement('canvas'), t: null }));
let hiKey = '', hiOn: [Sheet, number][] = [];
function hiWidth() {
  // Largeur d'une page à l'écran, en pixels réels : à la distance visée par la caméra, une unité de scène
  // (la largeur d'une page) occupe hauteur / (2·d·tan(fov/2)) pixels. La texture est dessinée à cette taille,
  // texel pour pixel : le navigateur trace le texte à sa taille finale, sans le réduire ensuite (ce qui le floute).
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), px = renderer.domElement.height / (2 * camera.userData.d * t);
  return Math.max(256, Math.min(maxTex, Math.ceil(px * 1.05 / 32) * 32));
}
function sharpen() {
  const W = hiWidth(), vis = visible(), key = vis.join(',') + '@' + W;
  if (key === hiKey) return; hiKey = key;
  for (const [s, sd] of hiOn) ((sd ? s.mB : s.mF).material as THREE.MeshStandardMaterial).map = s.T[sd];
  hiOn = [];
  vis.forEach((pi, k) => {
    const i = pi % 2 ? (pi - 1) / 2 : pi / 2, sd = pi % 2, s = sheets[i], slot = hiSlots[k];
    const H2 = Math.round((PH + BAND) * W / PW);
    if (slot.cv.width !== W || slot.cv.height !== H2) { slot.cv.width = W; slot.cv.height = H2; slot.t?.dispose(); slot.t = null }
    paint(i, sd, slot.cv);
    // Texture déjà à la bonne taille : pas de mipmaps, qui mélangent avec une version réduite et floutent le texte
    if (!slot.t) { slot.t = tex(slot.cv); slot.t.generateMipmaps = false; slot.t.minFilter = THREE.LinearFilter } else slot.t.needsUpdate = true;
    const m = (sd ? s.mB : s.mF).material as THREE.MeshStandardMaterial; m.map = slot.t; m.needsUpdate = true;
    hiOn.push([s, sd]);
  });
}

/* ---------- déformation souple ---------- */
const Pp = Array(n).fill(0), V = Array(n).fill(0), Tg = Array(n).fill(0), S = Array(n).fill(1), G = Array(n).fill(0);
let drag: { i: number; dir: number; p: number; g: number } | null = null;
function deform(i: number) {
  const s = sheets[i], p = Pp[i];
  const sig = `${p.toFixed(5)},${V[i].toFixed(3)},${S[i].toFixed(3)},${G[i].toFixed(3)},${Pp.filter((x) => x > .02 && x < .98).length}`;
  if (sig === s.sig) return; s.sig = sig; // feuille immobile : rien à recalculer
  const pos = s.geo.attributes.position.array as Float32Array, b = s.base;
  const flex = s.stiff ? .12 : 1;
  const bend = Math.sin(Math.PI * p) * (.75 + Math.min(1.1, Math.abs(V[i]) * .42)) * S[i] * flex;
  const diag = G[i] * flex * .9;
  const z0 = THICK + (n - i) * EPS + ((i + 1) * EPS - (n - i) * EPS) * p;
  const th0 = Math.PI * p, ds = 1 / COLS;
  for (let r = 0; r <= ROWS; r++) {
    const y = b[(r * (COLS + 1)) * 3 + 1], yn = (y + H / 2) / H;
    const rowF = Math.max(.15, 1 + diag * (yn - .5) * 2);
    let x = 0, z = 0;
    for (let c = 0; c <= COLS; c++) {
      const k = (r * (COLS + 1) + c) * 3;
      if (c > 0) { const sm = (c - .5) / COLS; let th = th0 - bend * rowF * Math.pow(sm, 1.6); th = Math.min(Math.PI, Math.max(0, th)); x += Math.cos(th) * ds; z += Math.sin(th) * ds }
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z + z0;
    }
  }
  s.geo.attributes.position.needsUpdate = true; s.geo.computeVertexNormals(); s.geo.computeBoundingSphere();
}
function blocks() {
  let r = 0, l = 0; for (let i = 0; i < n; i++) { if (Pp[i] < .02) r++; else if (Pp[i] > .98) l++ }
  const dr = THICK, dl = THICK;
  blockR.scale.z = dr; blockR.position.z = dr / 2; blockL.scale.z = dl; blockL.position.z = dl / 2;
  blockR.visible = r > 0; blockL.visible = l > 0;
}

/* ---------- pose du livre ---------- */
const mq = matchMedia('(max-width:700px)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let cur = 0, side: 'left' | 'right' = 'right';
const POSES: Record<string, number[]> = { closed: [-.5, -.42, -.5, -.07], center: [0, 0, 0, 0], right: [-.5, 0, 0, 0], left: [.5, 0, 0, 0], back: [.5, -.42, .5, .07] };
const pz = { ox: -.5, rx: -.42, ry: -.5, rz: -.07 };
function poseName() { if (cur === 0) return 'closed'; if (cur === n) return 'back'; return mq.matches ? side : 'center' }
function fit() {
  const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  const needW = mq.matches ? .54 : (cur === 0 || cur === n) ? .64 : 1.06, needH = mq.matches ? .8 : .84, t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  camera.userData.d = Math.max(needH / t, needW / (t * camera.aspect)) + .08; camera.updateProjectionMatrix();
  if (sheets.length) sharpen();
}
camera.userData.d = 5; camera.position.set(0, 0, 5);

/* ---------- calque net ----------
   Une texture 3D est toujours ré-échantillonnée, donc un peu floue. Quand le livre est ouvert et immobile,
   les pages visibles sont à plat et face à la caméra : on les redessine alors dans un canvas 2D posé
   par-dessus, à la résolution réelle de l'écran. Le texte y est aussi net que du texte HTML.
   Dès qu'une page bouge, le calque disparaît et la 3D reprend la main. */
const ov = document.createElement('canvas'); ov.className = 'crisp'; ov.setAttribute('aria-hidden', 'true');
ov.style.pointerEvents = 'none'; ov.style.visibility = 'hidden'; stage.appendChild(ov);
const ovc = ov.getContext('2d')!, mask = document.createElement('canvas');
let ovKey = '', paintGen = 0;
function crisp() {
  const still = !drag && cur > 0 && cur < n && Pp.every((p, i) => p === Tg[i] && V[i] === 0 && S[i] === Math.sign(S[i]) && G[i] === 0)
    && camera.position.z === camera.userData.d && pz.rx === 0 && pz.ry === 0 && pz.rz === 0;
  if (!still) { if (ovKey) { ov.style.visibility = 'hidden'; ovKey = '' } return }
  const r = stage.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  const OW = Math.round(r.width * dpr), OH = Math.round(r.height * dpr);
  if (!OW || !OH) return;
  // coins de chaque page visible, projetés en pixels du calque
  const v = new THREE.Vector3(), gl = renderer.domElement;
  const proj = (m: THREE.Mesh, idx: number, W: number, Hh: number) => {
    const a = (m.geometry as THREE.PlaneGeometry).attributes.position; v.fromBufferAttribute(a, idx); m.localToWorld(v); v.project(camera);
    return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh];
  };
  const quads = visible().map((pi) => {
    const i = pi % 2 ? (pi - 1) / 2 : pi / 2, sd = pi % 2, m = sd ? sheets[i].mB : sheets[i].mF;
    return { i, sd, m, q: [0, COLS, ROWS * (COLS + 1)].map((idx) => proj(m, idx, OW, OH)) };
  });
  const key = `${OW}x${OH}|${paintGen}|` + quads.map((x) => `${x.i}.${x.sd}:` + x.q.flat().map((n) => n.toFixed(2)).join(',')).join('|');
  if (key === ovKey) return; ovKey = key;
  // teinte de la lumière : couleur du papier rendu par la 3D / couleur du papier dessiné
  const g = renderer.getContext(), px = new Uint8Array(4), tint = [0, 0, 0];
  const pc = [0xF7, 0xF1, 0xE6]; let nS = 0;
  for (const { q } of quads) {
    // bas de page, au milieu : toujours du papier nu
    const [x0, y0] = q[0], [x1, y1] = q[1], [x2, y2] = q[2], u = .5, w = (BAND + PH - 45) / (PH + BAND);
    const sx = (x0 + (x1 - x0) * u + (x2 - x0) * w) / OW * gl.width, sy = (y0 + (y1 - y0) * u + (y2 - y0) * w) / OH * gl.height;
    g.readPixels(Math.round(sx), gl.height - 1 - Math.round(sy), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
    for (let ch = 0; ch < 3; ch++) tint[ch] += Math.min(1, px[ch] / pc[ch]); nS++;
  }
  const tc = `rgb(${tint.map((t) => Math.round(t / nS * 255)).join(',')})`;
  if (ov.width !== OW || ov.height !== OH) { ov.width = OW; ov.height = OH; mask.width = OW; mask.height = OH }
  ovc.setTransform(1, 0, 0, 1, 0, 0); ovc.clearRect(0, 0, OW, OH);
  for (const { i, sd, q } of quads) {
    const [[x0, y0], [x1, y1], [x2, y2]] = q, W = PW, Hc = PH + BAND;
    paint(i, sd, null, { c: ovc, m: new DOMMatrix([(x1 - x0) / W, (y1 - y0) / W, (x2 - x0) / Hc, (y2 - y0) / Hc, x0, y0]) });
  }
  // applique la teinte sans toucher à la transparence (onglets, coins arrondis)
  const mc = mask.getContext('2d')!; mc.clearRect(0, 0, OW, OH); mc.drawImage(ov, 0, 0);
  ovc.setTransform(1, 0, 0, 1, 0, 0); ovc.globalCompositeOperation = 'multiply'; ovc.fillStyle = tc; ovc.fillRect(0, 0, OW, OH);
  ovc.globalCompositeOperation = 'destination-in'; ovc.drawImage(mask, 0, 0); ovc.globalCompositeOperation = 'source-over';
  ov.style.visibility = 'visible';
}

/* ---------- physique ---------- */
let last = 0; const t0 = performance.now();
function frame(ts: number) {
  // Sur un appareil lent, la physique avance en plusieurs petits pas pour garder la même vitesse
  const real = Math.min(.12, (ts - (last || ts)) / 1000) || .016; last = ts;
  const steps = Math.ceil(real / .02), dt = real / steps;
  for (let st = 0; st < steps; st++) physics(dt);
  for (let i = 0; i < n; i++) deform(i);
  blocks();
  const tg = POSES[poseName()], k = reduce.matches ? 1 : Math.min(1, real * 3.2), fl = (cur === 0 || cur === n) && !reduce.matches ? Math.sin((ts - t0) / 900) * .035 : 0;
  pz.ox += (tg[0] - pz.ox) * k; pz.rx += (tg[1] - pz.rx) * k; pz.ry += (tg[2] + fl - pz.ry) * k; pz.rz += (tg[3] - pz.rz) * k;
  // presque arrivé : on se cale exactement sur la pose, pour que le calque net puisse s'afficher
  if (!fl && Math.abs(tg[0] - pz.ox) + Math.abs(tg[1] - pz.rx) + Math.abs(tg[2] - pz.ry) + Math.abs(tg[3] - pz.rz) < .002) { pz.ox = tg[0]; pz.rx = tg[1]; pz.ry = tg[2]; pz.rz = tg[3] }
  inner.position.x = pz.ox; pose.rotation.set(pz.rx, pz.ry, pz.rz);
  const d = camera.userData.d; camera.position.z += (d - camera.position.z) * k; if (Math.abs(d - camera.position.z) < .002) camera.position.z = d;
  // caméra droite (axe parallèle à la table) : une page à plat s'affiche en rectangle exact
  camera.position.y = 0; camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
  crisp();
  requestAnimationFrame(frame);
}
function physics(dt: number) {
  for (let i = 0; i < n; i++) {
    if (drag && drag.i === i) {
      const np = Pp[i] + (drag.p - Pp[i]) * Math.min(1, dt * 20); V[i] = (np - Pp[i]) / dt; Pp[i] = np;
      S[i] += (-drag.dir - S[i]) * Math.min(1, dt * 9); G[i] += (drag.g - G[i]) * Math.min(1, dt * 9);
    } else if (reduce.matches) { Pp[i] = Tg[i]; V[i] = 0; S[i] = 1; G[i] = 0 }
    else {
      const a = (Tg[i] - Pp[i]) * 80 - V[i] * 15; V[i] += a * dt; Pp[i] += V[i] * dt;
      if (Pp[i] < 0) { Pp[i] = 0; V[i] = 0 } if (Pp[i] > 1) { Pp[i] = 1; V[i] = 0 }
      S[i] += ((V[i] >= 0 ? 1 : -1) - S[i]) * Math.min(1, dt * 5); G[i] += (0 - G[i]) * Math.min(1, dt * 2.5);
      if (Math.abs(Tg[i] - Pp[i]) < .001 && Math.abs(V[i]) < .01) { Pp[i] = Tg[i]; V[i] = 0 }
      if (Math.abs(S[i]) > .999) S[i] = Math.sign(S[i]); if (Math.abs(G[i]) < .001) G[i] = 0;
    }
  }
}

/* ---------- navigation ---------- */
// Pages visibles : les deux pages de la double page, ou une seule sur téléphone
function visible(): number[] {
  if (cur === 0) return [0]; if (cur === n) return [2 * n - 1];
  const L = 2 * cur - 1, R = 2 * cur; return mq.matches ? [side === 'left' ? L : R] : [L, R];
}
const linksBox = $('links');
function ui() {
  const vis = visible();
  $('label').textContent = cur === 0 ? T.open : vis.map((p) => pages[p].short).join(' · ');
  ($('prev') as HTMLButtonElement).disabled = cur === 0; ($('next') as HTMLButtonElement).disabled = cur === n;
  // Liens de la page visible, aussi en HTML : utilisables au clavier et par les lecteurs d'écran
  linksBox.replaceChildren(...vis.flatMap((p) => {
    const regs = (regions[p] ?? []).filter((r) => r.href && r.label && !(r.mail && r.label.includes('@')));
    if (!regs.length) return [];
    const g = document.createElement('span');
    if (regs[0].group) { const b = document.createElement('b'); b.textContent = pages[p].short + ' :'; g.append(b) }
    g.append(...regs.map((r) => {
      const a = document.createElement('a'); a.textContent = r.label!.replace(' →', '');
      a.href = r.mail ? '#contact' : r.href!; if (/^https?:/.test(r.href!)) { a.target = '_blank'; a.rel = 'noopener' }
      if (r.mail) a.addEventListener('click', (e) => { e.preventDefault(); openRegion(r) });
      return a;
    }));
    return [g];
  }));
  fit();
}
function turn(i: number, t: number) { Tg[i] = t }
function next() { if (cur === n) return; if (mq.matches && cur > 0 && side === 'left') { side = 'right'; return ui() } turn(cur, 1); cur++; side = 'left'; ui() }
function prev() { if (cur === 0) return; if (mq.matches && cur < n && side === 'right') { side = 'left'; return ui() } cur--; turn(cur, 0); side = 'right'; ui() }
let q: ReturnType<typeof setInterval>;
function go(t: number, sd: 'left' | 'right' = 'left') {
  clearInterval(q);
  const step = () => { if (cur === t) { clearInterval(q); side = sd; ui(); return } if (cur < t) { turn(cur, 1); cur++; side = 'left' } else { cur--; turn(cur, 0); side = 'right' } ui() };
  step(); q = setInterval(step, reduce.matches ? 0 : 170);
}
const goPage = (pi: number) => { const [t, sd] = spreadOf(pi); go(t, sd) };
function openRegion(r: Region) {
  if (r.go !== undefined) return goPage(r.go);
  if (r.mail) { location.href = `mailto:${D.contact.user}@${D.contact.domain}`; return }
  if (!r.href) return;
  // Un vrai lien cliqué : marche aussi là où window.open est bloqué
  const a = document.createElement('a'); a.href = r.href;
  if (/^https?:/.test(r.href)) { a.target = '_blank'; a.rel = 'noopener' }
  document.body.append(a); a.click(); a.remove();
}
$('next').onclick = next; $('prev').onclick = prev;
addEventListener('keydown', (e) => { if ((e.target as HTMLElement).closest?.('a,button,input')) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev() });

/* ---------- pointeur : clic, onglets, glisser ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function cast(e: PointerEvent) { const r = stage.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera) }
type Hit = { i: number; sd: number; tab?: boolean; reg?: Region };
function pick(e: PointerEvent): Hit | null {
  cast(e); const hits = ray.intersectObjects(sheets.flatMap((s) => [s.mF, s.mB]), false);
  for (const h of hits) {
    const { i, side: sd } = h.object.userData as { i: number; side: number }, u = h.uv!.x, v = h.uv!.y;
    const lx = (sd ? 1 - u : u) * PW, ly = (1 - v) * (PH + BAND);
    if (ly < BAND) { const mk = MARKS[i]; if (mk) { const tx = (sd ? 1 - mk.x - TABW : mk.x) * PW; if (lx >= tx && lx <= tx + TABW * PW) return { i, sd, tab: true } } continue }
    const reg = (regions[i * 2 + sd] || []).find((R) => lx >= R.x && lx <= R.x + R.w && ly - BAND >= R.y && ly - BAND <= R.y + R.h);
    return { i, sd, reg };
  }
  return null;
}
function local(e: PointerEvent) {
  cast(e); inner.updateMatrixWorld(); const inv = new THREE.Matrix4().copy(inner.matrixWorld).invert(); const r = ray.ray.clone().applyMatrix4(inv);
  const t = -r.origin.z / r.direction.z; return t > 0 ? r.origin.clone().add(r.direction.clone().multiplyScalar(t)) : null;
}
let pd: { x: number; y: number; h: Hit | null; dir: number; i: number; gx: number; gy: number } | null = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.button > 0) return; const h = pick(e); let dir = 0; const i = h ? h.i : -1;
  if (h && !h.tab) { if (i === cur && cur < n && (!mq.matches || cur === 0 || side === 'right')) dir = 1; else if (i === cur - 1 && (!mq.matches || cur === n || side === 'left')) dir = -1 }
  const L = local(e); pd = { x: e.clientX, y: e.clientY, h, dir, i, gx: L ? Math.max(-.98, Math.min(.98, L.x)) : dir, gy: L ? (L.y + H / 2) / H : .5 }; stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', (e) => {
  if (!pd) { const h = pick(e); stage.style.cursor = h && (h.tab || h.reg) ? 'pointer' : 'grab'; return }
  const dx = e.clientX - pd.x;
  if (!drag && pd.dir && Math.abs(dx) > 6 && Math.sign(dx) === -pd.dir) { drag = { i: pd.i, dir: pd.dir, p: Pp[pd.i], g: 0 }; stage.style.cursor = 'grabbing' }
  if (drag) {
    const L = local(e); if (L) {
      // la page suit le doigt depuis l'endroit où on l'a attrapée
      const sg = drag.dir, lx = Math.max(-1, Math.min(1, L.x)) * sg, g0 = Math.acos(pd.gx * sg), qq = Math.max(0, Math.min(1, (Math.acos(lx) - g0) / (Math.PI - g0)));
      drag.p = sg > 0 ? qq : 1 - qq; drag.g = Math.max(-1, Math.min(1, (pd.gy - .5) * 2.2));
    }
  }
});
function release(e: PointerEvent) {
  if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y;
  if (drag) {
    const { i, dir } = drag, p = drag.p; drag = null; stage.style.cursor = 'grab';
    if (dir > 0) { if (p > .32 || V[i] > 1.1) { turn(i, 1); cur = i + 1; side = 'left' } else turn(i, 0) }
    else { if (p < .68 || V[i] < -1.1) { turn(i, 0); cur = i; side = 'right' } else turn(i, 1) } ui();
  } else if (e.type === 'pointerup') {
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && pd.h) {
      const h = pd.h;
      if (h.tab) goPage(MARKS[h.i].page);
      else if (h.reg && cur > 0 && cur < n || h.reg && h.reg.mail) openRegion(h.reg!);
      else (h.i < cur ? prev : next)();
    }
  }
  pd = null;
}
stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);
new ResizeObserver(fit).observe(stage); mq.addEventListener('change', ui);

/* ---------- liens profonds : /#travaux, /#contact, /#<projet> ---------- */
const HASH: Record<string, string> = { travaux: D.projects[0] ? 'p-' + D.projects[0].slug : 'about', work: D.projects[0] ? 'p-' + D.projects[0].slug : 'about', 'a-propos': 'about', about: 'about', parcours: 'path', background: 'path', competences: 'skills', skills: 'skills', contact: 'contact', sommaire: 'toc' };
function fromHash() {
  const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
  const pi = pageOf(HASH[h] ?? 'p-' + h); if (pi >= 0) setTimeout(() => goPage(pi), 450);
}
addEventListener('hashchange', fromHash);

/* ---------- démarrage ---------- */
repaint(); ui(); $('load').remove();
for (let i = 0; i < n; i++) deform(i);
requestAnimationFrame(frame);
fromHash();
Promise.all([
  ...[[400, SANS], [700, SANS], [500, SLAB], [700, SLAB]].map(([w, f]) => document.fonts.load(F(+w, 40, f as string))),
  loadImg('menuiserie', '/photos/range-buches-apres.jpg'),
]).then(() => { repaint(); ui() }, () => { repaint(); ui() });
(window as unknown as Record<string, unknown>).__book = { next, prev, go, goPage, pages, Pp };
