import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeIndianMobile } from '../src/utils/phone.js';

test('accepts common ways of writing an Indian mobile', () => {
  for (const v of ['9876543210', '+91 98765 43210', '098765-43210', '919876543210', '0091 9876543210', '9198765432']) {
    assert.match(normalizeIndianMobile(v) ?? '', /^[6-9]\d{9}$/, v);
  }
  assert.equal(normalizeIndianMobile('+91 98765 43210'), '9876543210');
  assert.equal(normalizeIndianMobile('9198765432'), '9198765432');
});

test('rejects everything else', () => {
  for (const v of ['', null, undefined, '12345', '1234567890', '98765432101', 'call me 9876543210', '+1 987 654 3210']) {
    assert.equal(normalizeIndianMobile(v), null, String(v));
  }
});
