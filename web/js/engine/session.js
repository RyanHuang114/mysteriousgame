/* GameSession：一局游戏的可变会话状态。原先是 main 上的时钟和事件列表。 */

export const session = {
  year: 0,
  month: 0,
  day: 0,
  grade: 0,
  semester: 0,
  dailyeventlist: [],
  futureeventlist: [],
  futureeventtime: [],
  loadedgame: false,
  startskipdate: 0,
  currentplayer: null,
  /** UI climax requests jumping to ending settlement. */
  abortToResult: false,
  /** UI already printed findresult after climax; engine should skip duplicate. */
  uiPrintedResult: false,
};
