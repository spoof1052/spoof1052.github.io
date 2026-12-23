// Les illustrations des projets, rangées par nom de fichier, et le motif par défaut.
import { type Ctx, OAK, OAKD, GRA, SLATE, IVORY, PENCIL, WALNUT, RUST, SLAB, txt, rr } from './book-draw.ts';
// Petit générateur pseudo-aléatoire stable, pour que les dessins soient identiques à chaque visite
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

export const ART: Record<string, (c: Ctx, w: number, h: number, photo?: HTMLImageElement) => void> = {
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
  menuiserie(c, w, h, photo) {
    const im = photo;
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
export function genericArt(c: Ctx, w: number, h: number, i: number) {
  c.fillStyle = [SLATE, PENCIL, OAKD, GRA][i % 4]; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(244,235,221,.25)'; c.lineWidth = 3; for (let r = 60; r < 600; r += 60) { c.beginPath(); c.arc(w * .7, h * .6, r, 0, 7); c.stroke() }
}
