#!/usr/bin/env node
// Concentric border radius calculator.
//
// For a rounded element nested inside a rounded container, the corners
// share a center when:
//   inner radius = outer radius - (border width + padding)
// The result is clamped to a minimum (0 by default). When the padding
// differs per axis, each axis is computed on its own and the result is an
// elliptical radius ("horizontal / vertical").
//
// Usage:
//   node radius.js --outer 12 --padding 4 [--border 1] [--min 0]
//   node radius.js --outer 16 --padding-x 12 --padding-y 6 [--border 1] [--min 4]
//   node radius.js --outer 12 --padding 4 --json
//
// Every value is in pixels. No dependencies.

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (!key.startsWith('--')) throw new Error(`Unexpected argument: ${key}`);
    const name = key.slice(2);
    if (name === 'json' || name === 'help') { args[name] = true; continue; }
    const value = argv[++i];
    if (value === undefined) throw new Error(`Missing value for ${key}`);
    const n = Number(String(value).replace(/px$/, ''));
    if (!Number.isFinite(n) || n < 0) throw new Error(`${key} must be a number >= 0, got "${value}"`);
    args[name] = n;
  }
  return args;
}

const round = (n) => Math.round(n * 100) / 100;

function concentric(outer, gap, min = 0) {
  const raw = outer - gap;
  return { raw: round(raw), value: round(Math.max(min, raw)), clamped: raw < min };
}

function calculate({ outer, padding, paddingX, paddingY, border = 0, min = 0 }) {
  if (outer === undefined) throw new Error('--outer is required');
  const px = paddingX !== undefined ? paddingX : padding;
  const py = paddingY !== undefined ? paddingY : padding;
  if (px === undefined || py === undefined) throw new Error('--padding (or both --padding-x and --padding-y) is required');
  if (min > outer) throw new Error('--min cannot be larger than --outer');

  const x = concentric(outer, border + px, min);
  const y = concentric(outer, border + py, min);
  const css = x.value === y.value ? `${x.value}px` : `${x.value}px / ${y.value}px`;
  return { outer, border, paddingX: px, paddingY: py, min, inner: { x, y }, css };
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
    if (args.help || process.argv.length <= 2) {
      console.log('Usage: node radius.js --outer <px> --padding <px> [--border <px>] [--min <px>] [--json]');
      console.log('       node radius.js --outer <px> --padding-x <px> --padding-y <px> [--border <px>] [--min <px>]');
      return;
    }
    const r = calculate({
      outer: args.outer, padding: args.padding, paddingX: args['padding-x'], paddingY: args['padding-y'],
      border: args.border, min: args.min
    });
    if (args.json) { console.log(JSON.stringify(r)); return; }
    const gap = r.paddingX === r.paddingY ? `${r.border} + ${r.paddingX}` : `${r.border} + ${r.paddingX} (x), ${r.border} + ${r.paddingY} (y)`;
    console.log(`outer ${r.outer}px, gap ${gap}`);
    console.log(`inner border-radius: ${r.css};`);
    const raw = Math.min(r.inner.x.raw, r.inner.y.raw);
    if (raw <= 0) {
      console.log(`note: the gap is at least as large as the outer radius (raw ${raw}px), so the corners cannot share a center.`);
      console.log(`      The inner element no longer reads as nested; give it its own radius from the design system (at most ${r.outer}px).`);
    } else if (r.inner.x.clamped || r.inner.y.clamped) {
      console.log(`note: the concentric value is ${raw}px, raised to the minimum ${r.min}px. The corners no longer share a center exactly.`);
    }
  } catch (err) {
    console.error('Error: ' + err.message);
    process.exit(1);
  }
}

if (require.main === module) main();
module.exports = { calculate };
