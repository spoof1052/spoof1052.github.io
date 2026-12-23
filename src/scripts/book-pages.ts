// Le contenu imprimé du livre : ordre et numéros des pages, marque-pages, liens directs, dessin de chaque page et ses zones.
import type { Mark } from './book-model';
import {
  OAK, OAKD, GRA, SLATE, IVORY, PENCIL, NAVY, INK, SEPIA, PAPER, SLAB, SANS, PW, PH, PAD, F,
  wrap, txt, fitSize, rr, num, head, para, tags, button, type Ctx, type Region,
} from './book-draw.ts';

/* ---------- données envoyées par Book.astro ---------- */
type Project = {
  slug: string; title: string; summary: string; period: string; context: string; stack: string[];
  repo?: string; demo?: string; kind: 'data' | 'perso'; href: string;
};
type Step = { when: string; title: string; text: string };
type Skill = { label: string; tools: string };
export type Data = {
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
type Page = { id: string; short: string; draw: (c: Ctx, R: Region[], k: number, side: number) => number; limit?: number; cover?: boolean };

// Motif d'un projet sans affiche, ou dont l'affiche n'est pas chargée
function genericArt(c: Ctx, w: number, h: number, i: number) {
  c.fillStyle = [SLATE, PENCIL, OAKD, GRA][i % 4]; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(244,235,221,.25)'; c.lineWidth = 3; for (let r = 60; r < 600; r += 60) { c.beginPath(); c.arc(w * .7, h * .6, r, 0, 7); c.stroke() }
}

/** images : affiches des projets et texture de chêne par nom, ajoutées quand elles sont chargées ; sketch : un canvas où mettre une page en forme */
export function createPages(D: Data, images: Record<string, HTMLImageElement>, sketch: () => HTMLCanvasElement) {
  const T = D.t;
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
  function disc(c: Ctx, x: number, y: number, r: number, mask: boolean) {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = mask ? M_WOOD : OAK; c.fill();
    if (!mask) {
      c.clip(); if (images.chene) c.drawImage(images.chene, 700, 890, 290, 264, x - r, y - r, r * 2.2, r * 2);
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
      let y = head(c, k, T.about, T.aboutTitle);
      for (const p of D.about) y = para(c, p, y, k, 31);
      y += 6 * k; c.fillStyle = OAK; rr(c, PAD, y, PW - PAD * 2, 74 * k, 8); c.fill();
      c.fillStyle = '#5BA36B'; c.beginPath(); c.arc(PAD + 34, y + 37 * k, 9, 0, 7); c.fill();
      txt(c, D.hero.status, PAD + 60, y + 47 * k, fitSize(c, D.hero.status, PW - PAD * 2 - 80, 26 * k, 700), 700, INK);
      num(c, side, numbered.get('about')!); return y + 74 * k;
    },
  });
  D.projects.forEach((p) => pages.push({
    id: 'p-' + p.slug, short: `${T.projectShort} ${idx(p) + 1}`,
    draw(c, R, k, side) {
      const AH = 540;
      c.save(); c.beginPath(); c.rect(0, 0, PW, AH); c.clip(); if (images[p.slug]) c.drawImage(images[p.slug], 0, 0, PW, AH); else genericArt(c, PW, AH, idx(p)); c.restore();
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

  // Une page paire est le recto (à droite) de la feuille i/2 ; une page impaire est le verso (à gauche) de la feuille suivante.
  const spreadOf = (pi: number): [number, 'left' | 'right'] => pi % 2 ? [(pi + 1) / 2, 'left'] : [pi / 2, 'right'];

  /* ---------- marque-pages ---------- */
  const MARKS: Record<number, Mark> = {};
  const firstSide = D.projects.find((p) => p.kind === 'perso');
  ([[T.tabWork, OAK, .05, D.projects[0] ? 'p-' + D.projects[0].slug : 'about'], ...(firstSide ? [[T.tabSide, '#9FB7D3', .285, 'p-' + firstSide.slug]] : []),
    [T.tabCv, IVORY, .52, 'path'], [T.tabContact, '#E3A77E', .755, 'contact']] as [string, string, number, string][])
    .forEach(([label, col, x, id]) => { const page = pageOf(id), sheet = Math.floor(page / 2); if (!MARKS[sheet]) MARKS[sheet] = { label, col, x, page } });

  /* ---------- dessin d'une page ---------- */
  const regions: Region[][] = [], fitK: number[] = []; // zones, et réduction retenue pour que chaque page tienne
  // Le canvas peut être en basse (CW) ou haute définition (pages visibles) : l'échelle suit sa largeur.
  // Le verso est dessiné en miroir, parce que la feuille est vue de dos.
  function paint(pi: number, cv: HTMLCanvasElement) {
    const c = cv.getContext('2d')!; const page = pages[pi], side = pi % 2;
    const CW = cv.width, K = CW / PW;
    for (const k of [1, .95, .9, .85, .8, .75, .7, .65]) {
      if (k > (fitK[pi] ?? 1)) continue;
      fitK[pi] = k;
      if (side) c.setTransform(-K, 0, 0, K, CW, 0); else c.setTransform(K, 0, 0, K, 0, 0);
      c.fillStyle = PAPER; c.fillRect(0, 0, PW, PH);
      const R: Region[] = []; const bottom = page.draw(c, R, k, side); regions[pi] = R;
      if (!page.cover) {
        // Le modèle ombre déjà la reliure ; on ajoute juste l'assombrissement du fond du pli
        const gx = side ? PW : 0, g = c.createLinearGradient(gx, 0, side ? PW - 90 : 90, 0); g.addColorStop(0, 'rgba(70,45,20,.42)'); g.addColorStop(.3, 'rgba(70,45,20,.14)'); g.addColorStop(1, 'rgba(70,45,20,0)'); c.fillStyle = g; c.fillRect(side ? PW - 90 : 0, 0, 90, PH);
      }
      if (bottom <= (page.limit ?? PH - 110)) break;
    }
  }
  // Zones d'une page : si elle n'a pas encore été dessinée, elle l'est d'abord sur le brouillon
  const zones = (pi: number) => { if (!regions[pi]) paint(pi, sketch()); return regions[pi] };
  // Polices ou images arrivées : les pages sont à remettre en page
  const reset = () => { regions.length = fitK.length = 0 };
  // Masque d'un plat, pour les reflets de la dorure
  function coverMask(isBack: boolean, cv: HTMLCanvasElement) {
    const c = cv.getContext('2d')!; c.setTransform(isBack ? -1 : 1, 0, 0, 1, isBack ? PW : 0, 0); (isBack ? backArt : coverArt)(c, true);
  }
  function drawMark(c: Ctx, m: Mark, w: number, h: number) {
    c.fillStyle = m.col; rr(c, 2, 2, w - 4, h + 20, [30, 30, 0, 0]); c.fill();
    txt(c, m.label, w / 2, h * .52, fitSize(c, m.label, w - 50, 74, 700, SLAB), 700, GRA, 'center', SLAB);
  }

  /* ---------- liens directs : /#travaux, /#contact, /#<projet> ---------- */
  const HASH: Record<string, string> = { travaux: D.projects[0] ? 'p-' + D.projects[0].slug : 'about', work: D.projects[0] ? 'p-' + D.projects[0].slug : 'about', 'a-propos': 'about', about: 'about', parcours: 'path', background: 'path', competences: 'skills', skills: 'skills', contact: 'contact', sommaire: 'toc' };
  const pageOfLink = (name: string) => pageOf(HASH[name] ?? 'p-' + name);

  return { pages, pageOf, pageOfLink, spreadOf, numbered, marks: MARKS, paint, zones, reset, coverMask, drawMark, drawSpine: spineArt };
}
