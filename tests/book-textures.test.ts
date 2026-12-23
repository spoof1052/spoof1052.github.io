import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTextures } from '../src/scripts/book-textures.ts';

function setup(count = 8) {
  let cur = 2, busy = false, moving = false;
  const widths = Array(count).fill(100), draws: Array<[number, number, boolean]> = [];
  const textures = createTextures({ count, current: () => cur, busy: () => busy, moving: () => moving,
    width: (pi) => widths[pi], draw: (pi, width, resized) => { draws.push([pi, width, resized]) } });
  return { textures, draws, widths, setCur: (v: number) => { cur = v }, setBusy: (v: boolean) => { busy = v }, setMoving: (v: boolean) => { moving = v } };
}
function finish(t: { mock: { timers: { tick: (ms: number) => void } } }, count = 8) { for (let i = 0; i < count; i++) t.mock.timers.tick(24) }

test('start dessine les pages proches en premier', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { textures, draws } = setup(); textures.start(); finish(t);
  assert.deepEqual(draws.map(([pi]) => pi), [4, 3, 5, 2, 6, 1, 7, 0]);
});

test('une page à jour n’est pas redessinée', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { textures, draws } = setup(); textures.ensure(3); textures.ensure(3); textures.around(); textures.start(); finish(t); textures.resume();
  assert.equal(draws.filter(([pi]) => pi === 3).length, 1);
});

test('attend start et reprend après busy', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { textures, draws, setBusy } = setup(); textures.resume(); assert.equal(draws.length, 0);
  setBusy(true); textures.start(); assert.equal(draws.length, 0);
  setBusy(false); t.mock.timers.tick(24); assert.equal(draws.length, 1);
});

test('resized invalide uniquement les largeurs changées de plus de 4 %', () => {
  const { textures, widths, draws } = setup(); textures.ensure(0); textures.ensure(1); textures.ensure(2);
  widths[0] = 103.9; widths[1] = 105; widths[2] = 95;
  assert.equal(textures.resized(), true); textures.ensure(0); textures.ensure(1); textures.ensure(2);
  assert.deepEqual(draws.map(([pi]) => pi), [0, 1, 2, 1, 2]);
});

test('stale puis resume redessine chaque page une seule fois', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { textures, draws } = setup(); textures.start(); finish(t); textures.stale(); textures.resume(); finish(t);
  assert.deepEqual(draws.map(([pi]) => pi).sort((a, b) => a - b), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]);
});
