/* cheatevent.java ported 1:1. */

import { main } from './main.js';
import * as mainline from './mainline.js';
import { random } from './rng.js';

export async function daily(character) {
  checkcaught(character);
  if (character.ischeatbanned()) return;
  const tomorrow = mainline.adddays(main.year, main.month, main.day, 1);

  for (let i = 0; i < character.getContests().length; i++) {
    const c = character.getContests()[i];
    if (c.state === 'registered' && c.examdate === tomorrow && !c.cheatbought) {
      if (await ask(character, '明天有' + c.name + '竞赛考试')) buycontest(character, c);
    }
  }

  if (character.getsatexam() === tomorrow && !character.issatcheatpurchased()) {
    if (await ask(character, '明天有SAT考试')) buysat(character);
  }

  if (character.gettoeflexam() === tomorrow && !character.istoeflcheatpurchased()) {
    if (await ask(character, '明天有托福考试')) buytoefl(character);
  }
}

export async function ask(character, exam) {
  main.print(exam + '，是否要买题作弊？(Y/N)');
  const read = await main.input.nextLine();
  if (read === 'Y') return true;
  main.print('是否考虑以后作弊？(Y/N)');
  const read2 = await main.input.nextLine();
  if (read2 === 'N') {
    character.setcheatbanned(true);
    main.print('以后不再询问作弊。');
  }
  return false;
}

export function buycontest(character, c) {
  const diff = Math.trunc(c.difficulty);
  character.setMoney(character.getMoney() - diff);
  character.setCheatcount(character.getCheatcount() + 1);
  const loss = diff + character.getCheatcount() * 2;
  character.setIntegrity(character.getIntegrity() - loss);
  c.cheatbought = true;
  main.print('你买了' + c.name + '的题：金钱-' + diff + '，学术诚信-' + loss + '。');
}

export function buysat(character) {
  const cost = 5 + Math.trunc(random() * 6);
  character.setMoney(character.getMoney() - cost);
  character.setCheatcount(character.getCheatcount() + 1);
  character.setsatcheatpurchased(true);
  const exam = character.getsatexam();
  character.setsatcheatday(mainline.adddays(mainline.dateyear(exam), mainline.datemonth(exam), mainline.dateday(exam), 2));
  main.print('你买了SAT的题：金钱-' + cost + '。');
}

export function buytoefl(character) {
  const cost = 5 + Math.trunc(random() * 6);
  character.setMoney(character.getMoney() - cost);
  character.setCheatcount(character.getCheatcount() + 1);
  character.settoeflcheatpurchased(true);
  const exam = character.gettoeflexam();
  character.settoeflcheatday(mainline.adddays(mainline.dateyear(exam), mainline.datemonth(exam), mainline.dateday(exam), 2));
  main.print('你买了托福的题：金钱-' + cost + '。');
}

export function checkcaught(character) {
  const today = main.year * 10000 + main.month * 100 + main.day;

  if (character.getsatcheatday() !== 0 && today === character.getsatcheatday()) {
    if (random() < 1.0 / 30.0) {
      character.setcheatcaught(true);
      main.print('你的SAT作弊行为被发现了。');
    } else {
      character.setIntegrity(character.getIntegrity() - 15);
      main.print('你的SAT作弊没有被发现，但你的学术诚信-15。');
    }
    character.setsatcheatday(0);
  }

  if (character.gettoeflcheatday() !== 0 && today === character.gettoeflcheatday()) {
    if (random() < 1.0 / 30.0) {
      character.setcheatcaught(true);
      main.print('你的托福作弊行为被发现了。');
    } else {
      character.setIntegrity(character.getIntegrity() - 15);
      main.print('你的托福作弊没有被发现，但你的学术诚信-15。');
    }
    character.settoeflcheatday(0);
  }
}
