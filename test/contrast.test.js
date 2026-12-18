import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
function tokens(pattern) {
  const block = css.match(pattern)?.[1];
  assert.ok(block, 'Theme tokens must exist');
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi)].map(m => [m[1], m[2]]));
}
function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)
    .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
for (const [theme, pattern] of [
  ['light', /:root\s*\{([^}]+)\}/],
  ['dark', /:root\[data-theme="dark"\]\s*\{([^}]+)\}/]
]) {
  test(`${theme} theme contrast tokens`, () => {
    const colors = tokens(pattern);
    const check = (a, b, minimum) => {
      assert.ok(colors[a] && colors[b], `Missing ${a} or ${b}`);
      assert.ok(contrast(colors[a], colors[b]) >= minimum, `${a} on ${b} needs ${minimum}:1`);
    };
    for (const background of ['bg', 'surface', 'surface-soft']) {
      for (const foreground of ['ink', 'muted', 'accent']) check(foreground, background, 4.5);
      for (const indicator of ['focus', 'control-line']) check(indicator, background, 3);
    }
    for (const background of ['accent', 'accent-hover']) check('on-accent', background, 4.5);
    for (const bar of ['bar-start', 'bar-end']) check(bar, 'track', 3);
  });
}
