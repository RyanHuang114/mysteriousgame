/* Small helpers that reproduce Java semantics used by the game. */

import { random } from './rng.js';

/** Java (int) cast / int division truncation. */
export function idiv(a, b) {
  return Math.trunc(a / b);
}

/** Java Math.floorDiv for non-negative usage; generic floor division. */
export function idivFloor(a, b) {
  return Math.floor(a / b);
}

/** Java Math.floorMod. */
export function floorMod(a, b) {
  return ((a % b) + b) % b;
}

/** Java Math.round(double) -> long (floor(x + 0.5)). */
export function jround(x) {
  return Math.floor(x + 0.5);
}

export function isInt(v) {
  return Number.isInteger(v);
}

/** Java Double.toString style for a double value (e.g. 6.0 instead of 6). */
export function jdouble(v) {
  if (Number.isInteger(v) && Math.abs(v) < 1e7) {
    return v.toFixed(1);
  }
  return String(v);
}

/** Java String.valueOf for the values the game prints. */
export function jstr(v) {
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  if (typeof v === 'number') {
    return Number.isInteger(v) ? String(v) : jdouble(v);
  }
  return String(v);
}

/**
 * Java String.format("%.<digits>f", value) (HALF_UP, on the shortest decimal
 * representation of the double).  Returns e.g. "2.68", "3.14", "100".
 */
export function fixed(value, digits) {
  const x = Number(value);
  if (!isFinite(x)) {
    if (isNaN(x)) return 'NaN';
    return x > 0 ? 'Infinity' : '-Infinity';
  }
  const neg = x < 0;
  let s = Math.abs(x);
  let str = String(s);
  if (str.includes('e') || str.includes('E')) {
    str = s.toFixed(Math.min(20, digits + 20));
  }
  let [intPart, fracPart = ''] = str.split('.');
  fracPart = fracPart.replace(/0+$/, '');
  if (digits === 0) {
    const first = fracPart.length > 0 ? Number(fracPart[0]) : 0;
    let n = Number(intPart);
    if (first >= 5) n += 1;
    return (neg ? '-' : '') + String(n);
  }
  while (fracPart.length < digits + 1) fracPart += '0';
  const keep = fracPart.slice(0, digits);
  const nextDigit = Number(fracPart[digits]);
  let outInt = intPart;
  let outFrac = keep;
  if (nextDigit >= 5) {
    let carry = true;
    const digitsArr = (outInt + outFrac).split('');
    for (let i = digitsArr.length - 1; i >= 0 && carry; i--) {
      const d = Number(digitsArr[i]) + 1;
      if (d === 10) {
        digitsArr[i] = '0';
      } else {
        digitsArr[i] = String(d);
        carry = false;
      }
    }
    if (carry) digitsArr.unshift('1');
    const joined = digitsArr.join('');
    outInt = joined.slice(0, joined.length - digits);
    outFrac = joined.slice(joined.length - digits);
  }
  return (neg ? '-' : '') + outInt + '.' + outFrac;
}

/** Java String.valueOf((int) value) for doubles/ints. */
export function intStr(v) {
  return String(Math.trunc(v));
}

/** Java Integer.parseInt / Double.parseDouble with failure signalling. */
export function parseIntStrict(s) {
  const t = String(s).trim();
  if (!/^[+-]?\d+$/.test(t)) return null;
  const v = Number(t);
  if (!Number.isSafeInteger(v)) return null;
  return Math.trunc(v);
}

export function parseDoubleStrict(s) {
  const t = String(s).trim();
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return NaN;
  return Number(t);
}

/** Java String.split("\\s+") on an already trimmed non-empty string. */
export function splitWhitespace(s) {
  const t = String(s).trim();
  if (t.length === 0) return [''];
  return t.split(/\s+/);
}

/** Java String.repeat equivalent (rarely used). */
export function repeat(s, n) {
  return n > 0 ? s.repeat(n) : '';
}

/** Java Math.min / max for numbers are same as JS. */

/** Deep clone for plain JSON-compatible data. */
export function deepClone(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(deepClone);
  const out = {};
  for (const k of Object.keys(v)) out[k] = deepClone(v[k]);
  return out;
}

/** Port of utils.normal_clt (central limit theorem normal sample). */
export function normalClt(mu, variance, precision) {
  let acc = 0.0;
  for (let i = 0; i < precision; i++) acc += random();
  const sampleMean = 0.5;
  const sampleVar = 1.0 / 12.0;
  const z = (acc - precision * sampleMean) / Math.sqrt(precision * sampleVar);
  return mu + Math.sqrt(variance) * z;
}

/** Java String.trim() (removes chars <= U+0020). */
export function jtrim(s) {
  return String(s).replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, '');
}

/** Java String.equalsIgnoreCase for the ASCII-ish content used here. */
export function equalsIgnoreCase(a, b) {
  return String(a).toLowerCase() === String(b).toLowerCase();
}

