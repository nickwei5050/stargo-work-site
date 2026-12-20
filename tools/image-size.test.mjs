import assert from 'node:assert/strict';
import test from 'node:test';
import { imageSizes } from './image-size.mjs';
import { headerRules } from './headers.mjs';

test('image dimensions preserve quoted text, script and comment content', () => {
  const src = 'data:image/svg+xml;charset=utf-8,%3Csvg%20width%3D%228%22%20height%3D%224%22%3E';
  const untouched = '<!-- <img> --><SCRIPT>"<img>"</SCRIPT>';
  const alt = 'alt="Inquiry -> Quote width=200"';
  for (const width of ["width='16'", 'WIDTH=16', 'width="16"']) {
    const out = imageSizes(untouched + "<IMG " + alt + " src='" + src + "' " + width + ">");
    assert.equal(out, untouched + "<IMG " + alt + " src='" + src + "' width=\"16\" height=\"8\"/>");
  }
});

test('duplicate security headers are rejected even when case differs', () => {
  assert.throws(() => headerRules('/*\n  Strict-Transport-Security: a\n  strict-transport-security: b'), /duplicate/);
});
