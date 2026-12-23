import { test } from 'node:test';
import assert from 'node:assert';
import { parseLabelSizeFromZpl, resolveLabelSize, resolveDpmm, countLabels, validateZpl } from '../chrome-extension/lib/zpl.js';

test('auto size from ^PW/^LL', () => {
  assert.equal(resolveLabelSize('^XA^PW812^LL1218^XZ', 'auto', '8'), '4x6');
});
test('explicit size wins', () => {
  assert.equal(resolveLabelSize('^XA^PW812^LL1218^XZ', '2x1', '8'), '2x1');
});
test('fallback when no size in ZPL', () => {
  assert.equal(resolveLabelSize('^XA^XZ', 'auto', '8'), '4x6');
  assert.equal(parseLabelSizeFromZpl('^XA^XZ', '8'), null);
});
test('dpmm validation', () => {
  assert.equal(resolveDpmm('12'), '12');
  assert.equal(resolveDpmm('99'), '8');
});
test('count and validate', () => {
  assert.equal(countLabels('^XA^XZ^XA^XZ'), 2);
  assert.equal(validateZpl('^XA^XZ'), null);
  assert.match(validateZpl(''), /Empty/);
  assert.match(validateZpl('^XA' + 'x'.repeat(901 * 1024)), /too large/);
});
