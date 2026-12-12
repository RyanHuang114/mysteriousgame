/* Deterministic random source.
 *
 * The Java game uses java.lang.Math.random() (which is backed by a
 * java.util.Random with a time-based seed) and Collections.shuffle / new Random()
 * for the contest schedule.  This module implements the exact java.util.Random
 * algorithm so that a fixed seed produces exactly the same sequence as the Java
 * original (used by the differential test harness against the Java source).
 *
 * In production the seeds are derived from crypto/Date so play is different
 * every run, matching the Java game's behaviour.
 */

const MULT = 0x5deece66dn;
const ADD = 0xbn;
const MASK = (1n << 48n) - 1n;

let mainSeed = 0n;
let shuffleSeed = 0n;
let scheduleSeed = 0n;

function randomSeed48() {
  // 48 random bits, like java.util.Random's default seed scramble input.
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const a = new Uint32Array(2);
    crypto.getRandomValues(a);
    return ((BigInt(a[0]) << 16n) ^ BigInt(a[1])) & MASK;
  }
  return BigInt(Math.floor(Math.random() * 0x100000000)) & MASK;
}

export class JavaRandom {
  constructor(seed) {
    this.seed = (BigInt(seed) ^ MULT) & MASK;
  }
  setSeed(seed) {
    this.seed = (BigInt(seed) ^ MULT) & MASK;
  }
  getState() {
    return this.seed.toString();
  }
  setState(state) {
    this.seed = BigInt(state) & MASK;
  }
  next(bits) {
    this.seed = (this.seed * MULT + ADD) & MASK;
    return Number(this.seed >> BigInt(48 - bits));
  }
  nextInt(bound) {
    if (bound <= 0) throw new Error('bound must be positive');
    if ((bound & -bound) === bound) {
      // power of two
      const r = this.next(31);
      return Number((BigInt(bound) * BigInt(r)) >> 31n);
    }
    let bits, val;
    do {
      bits = this.next(31);
      val = bits % bound;
    } while (bits - val + (bound - 1) < 0);
    return val;
  }
  nextDouble() {
    return (this.next(26) * 134217728 + this.next(27)) / 9007199254740992;
  }
}

let mainRandom = null;
let shuffleRandom = null;

export function configureSeeds(opts = {}) {
  mainSeed = opts.main !== undefined ? BigInt(opts.main) : randomSeed48();
  shuffleSeed = opts.shuffle !== undefined ? BigInt(opts.shuffle) : randomSeed48();
  scheduleSeed = opts.schedule !== undefined ? BigInt(opts.schedule) : randomSeed48();
  mainRandom = new JavaRandom(mainSeed);
  shuffleRandom = new JavaRandom(shuffleSeed);
}

export function exposeSeeds() {
  return {
    main: mainSeed.toString(),
    shuffle: shuffleSeed.toString(),
    schedule: scheduleSeed.toString(),
  };
}

export function exposeRngState() {
  return {
    main: mainRandom ? mainRandom.getState() : null,
    shuffle: shuffleRandom ? shuffleRandom.getState() : null,
    schedule: scheduleSeed.toString(),
  };
}

export function restoreRngState(state) {
  if (!state) return;
  if (mainRandom && state.main) mainRandom.setState(state.main);
  if (shuffleRandom && state.shuffle) shuffleRandom.setState(state.shuffle);
  if (state.schedule !== undefined) scheduleSeed = BigInt(state.schedule);
}

export function ensureReady() {
  if (mainRandom === null) configureSeeds();
}

/** Replacement for java.lang.Math.random(). */
export function random() {
  if (mainRandom === null) configureSeeds();
  return mainRandom.nextDouble();
}

/** Replacement for new java.util.Random() used by mainline.makeContestSchedule. */
export function newScheduleRandom() {
  return new JavaRandom(scheduleSeed);
}

/**
 * Replacement for java.util.Collections.shuffle(list).
 * Matches the deterministic oracle helper used for differential testing:
 * a single persistent java.util.Random used with the classic Fisher-Yates loop.
 */
export function shuffle(list) {
  if (shuffleRandom === null) configureSeeds();
  for (let i = list.length - 1; i > 0; i--) {
    const j = shuffleRandom.nextInt(i + 1);
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}
