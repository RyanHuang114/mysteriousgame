/* Two-process save/load test: simulates closing the browser and reopening the page.
 *
 * Process 1 plays a fresh game for a while and performs a manual save (writes the
 * full-state JSON to a temp file, exactly what the UI writes into localStorage).
 * Process 2 starts with that save present and answers "Y" at the 读档 prompt;
 * it then verifies the restored clock/player/entities match the saved state.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const saveFile = path.join(os.tmpdir(), 'mysteriousgame-save-load-test.json');

function runChild(mode) {
  const r = spawnSync(process.execPath, [path.join(here, 'save-load-child.mjs'), mode, saveFile], {
    encoding: 'utf8',
    cwd: here,
  });
  const line = (r.stdout || '').split('\n').find((l) => l.startsWith('RESULT:'));
  if (!line) {
    console.error('child failed, mode=' + mode);
    console.error('stdout:', r.stdout);
    console.error('stderr:', r.stderr);
    process.exit(1);
  }
  return JSON.parse(line.slice('RESULT:'.length));
}

let failures = 0;
function check(name, cond, detail) {
  if (cond) {
    console.log('PASS  ' + name);
  } else {
    failures++;
    console.log('FAIL  ' + name + (detail !== undefined ? '  -> ' + JSON.stringify(detail) : ''));
  }
}

const saved = runChild('play-save');
console.log('saved game at', saved.savedYear + '-' + saved.savedMonth + '-' + saved.savedDay, 'player', saved.playerName);
check('play-save ran', saved.ok === true, saved);
check('manual save JSON contains clock fields', saved.savedYear >= 2025 && saved.savedMonth >= 1 && saved.savedDay >= 1, saved);
check('manual save JSON contains full player state', typeof saved.playerMoney === 'number' && Array.isArray(saved.playerSubjects), saved);
check('manual save JSON contains event lists', saved.hasDailyEventlist && saved.hasFutureeventlist, saved);
check('manual save JSON contains lazy entities (contests + classmates) after several game days', saved.hasContests && saved.hasClassmates, saved);

const loaded = runChild('load');
console.log('load transcript starts with:', JSON.stringify(loaded.firstLines));
check('load ran', loaded.ok === true, loaded);
check('读档成功 line printed', !!loaded.loadedLine, loaded.loadedLine);
check('loaded date line matches saved date', loaded.sameDate && loaded.dateLineMatches, {
  expected: loaded.expectedDate,
  line: loaded.dateLine,
});
check('loaded player state matches saved state', loaded.samePlayer, {
  playerLine: loaded.playerLine,
});
check('loaded state restored contests/classmates arrays', loaded.hasContests && loaded.hasClassmates, loaded);
check('loaded state contains dailyeventlist', loaded.hasDailyEventlist, loaded);

try {
  fs.unlinkSync(saveFile);
} catch (e) {
  /* ignore */
}

if (failures > 0) {
  console.log('\nSAVE/LOAD TEST: ' + failures + ' failure(s)');
  process.exit(1);
}
console.log('\nSAVE/LOAD TEST: all checks passed');
