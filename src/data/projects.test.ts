import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missingProjectFiles } from './project-validation.ts';

test('signale la fiche anglaise manquante', () => {
  assert.deepEqual(missingProjectFiles(['fr/foo']), ['src/content/projects/en/foo.md']);
});

test('signale la fiche française manquante', () => {
  assert.deepEqual(missingProjectFiles(['en/foo']), ['src/content/projects/fr/foo.md']);
});

test('accepte les deux fiches', () => {
  assert.deepEqual(missingProjectFiles(['fr/foo', 'en/foo']), []);
});
