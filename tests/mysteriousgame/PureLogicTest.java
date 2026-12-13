package mysteriousgame;

import java.lang.reflect.Field;

import mysteriousgame.core.CalendarMath;
import mysteriousgame.core.SoftField;
import mysteriousgame.systems.AdmissionsSystem;
import mysteriousgame.systems.ContestSystem;
import mysteriousgame.systems.ResearchCatalog;
import mysteriousgame.systems.ResearchProgress;
import mysteriousgame.ui.GameUI;

/**
 * 纯函数与目录数据的回归测试：不启动主循环，不读档。
 *
 * <pre>
 * javac -encoding UTF-8 -cp build -d %TEMP%\mg_pure tests\mysteriousgame\PureLogicTest.java
 * java -cp "build;%TEMP%\mg_pure" mysteriousgame.PureLogicTest
 * </pre>
 */
public class PureLogicTest {

    static int fail = 0;

    static void check(boolean b, String message) {
        if (b) {
            System.out.println("ok: " + message);
        } else {
            System.out.println("FAIL: " + message);
            fail++;
        }
    }

    public static void main(String[] args) throws Exception {
        testCalendar();
        testScores();
        testQuality();
        testCatalogs();
        testSoftField();
        check(new GameUI.SkipException().targetDate == 0, "SkipException() 的 targetDate 为 0");
        check(new GameUI.SkipException(20260911).targetDate == 20260911, "SkipException(int) 保留目标日期");
        System.out.println(fail == 0 ? "ALL PASS" : ("FAILURES=" + fail));
        if (fail != 0) {
            System.exit(1);
        }
    }

    static void testSoftField() {
        player p = new player("soft");
        double a = SoftField.activation(p, "daily");
        check(a >= 0 && a <= 1, "SoftField activation 在 0..1");
        check(SoftField.modulateDelta(10, p, "daily") == 10, "SoftField modulateDelta 恒等");
        check(SoftField.modulateProb(0.2, p, "trigger") == 0.2, "SoftField modulateProb 恒等");
        check(SoftField.modulateScore(20, p, "contest") == 20, "SoftField modulateScore 恒等");
        check(SoftField.tensionLabel(0.2).equals("沉滞"), "tensionLabel 沉滞");
        check(SoftField.tensionLabel(0.9).equals("沸腾"), "tensionLabel 沸腾");
    }

    static void testCalendar() {
        check(CalendarMath.adddays(2025, 9, 1, 0) == 20250901, "adddays 0 天停在当天");
        check(CalendarMath.adddays(2025, 9, 1, 1) == 20250902, "adddays 跨过 9 月 1 日");
        check(CalendarMath.adddays(2025, 9, 30, 1) == 20251001, "adddays 跨月");
        check(CalendarMath.adddays(2025, 12, 31, 1) == 20260101, "adddays 跨年");
        check(CalendarMath.adddays(2026, 2, 28, 1) == 20260301, "2 月固定 28 天");
        check(CalendarMath.adddays(2026, 9, 1, 10) == 20260911, "2026-09-01 再过 10 天");
        check(CalendarMath.weekday(2025, 9, 1) == 0, "2025-09-01 是星期一");
        check(CalendarMath.weekday(2025, 9, 7) == 6, "2025-09-07 是星期日");
        check(CalendarMath.weekdayname(0).equals("星期一"), "weekdayname(0)");
        check(CalendarMath.weekdayname(6).equals("星期日"), "weekdayname(6)");
        check(CalendarMath.minusmonth(2026, 1, 10) == 20251210, "minusmonth 跨年");
        check(CalendarMath.dateyear(20260911) == 2026
                && CalendarMath.datemonth(20260911) == 9
                && CalendarMath.dateday(20260911) == 11, "日期拆分");
        check(CalendarMath.monthdays(2) == 28 && CalendarMath.monthdays(4) == 30
                && CalendarMath.monthdays(1) == 31, "monthdays");
        check(mainline.adddays(2026, 9, 1, 10) == CalendarMath.adddays(2026, 9, 1, 10),
                "mainline.adddays 与 CalendarMath 一致");
    }

