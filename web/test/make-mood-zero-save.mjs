/* Generate a v3 save with mood=0 for climax UI testing. */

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
const outPath = join(outDir, 'mood-zero-save.json');

io.out = () => {};
io.ask = async () => 'N';
io.storage = { loadSave: () => null, writeSave: () => false, clearSave() {} };

ensureReady();
configureSeeds({ main: '424242', shuffle: '424242', schedule: '424242' });
await ensureCatalogs();

const p = new player('归零测试');
p.setMood(0);
p.setMood_max(110);
p.setLive(95);
p.setLive_max(110);
p.setEnergy(6);
p.setMoney(180);
p.setGPA(3.2);
p.setLastsemestergpa(3.2);
p.setMooddebuff_time(15);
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
parsed.note = 'mood-zero climax UI test fixture — mood 0/110, debuff 15 (suicide path)';
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, JSON.stringify(parsed, null, 2), 'utf8');
console.log('wrote', outPath);
console.log('mood', parsed.player.mood + '/' + parsed.player.mood_max);
console.log('mooddebuff_time', parsed.player.mooddebuff_time);
console.log('date', parsed.year + '-' + parsed.month + '-' + parsed.day);
