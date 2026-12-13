package mysteriousgame;

import java.util.ArrayList;

import mysteriousgame.systems.AcademicsSystem;
import mysteriousgame.systems.AdmissionsSystem;
import mysteriousgame.systems.CalendarSystem;
import mysteriousgame.systems.ContestSystem;
import mysteriousgame.systems.StandardizedSystem;

/**
 * 主线门面。方法体在 mysteriousgame.systems，这里只转发，原调用点不用改。
 */
public class mainline {

    public static String[] lessongame = AcademicsSystem.lessongame;
    public static double[] apvalue = AcademicsSystem.apvalue;
    public static double[] preapvalue = AcademicsSystem.preapvalue;
    public static double[] hvalue = AcademicsSystem.hvalue;
    public static double[] standardvalue = AcademicsSystem.standardvalue;
    public static int[] satdates = StandardizedSystem.satdates;
    public static String[] collegenames = AdmissionsSystem.collegenames;
    public static double[] collegedifficulty = AdmissionsSystem.collegedifficulty;
    public static String[] majornames = AdmissionsSystem.majornames;
    public static int[] majordifficulties = AdmissionsSystem.majordifficulties;
    public static contest[] contestdefs = ContestSystem.contestdefs;

    public static boolean isexamday() {
        return CalendarSystem.isexamday();
    }

    public static boolean isexamresultday() {
        return CalendarSystem.isexamresultday();
    }

    public static boolean isexamperiod() {
        return CalendarSystem.isexamperiod();
    }

    public static ArrayList<String> findevents(player character, int month, int day) {
        return CalendarSystem.findevents(character, month, day);
    }

    public static boolean issat() {
        return CalendarSystem.issat();
    }

    public static ArrayList<String> currentapcourses(player character) {
        return AcademicsSystem.currentapcourses(character);
    }

    public static void apregistration(player character) {
        AcademicsSystem.apregistration(character);
    }

    public static int apscore(double exp) {
        return AcademicsSystem.apscore(exp);
    }

    public static void apresults(player character) {
        AcademicsSystem.apresults(character);
    }

    public static void dailylesson(player character) {
        AcademicsSystem.dailylesson(character);
    }

    public static String aliassubject(String subject) {
        return AcademicsSystem.aliassubject(subject);
    }

    public static int subjectindex(player character, String course) {
        return AcademicsSystem.subjectindex(character, course);
    }

    public static void settlesubjectexp(player character, int idx, double value) {
        AcademicsSystem.settlesubjectexp(character, idx, value);
    }

    public static int dailyenergy(int live) {
        return AcademicsSystem.dailyenergy(live);
    }

    public static void beginEnergyDay() {
        AcademicsSystem.beginEnergyDay();
    }

    public static void spendEnergy(player character, int cost) {
        AcademicsSystem.spendEnergy(character, cost);
    }

    public static void energysettle(player character) {
        AcademicsSystem.energysettle(character);
    }

    public static void suddendeath(player character) {
        AcademicsSystem.suddendeath(character);
    }

    public static void PE(player character) {
        AcademicsSystem.PE(character);
    }

    public static void midtermday(player character) {
        AcademicsSystem.midtermday(character);
    }

    public static void finalday(player character) {
        AcademicsSystem.finalday(character);
    }

    public static void midterm(player character) {
        AcademicsSystem.midterm(character);
    }

    public static void finalexam(player character) {
        AcademicsSystem.finalexam(character);
    }

    public static void examresult(player character, boolean isfinal) {
        AcademicsSystem.examresult(character, isfinal);
    }

    public static String subjectgrade(double exp) {
        return AcademicsSystem.subjectgrade(exp);
    }

    public static int gradeindex(String grade) {
        return AcademicsSystem.gradeindex(grade);
    }

    public static double gradevalue(String course, String grade) {
        return AcademicsSystem.gradevalue(course, grade);
    }

    public static int datenum(int y, int m, int d) {
        return CalendarSystem.datenum(y, m, d);
    }

    public static int weekday(int y, int m, int d) {
        return CalendarSystem.weekday(y, m, d);
    }

