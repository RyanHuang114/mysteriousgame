/* Engine-load smoke test: verifies all engine modules parse and load. */
import * as mainMod from '../js/engine/main.js';
import * as mainline from '../js/engine/mainline.js';
import * as research from '../js/engine/research.js';
import * as specialevent from '../js/engine/specialevent.js';
import * as cheatevent from '../js/engine/cheatevent.js';
import * as achievements from '../js/engine/achievements.js';
import * as result from '../js/engine/result.js';
import * as save from '../js/engine/save.js';
import { player } from '../js/engine/player.js';
import { io } from '../js/engine/io.js';
import { session } from '../js/engine/session.js';
import { GameInput, SkipException } from '../js/engine/input.js';
import * as calendarMath from '../js/engine/calendarMath.js';
import { catalogStatus, ensureCatalogs } from '../js/engine/systems/catalogs.js';
import { activation, modulateDelta, modulateProb } from '../js/engine/softField.js';

await ensureCatalogs();
const energy = { 110: 8, 100: 7, 80: 6, 60: 5, 40: 4, 20: 3, 0: 3 };
for (const live of Object.keys(energy)) {
  const got = mainline.dailyenergy(Number(live));
  if (got !== energy[live]) throw new Error('dailyenergy(' + live + ') = ' + got);
}
if (calendarMath.weekday(2025, 9, 1) !== 0 || calendarMath.weekdayname(0) !== '星期一') {
  throw new Error('calendar epoch');
}
if (calendarMath.adddays(2026, 9, 1, 10) !== 20260911 || mainline.adddays(2026, 9, 1, 10) !== 20260911) {
  throw new Error('adddays');
}
if (!catalogStatus.colleges || !catalogStatus.majors || !catalogStatus.contests || !catalogStatus.research) {
  throw new Error('catalog json did not load');
}
session.year = 2026;
if (mainMod.main.year !== 2026) throw new Error('main.year is not session.year');
mainMod.main.month = 9;
mainMod.main.day = 1;
if (session.month !== 9 || session.day !== 1) throw new Error('session clock');
const answers = ['10', 'Y'];
let ai = 0;
io.ask = async () => answers[ai++];
io.out = () => {};
const input = new GameInput();
input.enabled = true;
let caught = null;
try {
  await input.skipCommand();
} catch (e) {
  caught = e;
}
if (!(caught instanceof SkipException) || caught.targetDate !== 20260911) {
  throw new Error('SkipException targetDate ' + (caught && caught.targetDate));
}
if (session.year !== 2026 || session.month !== 9 || session.day !== 1) {
  throw new Error('skip changed the clock before the game loop');
}
const sample = new player('t');
sample.vitals().setLive(80);
if (sample.getLive() !== 80 || sample.academics().getGpa() !== sample.getGPA()) {
  throw new Error('domain view');
}
if (Object.keys(sample).some((k) => k === 'vitals' || k === 'owner')) {
  throw new Error('domain view leaked onto the save object');
}
const a = activation(sample, 'daily');
if (!(a >= 0 && a <= 1)) throw new Error('softField activation range');
const mid = modulateDelta(10, sample, 'daily');
if (mid < 7 || mid > 13) throw new Error('softField modulateDelta drift ' + mid);
const p = modulateProb(0.2, sample, 'trigger');
if (!(p > 0.1 && p < 0.35)) throw new Error('softField modulateProb drift ' + p);
session.year = 0;
session.month = 0;
session.day = 0;
io.ask = null;
io.out = null;

console.log('modules loaded OK');
console.log('mainline.dailyenergy(110) =', mainline.dailyenergy(110));
console.log('mainline.dailyenergy(100) =', mainline.dailyenergy(100));
console.log('mainline.dailyenergy(80)  =', mainline.dailyenergy(80));
console.log('mainline.dailyenergy(60)  =', mainline.dailyenergy(60));
console.log('mainline.dailyenergy(40)  =', mainline.dailyenergy(40));
console.log('mainline.dailyenergy(20)  =', mainline.dailyenergy(20));
console.log('mainline.dailyenergy(0)   =', mainline.dailyenergy(0));
console.log('player methods:', typeof new player('t').getSemesterGPA);
console.log('save functions:', typeof save.snapshotJSON, typeof save.loadGame);
console.log('io object:', Object.keys(io).join(','));
console.log('main exported:', Object.keys(mainMod).length, 'symbols');
