/* Node harness that drives the engine (no DOM) and records every output line. */

import { io } from '../js/engine/io.js';
import { configureSeeds } from '../js/engine/rng.js';
import * as mainMod from '../js/engine/main.js';
import { createAnswerer } from './answerer.mjs';

export class MemoryStorage {
  constructor(initial = null) {
    this.data = initial;
  }
  loadSave() {
    return this.data;
  }
  writeSave(json) {
    this.data = json;
    return true;
  }
  clearSave() {
    this.data = null;
  }
}

/**
 * mode:
 *  - 'fixed': answers is a fixed array; throws OUT_OF_INPUT when exhausted.
 *  - 'auto' : a rule-based auto player decides each input (up to maxAnswers).
 * firstAnswers are consumed before the mode-specific strategy kicks in.
 */
export async function runGame({ answers = [], mode = 'fixed', seeds, storage = null, maxAnswers = 500, saveOnExit = null, firstAnswers = [], onAsk = null }) {
  const lines = [];
  const answerer = createAnswerer();
  let idx = 0;
  let firstIdx = 0;
  io.out = (t) => lines.push(t);
  io.clear = () => {
    lines.length = 0;
  };
  io.onSave = () => {};
  io.storage = storage || new MemoryStorage();
  configureSeeds(seeds || {});

  io.ask = async (req) => {
    if (onAsk) onAsk(req, lines, () => mainMod.snapshotJSON());
    if (firstIdx < firstAnswers.length) {
      return firstAnswers[firstIdx++];
    }
    if (mode === 'fixed') {
      if (idx >= answers.length) {
        const err = new Error('OUT_OF_INPUT');
        err.lastLines = lines.slice(-10);
        throw err;
      }
      return answers[idx++];
    }
    if (idx >= maxAnswers) {
      const err = new Error('MAX_ANSWERS');
      err.lastLines = lines.slice(-10);
      throw err;
    }
    const a = answerer.decide(lines);
    idx++;
    return a;
  };

  let error = null;
  try {
    await mainMod.start();
  } catch (e) {
    error = e;
  }
  return {
    lines,
    transcript: lines.join('\n'),
    answered: idx + firstIdx,
    storage: io.storage,
    error,
    main: mainMod.main,
    snapshot: () => mainMod.snapshotJSON(),
    hasSave: () => mainMod.hasSave(),
    startedAt: new Date().toISOString(),
  };
}
