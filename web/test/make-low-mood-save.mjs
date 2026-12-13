/* Generate a v3 save with critically low mood for UI glitch testing. */

import { writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { player } from '../js/engine/player.js';
import { configureSeeds, ensureReady } from '../js/engine/rng.js';
import { ensureCatalogs } from '../js/engine/systems/catalogs.js';
import { makeContestSchedule } from '../js/engine/systems/contestSystem.js';
import { main } from '../js/engine/main.js';
import * as save from '../js/engine/save.js';
import { io } from '../js/engine/io.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, 'fixtures');
const outPath = join(outDir, 'low-mood-save.json');

io.out = () => {};
io.ask = async () => 'N';
io.storage = { loadSave: () => null, writeSave: () => false, clearSave() {} };

ensureReady();
configureSeeds({ main: '424242', shuffle: '424242', schedule: '424242' });
await ensureCatalogs();

const p = new player('低心情测试');
p.setMood(12);
p.setMood_max(110);
p.setLive(95);
p.setLive_max(110);
p.setEnergy(6);
p.setMoney(180);
p.setGPA(3.2);
p.setLastsemestergpa(3.2);
p.normalizeSubjects();

try {
  const contests = makeContestSchedule();
  if (Array.isArray(contests)) {
    const list = p.getContests();
    list.length = 0;
    for (let i = 0; i < contests.length; i++) list.push(contests[i]);
  }
} catch (e) {
  console.warn('contest schedule skipped:', e.message);
}

main.year = 2025;
main.month = 10;
main.day = 8;
main.grade = 10;
main.semester = 1;
main.dailyeventlist.length = 0;
main.futureeventlist.length = 0;
main.futureeventtime.length = 0;
main.startskipdate = 0;
main.loadedgame = true;
main.character = p;

const json = save.snapshotJSON();
const parsed = JSON.parse(json);
parsed.note = 'low-mood UI test fixture — mood 12/110';
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, JSON.stringify(parsed, null, 2), 'utf8');
console.log('wrote', outPath);
console.log('mood', parsed.player.mood + '/' + parsed.player.mood_max);
console.log('date', parsed.year + '-' + parsed.month + '-' + parsed.day);
