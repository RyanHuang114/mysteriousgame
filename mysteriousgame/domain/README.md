# player 子域

存档 v3 仍把玩家写成一层平铺 JSON。`savejson` 按 `player` 的非 transient 字段反射，字段名不能改，也不能把这些字段搬进嵌套对象，否则旧档读不回来。

下面五个类是绑在同一个 `player` 上的视图。`player` 里对应的引用是 `transient`，不参与存档。游戏逻辑可以继续直接调用 `player` 的原方法。

| 视图 | 仍留在 player 上的字段 |
| --- | --- |
| `VitalState` | `name`, `live`, `live_max`, `mood`, `mood_max`, `energy`, `money`, `luckiness`, `nationality`, `student_status`, `liveisdebuff`, `livedebuff_time`, `moodisdebuff`, `mooddebuff_time`, `suddendeath` |
| `AcademicsState` | `subjectlist`, `subjectexp`, `dailygain`, `subjectexpname`, `GPA`, `semestergpasum`, `semestergpacount`, `lastsemestergpa`, `lastexamgpa`, `gradecoursestart`, `apregistered`, `apscores`, `apdone`, `seriousweek`, `seriousweekend`, `pecount`, `toeflbanned`, `toeflexam`, `toeflscoreday`, `toeflscorevalue`, `satbanned`, `satexam`, `satscoreday`, `satscorevalue` |
| `AdmissionsState` | `applylist`, `applied`, `major`, `majordifficulty`, `colleges`, `edresultday`, `rdphase`, `applydone` |
| `ResearchState` | `researchexp`, `researchlist`, `researchprojects`, `researchsubmissions`, `pendingresearch`, `researchexcluded`, `researchstarted`, `researchcooldowns` |
| `IntegrityState` | `integrity`, `cheatcount`, `cheatbanned`, `cheatcaught`, `satcheatpurchased`, `satcheatday`, `toeflcheatpurchased`, `toeflcheatday` |

还直接放在 `player` 上、没有单独视图的：`socialexp`, `teachercred`, `achievementlist`, `lotterywon`, `contestlist`, `contests`, `clublist`, `otherlist`, `classmates`, `activitystates`。

入口：`player.vitals()`、`academics()`、`admissions()`、`researchState()`、`integrity()`。
