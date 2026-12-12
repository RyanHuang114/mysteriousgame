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
