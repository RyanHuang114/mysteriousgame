/* Child process for the two-process save/load test.
 *   node save-load-child.mjs play-save <savefile>
 *   node save-load-child.mjs load <savefile>
 * Prints a JSON result line prefixed with "RESULT:".
 */
import fs from 'node:fs';
import { runGame, MemoryStorage } from './harness.mjs';

const mode = process.argv[2];
const saveFile = process.argv[3];
const SEEDS = { main: 20251213n, shuffle: 42n, schedule: 424242n };

function emit(obj) {
  process.stdout.write('RESULT:' + JSON.stringify(obj) + '\n');
}

if (mode === 'play-save') {
  /* Play a fresh game for a while (auto player), then perform a manual save. */
  const storage = new MemoryStorage();
  const r = await runGame({ mode: 'auto', maxAnswers: 90, seeds: SEEDS, storage });
  const manualJson = r.snapshot();
  fs.writeFileSync(saveFile, manualJson, 'utf8');
  const parsed = JSON.parse(manualJson);
  emit({
    ok: true,
    answered: r.answered,
    error: r.error ? r.error.message : null,
    savedYear: parsed.year,
    savedMonth: parsed.month,
    savedDay: parsed.day,
    savedGrade: parsed.grade,
    savedSemester: parsed.semester,
    playerName: parsed.player.name_,
    playerMoney: parsed.player.money,
    playerLive: parsed.player.live,
    playerMood: parsed.player.mood,
    playerSubjects: parsed.player.subjectlist,
    hasDailyEventlist: Array.isArray(parsed.dailyeventlist),
    hasFutureeventlist: Array.isArray(parsed.futureeventlist),
    hasContests: Array.isArray(parsed.player.contests) && parsed.player.contests.length > 0,
    hasClassmates: Array.isArray(parsed.player.classmates) && parsed.player.classmates.length > 0,
    lineCount: r.lines.length,
    lastLines: r.lines.slice(-4),
  });
} else if (mode === 'load') {
  const initial = fs.readFileSync(saveFile, 'utf8');
  const saved = JSON.parse(initial);
  const storage = new MemoryStorage(initial);
  let stateAtLoad = null;
  const r = await runGame({
    mode: 'auto',
    maxAnswers: 25,
    seeds: SEEDS,
    storage,
    firstAnswers: ['Y'],
    onAsk: (req, lines, snapshotFn) => {
      if (!stateAtLoad && lines.some((l) => l.startsWith('读档成功'))) {
        stateAtLoad = JSON.parse(snapshotFn());
      }
    },
  });
  const after = stateAtLoad || JSON.parse(r.snapshot());
  const loadedLine = r.lines.find((l) => l.startsWith('读档成功')) || null;
  const dateLine = r.lines.find((l) => /^\d{4}年\d{1,2}月\d{1,2}日 /.test(l)) || null;
  const playerLine = r.lines.find((l) => l.startsWith('生命值:')) || null;
  emit({
    ok: true,
    answered: r.answered,
    error: r.error ? r.error.message : null,
    loadedLine,
    dateLine,
    playerLine,
    expectedDate: saved.year + '年' + saved.month + '月' + saved.day + '日 ',
    dateLineMatches: !!dateLine && dateLine.startsWith(saved.year + '年' + saved.month + '月' + saved.day + '日 '),
    sameDate: after.year === saved.year && after.month === saved.month && after.day === saved.day
      && after.grade === saved.grade && after.semester === saved.semester,
    samePlayer: after.player.name_ === saved.player.name_
      && after.player.money === saved.player.money
      && after.player.live === saved.player.live
      && after.player.mood === saved.player.mood
      && JSON.stringify(after.player.subjectlist) === JSON.stringify(saved.player.subjectlist),
    hasDailyEventlist: Array.isArray(after.dailyeventlist),
    hasContests: Array.isArray(after.player.contests) && after.player.contests.length > 0,
    hasClassmates: Array.isArray(after.player.classmates) && after.player.classmates.length > 0,
    lineCount: r.lines.length,
    firstLines: r.lines.slice(0, 3),
    lastLines: r.lines.slice(-3),
  });
} else {
  emit({ ok: false, error: 'unknown mode ' + mode });
  process.exit(1);
}