    public static String weekdayname(int w) {
        return CalendarSystem.weekdayname(w);
    }

    public static boolean isschoolday() {
        return CalendarSystem.isschoolday();
    }

    public static int adddays(int y, int m, int d, int n) {
        return CalendarSystem.adddays(y, m, d, n);
    }

    public static int minusmonth(int y, int m, int d) {
        return CalendarSystem.minusmonth(y, m, d);
    }

    public static int dateyear(int date) {
        return CalendarSystem.dateyear(date);
    }

    public static int datemonth(int date) {
        return CalendarSystem.datemonth(date);
    }

    public static int dateday(int date) {
        return CalendarSystem.dateday(date);
    }

    public static double toeflscore(double exp) {
        return StandardizedSystem.toeflscore(exp);
    }

    public static int satscore(player character) {
        return StandardizedSystem.satscore(character);
    }

    public static void sat(player character) {
        StandardizedSystem.sat(character);
    }

    public static void toefl(player character) {
        StandardizedSystem.toefl(character);
    }

    public static void toeflpractice(player character) {
        StandardizedSystem.toeflpractice(character);
    }

    public static void satpractice(player character) {
        StandardizedSystem.satpractice(character);
    }

    public static void toeflresult(player character) {
        StandardizedSystem.toeflresult(character);
    }

    public static void satresult(player character) {
        StandardizedSystem.satresult(character);
    }

    public static void examevents(player character) {
        AcademicsSystem.examevents(character);
    }

    public static void applycollege(player character) {
        AdmissionsSystem.applycollege(character);
    }

    public static double collegediff(int idx, player character) {
        return AdmissionsSystem.collegediff(idx, character);
    }

    public static String formatdiff(double d) {
        return AdmissionsSystem.formatdiff(d);
    }

    public static String joinlist(ArrayList<String> list) {
        return AdmissionsSystem.joinlist(list);
    }

    public static int readint(String prompt, int min, int max) {
        return AdmissionsSystem.readint(prompt, min, max);
    }

    public static void shufflelist(ArrayList<Integer> list) {
        AdmissionsSystem.shufflelist(list);
    }

    public static int readcollegelist(player character, String prompt, ArrayList<Integer> used, int max, String round) {
        return AdmissionsSystem.readcollegelist(character, prompt, used, max, round);
    }

    public static void applyseason(player character) {
        AdmissionsSystem.applyseason(character);
    }

    public static void applydaily(player character) {
        AdmissionsSystem.applydaily(character);
    }

    public static void polish(player character) {
        AdmissionsSystem.polish(character);
    }

    public static double apscorecomponent(player character) {
        return AdmissionsSystem.apscorecomponent(character);
    }

    public static double breadthscore(player character) {
        return AdmissionsSystem.breadthscore(character);
    }

    public static double contestscore(player character) {
        return AdmissionsSystem.contestscore(character);
    }

    public static double applicationscore(player character, College c) {
        return AdmissionsSystem.applicationscore(character, c);
    }

    public static void settleearly(player character, int day) {
        AdmissionsSystem.settleearly(character, day);
    }

    public static void earlyresult(player character, College c) {
        AdmissionsSystem.earlyresult(character, c);
    }

    public static void rdresult(player character) {
        AdmissionsSystem.rdresult(character);
    }

    public static void finishapply(player character) {
        AdmissionsSystem.finishapply(character);
    }

    public static boolean isvacation() {
        return CalendarSystem.isvacation();
    }

    public static void skipsetdate(int y, int m, int d) {
        CalendarSystem.skipsetdate(y, m, d);
    }

    public static void skip(player character) {
        CalendarSystem.skip(character);
    }

    public static void schedule(int semester) {
        CalendarSystem.schedule(semester);
    }

    public static void forget(player character) {
        AcademicsSystem.forget(character);
    }

    public static ArrayList<contest> makeContestSchedule() {
        return ContestSystem.makeContestSchedule();
    }

    public static void contestevent(player character) {
        ContestSystem.contestevent(character);
    }

}
