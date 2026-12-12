/* Shared rule-based "auto player" used by the test harnesses.
 *
 * Given the transcript lines emitted so far, decides the next raw input line.
 * It is deliberately simple and deterministic: the same rules drive the Java
 * oracle when generating golden transcripts, and a fixed answer list is then
 * replayed against the JS engine for a byte-for-byte differential test.
 *
 * Strategies:
 *  - 'healthy': sleep through every class (keeps stats maxed), decline optional
 *    exams/cheating/essay work, answer events Y. Reaches the normal ending.
 *  - 'diverse': study more (raises subject proficiency so research starts),
 *    take AP/SAT/TOEFL exams, do research, still avoid stat-draining choices.
 */

export function createAnswerer(opts = {}) {
  const mode = opts.mode || 'healthy';
  const state = { lastNumeric: 0, life: 130, mood: 110 };

  function refreshStats(lines) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = lines[i].match(/生命值:(\d+)\/\d+ 心情值:(\d+)\/\d+/);
      if (m) {
        state.life = parseInt(m[1], 10);
        state.mood = parseInt(m[2], 10);
        return;
      }
    }
  }

  function decide(lines) {
    const nonEmpty = lines.filter((l) => l !== '');
    refreshStats(nonEmpty);
    const tailArr = nonEmpty.slice(-10);
    const tail = tailArr.join('\n');
    const lastLine = tailArr.length > 0 ? tailArr[tailArr.length - 1] : '';

    /* trailing contiguous numbered option block within the last 6 lines */
    let opts = [];
    for (let k = tailArr.length - 1; k >= Math.max(0, tailArr.length - 6); k--) {
      const m = tailArr[k].match(/^\s*(\d+)\.\s?/);
      if (m) opts.unshift(parseInt(m[1], 10));
      else break;
    }

    /* prompt-specific rules, keyed on the last output line */
    if (lastLine.includes('要跳过多少天')) return '0';
    if (lastLine.includes('读档')) return 'N';
    if (lastLine.includes('请输入你的名字')) return '测试玩家';
    if (lastLine.includes('这一周都认真上课吗')) return 'N';

    /* in class menu: sleep (2) when stats are low, study (1) when healthy */
    if (tailArr.slice(-6).some((l) => l.includes('5.上课写作业'))) {
      let choice = 2;
      if (mode === 'diverse' && state.life >= 100 && state.mood >= 80) choice = 1;
      state.lastNumeric = choice;
      return String(choice);
    }
    if (lastLine.includes('您的答案是')) return 'x';
    if (lastLine.includes('请给你的科研项目命名')) return '测试项目';

    /* AP registration: decline (healthy) / take all (diverse) */
    if (lastLine.includes('要报考的序号')) return mode === 'diverse' ? 'all' : '0';

    /* optional stat-draining choices */
    if (lastLine.includes('是否练习')) return mode === 'diverse' && state.life >= 110 ? 'Y' : 'N';
    if (lastLine.includes('是否打磨')) return 'N';

    /* exam registration */
    if (lastLine.includes('你是否要报考')) return mode === 'diverse' ? 'Y' : 'N';
    if (lastLine.includes('你是否要参加')) return mode === 'diverse' ? 'Y' : 'N';

    /* research */
    if (lastLine.includes('是否要做') && lastLine.includes('科研')) return mode === 'diverse' ? 'Y' : 'N';
    if (lastLine.includes('是否以后不考虑这一学科的科研')) return 'N';
    if (lastLine.includes('是否推进研究')) return mode === 'diverse' ? 'Y' : 'N';
    if (lastLine.includes('投稿科研竞赛/期刊')) return mode === 'diverse' ? '3' : '0';
    if (lastLine.includes('请选择科研竞赛')) return '3';
    if (lastLine.includes('初审被拒')) return '2';
    if (lastLine.includes('是否贿赂')) return 'N';

    /* spending / cheating */
    if (lastLine.includes('是否要买题作弊')) return 'N';
    if (lastLine.includes('是否考虑以后作弊')) return 'N';

    if (lastLine.includes('第二门AP课程') || lastLine.includes('不能与第一门AP课程相同')) {
      return String((state.lastNumeric % 8) + 1);
    }
    if (lastLine.includes('专业序号') || lastLine.includes('ED学校编号') || lastLine.includes('请选择你要去的学校')) return '1';
    if (lastLine.includes('EA学校编号') || lastLine.includes('RD学校编号')) return '0';
    if (lastLine.includes('重新开始游戏')) return 'N';

    if (opts.length > 0) {
      state.lastNumeric = opts[0];
      return String(opts[0]);
    }

    const ynTail = tailArr.slice(-2).join('\n');
    if (/Y\/N|y\/n|Y\/n|Y 或 N|y 或 n/.test(ynTail)) {
      if (ynTail.includes('是否考虑以后作弊')) return 'N';
      if (ynTail.includes('再次报考')) return 'N';
      return 'Y';
    }
    if (/输入序号|输入数字|请输入/.test(lastLine)) return '1';
    return 'Y';
  }

  return { decide, state };
}

/** Pick the next answer from the transcript + request metadata (UI-style). */
export function decideAnswer(answerer, lines) {
  return answerer.decide(lines);
}