    static void testScores() throws Exception {
        check(mainline.apscore(75) == 5 && mainline.apscore(74.9) == 4, "apscore 5 分线");
        check(mainline.apscore(65) == 4 && mainline.apscore(55) == 3
                && mainline.apscore(45) == 2 && mainline.apscore(44.9) == 1, "apscore 其余档");
        check(mainline.toeflscore(71) == 6.0 && mainline.toeflscore(70) == 5.5, "toeflscore 70 分界");
        check(mainline.toeflscore(61) == 5.5 && mainline.toeflscore(16) == 1.0
                && mainline.toeflscore(15) == 0.5, "toeflscore 低分段");

        player sat = new player("Sat");
        Field luck = player.class.getDeclaredField("luckiness");
        luck.setAccessible(true);
        luck.setInt(sat, 0);
        check(mainline.satscore(sat) == 550, "luckiness 为 0 时 satscore 由英语熟练度决定");

        player app = new player("Apply");
        app.setMajor("数学");
        app.setMajordifficulty(5);
        app.setSemesterGPA(10, 1, 4.0);
        app.setSemesterGPA(10, 2, 4.0);
        app.setSemesterGPA(11, 1, 5.0);
        app.setSemesterGPA(11, 2, 5.0);
        app.setsatscorevalue(1600);
        app.settoeflscorevalue(6.0);
        College college = new College("Test College", 2.0);
        college.setEssayquality(30);
        double expected = 18.4 + (55.0 / 150.0 * 20.0) + 20 + 15 + 15 + app.getLuckiness() * 0.1 - 35;
        double actual = mainline.applicationscore(app, college);
        check(Math.abs(actual - expected) < 1e-6, "applicationscore 等于各分项之和");
        check(mainline.apscorecomponent(app) == 0.0, "没有 AP 成绩时 apscorecomponent 为 0");
        check(mainline.breadthscore(app) == 0.0, "没有跨学科 AP 时 breadthscore 为 0");

        contest won = new contest("AMC12", "数学", 4, 11, false, "none", "");
        won.award = "金";
        app.getContests().add(won);
        check(mainline.contestscore(app) == 7.0, "数学专业的金牌竞赛记 7 分");
    }

    static void testQuality() {
        player p = new player("Research");
        researchproject project = new researchproject("数学", "主题", 4.0, 20, 4.0, 4.0, "完成一份项目论文", "项目");
        check(ResearchProgress.calcQuality(p, project) == 35, "calcQuality 在默认熟练度下为 35");
    }

    static void testCatalogs() {
        check(AdmissionsSystem.collegenames.length == 30, "学校目录 30 所");
        check("Harvard".equals(AdmissionsSystem.collegenames[0]), "第一所学校是 Harvard");
        check("University of Oregon".equals(AdmissionsSystem.collegenames[29]), "最后一所学校");
        check(AdmissionsSystem.collegedifficulty[1] == 0.0, "MIT 表内难度为 0");
        check(AdmissionsSystem.collegedifficulty[22] == 4.5, "Cambridge 难度为 4.5");
        check(AdmissionsSystem.majornames.length == 9 && "工程".equals(AdmissionsSystem.majornames[0]), "专业目录");
        check(AdmissionsSystem.majordifficulties[0] == 5, "工程专业难度");
        check(ContestSystem.contestdefs.length == 18, "竞赛定义 18 条");
        check("BPhO".equals(ContestSystem.contestdefs[0].name)
                && "award".equals(ContestSystem.contestdefs[0].condition), "BPhO 定义");
        check("USACO".equals(ContestSystem.contestdefs[14].name) && ContestSystem.contestdefs[14].month == 0,
                "USACO 不固定月份");
        check(ContestSystem.contestdefs[15].team, "IEO 为组队竞赛");
        check(ResearchCatalog.researchtopics.size() == 33, "科研主题 33 条");
        check("中英网络流行语的翻译与校园接受度调查".equals(ResearchCatalog.researchtopics.get(0).name),
                "第一条科研主题");
        check(mainline.collegenames == AdmissionsSystem.collegenames, "mainline 学校表与 AdmissionsSystem 是同一份");
        check(research.researchtopics == ResearchCatalog.researchtopics, "research.researchtopics 与目录是同一份");
    }
}
