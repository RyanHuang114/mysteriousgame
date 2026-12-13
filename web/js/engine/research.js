/* 科研门面。实现在 ResearchCatalog / ResearchProgress / ResearchSubmissionPipeline。 */

export {
  researchtopics,
  journalsFor,
  researchsubject,
  topicsfor,
  ispaperonly,
  formatdiff,
} from './systems/researchCatalog.js';

export {
  daily,
  scan,
  offer,
  dailyproject,
  complete,
  calcQuality,
  stagename,
  literatureinc,
  datainc,
  analysisinc,
  clamp,
  subjectskill,
  incooldown,
} from './systems/researchProgress.js';

export {
  offerSubmissions,
  startKT,
  startISEF,
  startJournal,
  chooseJournal,
  deskScore,
  journalRejectChoice,
  checkevents,
  processKT,
  scheduleKTSemifinal,
  processISEF,
  processJournal,
  nextSunday,
  secondSundayAfter,
} from './systems/researchSubmissionPipeline.js';
