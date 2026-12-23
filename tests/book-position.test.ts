import test from 'node:test';
import assert from 'node:assert/strict';
import { createBookPosition } from '../src/scripts/book-position.ts';

const make = (phone = false) => createBookPosition({ pages: 10, phone: () => phone });
const at = (b: ReturnType<typeof make>) => ({ cur: b.cur, side: b.side });
const finish = (b: ReturnType<typeof make>) => {
  let result;
  do { result = b.trajetStep() } while (result.status === 'step');
  assert.equal(result.status, 'finished');
};

test('début, fin et pages visibles', () => {
  const b = make();
  assert.deepEqual(at(b), { cur: 0, side: 'right' }); assert.deepEqual(b.visible(), [0]);
  assert.equal(b.startTrajet(5), true); finish(b);
  assert.deepEqual(at(b), { cur: 5, side: 'left' }); assert.deepEqual(b.visible(), [9]);
  b.openAt(2, 'left'); assert.deepEqual(b.visible(), [3, 4]);
});

test('téléphone : changement de côté, puis prev', () => {
  const b = make(true); b.next(); assert.deepEqual(at(b), { cur: 1, side: 'left' }); assert.deepEqual(b.visible(), [1]);
  b.next(); assert.deepEqual(at(b), { cur: 1, side: 'right' }); assert.deepEqual(b.visible(), [2]);
  const moved = b.prev(); assert.deepEqual(moved, { status: 'moved' });
  assert.deepEqual(at(b), { cur: 1, side: 'left' }); assert.deepEqual(b.visible(), [1]);
  const turned = b.prev(); assert.deepEqual(turned, { status: 'moved', turn: { sheet: 0, to: 0 } });
  assert.deepEqual(at(b), { cur: 0, side: 'right' });
});

test('trajet complet dans les deux sens', () => {
  const b = make(); assert.equal(b.startTrajet(4), true); finish(b); assert.deepEqual(at(b), { cur: 4, side: 'left' });
  assert.equal(b.startTrajet(1), true); finish(b); assert.deepEqual(at(b), { cur: 1, side: 'left' });
});

test('next, prev et prise interrompent le trajet à la position exacte', () => {
  const next = make(); next.startTrajet(5); next.trajetStep();
  assert.deepEqual(next.next(), { status: 'moved', turn: { sheet: 1, to: 1 } });
  assert.deepEqual(at(next), { cur: 2, side: 'left' }); finish(next);

  const prev = make(); prev.startTrajet(5); prev.trajetStep();
  assert.deepEqual(prev.prev(), { status: 'moved', turn: { sheet: 0, to: 0 } });
  assert.deepEqual(at(prev), { cur: 0, side: 'right' }); finish(prev);

  const grab = make(); grab.startTrajet(5); grab.trajetStep();
  assert.equal(grab.grab(1, 1), true); assert.deepEqual(at(grab), { cur: 1, side: 'left' });
  assert.deepEqual(grab.release(1, 1, true), { status: 'moved', turn: { sheet: 1, to: 1 } });
  assert.deepEqual(at(grab), { cur: 2, side: 'left' }); finish(grab);
});

test('prise périmée ne prend pas la feuille et ne coupe pas le trajet', () => {
  const b = make(); b.startTrajet(4); b.trajetStep();
  assert.equal(b.grab(0, 1), false); assert.deepEqual(at(b), { cur: 1, side: 'left' });
  assert.deepEqual(b.trajetStep(), { status: 'step', turn: { sheet: 1, to: 1 } });
  b.openAt(2, 'right'); b.startTrajet(4); b.trajetStep();
  assert.equal(b.grab(1, -1), false); assert.deepEqual(at(b), { cur: 3, side: 'left' });
  assert.deepEqual(b.trajetStep(), { status: 'step', turn: { sheet: 3, to: 1 } });
});

test('page tenue : gestes refusés sans modifier la position', () => {
  const b = make(); b.openAt(2, 'right'); assert.equal(b.grab(2, 1), true);
  assert.deepEqual(at(b), { cur: 2, side: 'right' });
  assert.deepEqual(b.next(), { status: 'refused' }); assert.deepEqual(b.prev(), { status: 'refused' });
  assert.equal(b.startTrajet(4), false); assert.deepEqual(b.trajetStep(), { status: 'refused' });
  assert.deepEqual(at(b), { cur: 2, side: 'right' });
});

test('remise au milieu du livre garde cur et side exacts dans les deux directions', () => {
  const b = make(); b.openAt(2, 'right'); assert.equal(b.grab(2, 1), true);
  assert.deepEqual(b.release(2, 1, false), { status: 'moved', turn: { sheet: 2, to: 0 } }); assert.deepEqual(at(b), { cur: 2, side: 'right' });
  b.openAt(2, 'left'); assert.equal(b.grab(1, -1), true);
  assert.deepEqual(b.release(1, -1, false), { status: 'moved', turn: { sheet: 1, to: 1 } }); assert.deepEqual(at(b), { cur: 2, side: 'left' });
});

test('téléphone : cur et côté après prise, remise et retournement dans les deux sens', () => {
  const b = make(true); b.openAt(2, 'right'); assert.equal(b.grab(2, 1), true);
  assert.deepEqual(at(b), { cur: 2, side: 'right' }); b.release(2, 1, false);
  assert.deepEqual(at(b), { cur: 2, side: 'right' });
  assert.equal(b.grab(2, 1), true); b.release(2, 1, true);
  assert.deepEqual(at(b), { cur: 3, side: 'left' });

  b.openAt(2, 'left'); assert.equal(b.grab(1, -1), true);
  assert.deepEqual(at(b), { cur: 2, side: 'left' }); b.release(1, -1, false);
  assert.deepEqual(at(b), { cur: 2, side: 'left' });
  assert.equal(b.grab(1, -1), true); b.release(1, -1, true);
  assert.deepEqual(at(b), { cur: 1, side: 'right' });
});

test('un geste refusé ne change rien et next en fin de livre ne coupe pas le trajet', () => {
  const b = make(); b.openAt(5, 'left'); b.startTrajet(0);
  assert.deepEqual(b.next(), { status: 'refused' }); assert.deepEqual(at(b), { cur: 5, side: 'left' });
  assert.deepEqual(b.trajetStep(), { status: 'step', turn: { sheet: 4, to: 0 } });
});

test('livre occupé', () => {
  const b = make(); b.setBusy(true); assert.deepEqual(b.next(), { status: 'refused' });
  assert.deepEqual(b.prev(), { status: 'refused' }); assert.equal(b.startTrajet(2), false);
  assert.equal(b.grab(0, 1), false); assert.deepEqual(at(b), { cur: 0, side: 'right' });
  b.setBusy(false); assert.equal(b.next().status, 'moved');
});
