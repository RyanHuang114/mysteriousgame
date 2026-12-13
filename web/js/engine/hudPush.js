/* Push HUD snapshots without creating import cycles with academicsSystem. */

import { session } from './session.js';
import { weekday, weekdayname } from './calendarMath.js';
import { emitStatus } from './io.js';
import { buildHudSnapshot } from './hudSnapshot.js';

/** Push current vitals to the web HUD (safe no-op for headless). */
export function refreshHud(character) {
  if (!character) return;
  try {
    emitStatus(buildHudSnapshot(character, {
      year: session.year,
      month: session.month,
      day: session.day,
      weekday: weekdayname(weekday(session.year, session.month, session.day)),
      grade: session.grade,
      semester: session.semester,
    }));
  } catch (e) {
    /* host optional */
  }
}
