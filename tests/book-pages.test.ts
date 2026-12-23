import test from 'node:test';
import assert from 'node:assert/strict';
import { createPages, type Data } from '../src/scripts/book-pages.ts';

const project = (slug: string, kind: 'data' | 'perso') => ({ slug, kind, title: slug, summary: 'Résumé.', period: '2026', context: 'Seul', stack: ['SQL'], href: `/projets/${slug}/` });
const data = (work: number, side: number): Data => ({
  lang: 'fr', name: 'Prénom Nom', t: new Proxy({}, { get: (_, k) => String(k) }) as Record<string, string>,
  hero: { title: ['Titre'], lead: '', status: 'Disponible' }, about: ['Texte.'],
  projects: [...Array.from({ length: work }, (_, i) => project(`d${i}`, 'data')), ...Array.from({ length: side }, (_, i) => project(`p${i}`, 'perso'))],
  path: [], skills: [], coursework: '', classicHref: '/classique/',
  contact: { lead: '', user: 'moi', domain: 'exemple.fr', linkedin: 'https://l', github: 'https://g', cv: '/cv.pdf' },
});
// Faux canvas : mesure les textes à peu près, compte les pages dessinées, ignore le reste
function make(work = 7, side = 3, images: Record<string, HTMLImageElement> = {}) {
  const placed: unknown[] = []; let drawn = 0, font = '';
  const c = new Proxy({} as Record<string | symbol, unknown>, {
    get: (_, k) => k === 'measureText' ? (t: string) => ({ width: t.length * parseFloat(font.split(' ')[1]) * .5 })
      : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'setTransform' ? () => { drawn++ } : k === 'drawImage' ? (im: unknown) => { placed.push(im) } : () => {},
    set: (_, k, v) => { if (k === 'font') font = v; return true },
  });
  const canvas = { width: 1024, height: 1454, getContext: () => c } as unknown as HTMLCanvasElement;
  return { ...createPages(data(work, side), images, () => canvas), canvas, placed, drawn: () => drawn };
}

test('ordre des pages et numéros imprimés', () => {
  const b = make(2, 1);
  assert.deepEqual(b.pages.map((p) => p.id), ['cover', 'toc', 'about', 'p-d0', 'p-d1', 'p-p0', 'path', 'skills', 'contact', 'back']);
  assert.deepEqual([...b.numbered], [['about', 1], ['p-d0', 2], ['p-d1', 3], ['p-p0', 4], ['path', 5], ['skills', 6], ['contact', 7]]);
});

test('page de notes seulement si le dos tomberait sur un recto', () => {
  for (const [work, notes] of [[1, false], [2, true], [3, false], [4, true]] as const) {
    const b = make(work, 0);
    assert.equal(b.pageOf('notes') >= 0, notes); assert.equal(b.pages.length % 2, 0); assert.equal(b.pages.at(-1)!.id, 'back');
  }
});

test('les marque-pages mènent à leur partie', () => {
  const to = (b: ReturnType<typeof make>) => Object.values(b.marks).map((m) => b.pages[m.page].id);
  assert.deepEqual(to(make()), ['p-d0', 'p-p0', 'path', 'contact']);
  assert.deepEqual(to(make(7, 0)), ['p-d0', 'path', 'contact']);
});

test('liens directs en français, en anglais et par projet', () => {
  const b = make(), id = (name: string) => b.pages[b.pageOfLink(name)]?.id;
  for (const [fr, en, page] of [['travaux', 'work', 'p-d0'], ['a-propos', 'about', 'about'], ['parcours', 'background', 'path'], ['competences', 'skills', 'skills'], ['contact', 'contact', 'contact']])
    assert.deepEqual([id(fr), id(en)], [page, page]);
  assert.equal(id('sommaire'), 'toc'); assert.equal(id('p1'), 'p-p1'); assert.equal(b.pageOfLink('inconnu'), -1);
});

test('double page et côté de chaque page', () => {
  const b = make();
  assert.deepEqual([0, 1, 2, 3].map(b.spreadOf), [[0, 'right'], [1, 'left'], [1, 'right'], [2, 'left']]);
});

test('zones justes sans dessin préalable, et sans redessiner', () => {
  const b = make(), pi = b.pageOf('p-d0');
  assert.deepEqual(b.zones(pi).map((r) => [r.href, r.fiche]), [['/projets/d0/', 'd0']]);
  const once = b.drawn(); b.zones(pi); assert.equal(b.drawn(), once);
  b.reset(); assert.equal(b.zones(pi).length, 1); assert.ok(b.drawn() > once);
  assert.deepEqual(b.zones(b.pageOf('toc')).map((r) => r.go).slice(0, 2), [b.pageOf('about'), b.pageOf('p-d0')]);
  assert.ok(b.zones(b.pageOf('contact')).some((r) => r.mail));
});

test('une affiche chargée est posée sur sa page, sinon le motif par défaut', () => {
  const affiche = {} as HTMLImageElement, b = make(7, 3, { d0: affiche });
  b.zones(b.pageOf('p-d1')); assert.equal(b.placed.length, 0);
  b.zones(b.pageOf('p-d0')); assert.deepEqual(b.placed, [affiche]);
});
