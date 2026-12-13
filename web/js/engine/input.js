/* gameinput.java ported 1:1 (input validation, Y/N normalisation, skip command).
 * SkipException 只携带 targetDate。main.game 再调用 skipsetdate。
 */

import { session } from './session.js';
import { askInput, print } from './io.js';
import { adddays, dateyear, datemonth, dateday, weekday, weekdayname } from './calendarMath.js';
import { parseIntStrict } from './util.js';

export class SkipException extends Error {
  constructor(targetDate = 0) {
    super('skip');
    this.name = 'SkipException';
    this.targetDate = targetDate;
  }
}

/** Thrown when UI climax finishes and the run should jump to ending settlement. */
export class ResultException extends Error {
  constructor() {
    super('result');
    this.name = 'ResultException';
  }
}

export class GameInput {
  constructor() {
    /* Java: public static boolean enabled — only the in-game loop enables skip. */
    this.enabled = false;
    this.handlingSkip = false;
  }

  assertNotAborting() {
    if (session.abortToResult) throw new ResultException();
  }

  async readRawLine() {
    this.assertNotAborting();
    const line = await askInput({ type: 'text' });
    this.assertNotAborting();
    return line === undefined || line === null ? '' : String(line);
  }

  async skipCommand() {
    const target = await this.nextSkipTarget(session.year, session.month, session.day);
    if (target !== 0) {
      throw new SkipException(target);
    }
    print('请继续输入刚才的内容。');
  }

  async nextLine() {
    while (true) {
      const line = await this.readRawLine();
      if (this.enabled && !this.handlingSkip && line.trim() === 'skip') {
        await this.skipCommand();
        continue;
      }
      if (line.trim().length === 0) {
        print('输入不能为空，请重新输入。');
        continue;
      }
      const t = line.trim();
      if (t.toLowerCase() === 'y') return 'Y';
      if (t.toLowerCase() === 'n') return 'N';
      return line;
    }
  }

  async nextInt() {
    while (true) {
      this.assertNotAborting();
      const line = await askInput({ type: 'number' });
      this.assertNotAborting();
      const raw = line === undefined || line === null ? '' : String(line);
      if (this.enabled && !this.handlingSkip && raw.trim() === 'skip') {
        await this.skipCommand();
        continue;
      }
      const v = parseIntStrict(raw.trim());
      if (v !== null) return v;
      print('输入无效，请输入数字。');
    }
  }

  /* Java's nextInt(min,max): read an int (with its own validation), then range check. */
  async nextIntRange(min, max) {
    while (true) {
      this.assertNotAborting();
      const line = await askInput({ type: 'number', min, max });
      this.assertNotAborting();
      const raw = line === undefined || line === null ? '' : String(line);
      if (this.enabled && !this.handlingSkip && raw.trim() === 'skip') {
        await this.skipCommand();
        continue;
      }
      const v = parseIntStrict(raw.trim());
      if (v === null) {
        print('输入无效，请输入数字。');
        continue;
      }
      if (v >= min && v <= max) return v;
      print('输入无效，请输入 ' + min + ' 到 ' + max + ' 之间的数字。');
    }
  }

  /* 询问要跳过多少天并确认；返回目标日期(yyyyMMdd)，0表示取消 */
  async nextSkipTarget(basey, basem, based) {
    this.handlingSkip = true;
    try {
      let days = -1;
      while (days < 0) {
        print('要跳过多少天？（输入0取消）');
        const s = (await this.readRawLine()).trim();
        const parsed = parseIntStrict(s);
        if (parsed === null) {
          print('请输入整数天数。');
          continue;
        }
        days = parsed;
        if (days < 0) {
          print('天数不能为负数。');
          continue;
        }
      }
      if (days === 0) {
        print('已取消跳过。');
        return 0;
      }
      let target = adddays(basey, basem, based, days);
      if (target > 20280601) target = 20280601;
      const ty = dateyear(target);
      const tm = datemonth(target);
      const td = dateday(target);
      const academicstart = tm >= 9 ? ty : ty - 1;
      const g = 10 + (academicstart - 2025);
      const sem = tm >= 9 || tm === 1 || (tm === 2 && td < 15) ? 1 : 2;
      print('将跳到 ' + ty + '年' + tm + '月' + td + '日 ' + weekdayname(weekday(ty, tm, td))
        + '，' + g + '年级第' + sem + '学期。');
      print('跳过期间的事件不会结算，确认跳过？(Y/N)');
      while (true) {
        const c = (await this.readRawLine()).trim();
        if (c.toLowerCase() === 'y') return target;
        if (c.toLowerCase() === 'n') {
          print('已取消跳过。');
          return 0;
        }
        print('请输入 Y 或 N。');
      }
    } finally {
      this.handlingSkip = false;
    }
  }

  close() {
    /* Java closes the Scanner; nothing to do in the browser. */
  }
}
