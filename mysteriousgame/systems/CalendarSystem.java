package mysteriousgame.systems;

import java.util.ArrayList;
import java.util.Collections;

import mysteriousgame.College;
import mysteriousgame.contest;
import mysteriousgame.journal;
import mysteriousgame.player;
import mysteriousgame.researchcooldown;
import mysteriousgame.researchproject;
import mysteriousgame.researchsubmission;
import mysteriousgame.researchtopic;
import mysteriousgame.utils;
import mysteriousgame.core.CalendarMath;
import mysteriousgame.core.GameIO;
import mysteriousgame.core.GameSession;

/**
 * CalendarSystem：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class CalendarSystem {

    private CalendarSystem() {
    }


    /* 期中/期末持续3个上学日，第4天出分；周末跳过、不计入 */
    public static boolean isexamday(){
        if(GameSession.grade>=12){
            return false;
        }
        int m=GameSession.month;
        int d=GameSession.day;
        return (m==11 && (d==25 || d==26 || d==27))
            || (m==3 && (d==5 || d==6 || d==9))
            || (m==1 && (d==14 || d==15 || d==16))
            || (m==6 && (d==19 || d==22 || d==23));
    }


    public static boolean isexamresultday(){
        if(GameSession.grade>=12){
            return false;
        }
        int m=GameSession.month;
        int d=GameSession.day;
        return (m==11 && d==28) || (m==3 && d==10) || (m==1 && d==19) || (m==6 && d==24);
    }


    public static boolean isexamperiod(){
        return isexamday() || isexamresultday();
    }


    public static ArrayList<String> findevents(player character, int month, int day){
        ArrayList<String> events= new ArrayList<String>();
        if(GameSession.grade>=12){
            return events;
        }
        if(isexamday()){
            events.add((month==11 || month==3) ? "期中考试" : "期末考试");
        }
        else if(isexamresultday()){
            events.add((month==11 || month==3) ? "期中出分" : "期末出分");
        }
        else if(issat()){
            events.add("SAT(stupid american test)");
        }
        else if(month==12 && day==1){
            events.add("AP报名");
        }
        else if(month==7 && day==3){
            events.add("AP出分");
        }

        return events;
    }


    public static boolean issat(){
        /*sat逻辑没写完 */
        return false;
    }


    /*上学日：周末、寒暑假（上学期期末1/18到下学期开始2/15；6/23到9/1）、12年级都不上课 */
    public static boolean isschoolday(){
        if(GameSession.grade>=12){
            return false;
        }
        if(CalendarMath.weekday(GameSession.year, GameSession.month, GameSession.day)>=5){
            return false;
        }
        int m=GameSession.month;
        int d=GameSession.day;
        if(m>=9){
            return true;
        }
        if(m==1){
            return d<=18;
        }
        if(m==2){
            return d>=15;
        }
        if(m>=3 && m<=5){
            return true;
        }
        if(m==6){
            return d<=23;
        }
        return false;
    }


    /*是否寒暑假：1/19~2/14，6/24~8/31 */
    public static boolean isvacation(){
        int m=GameSession.month;
        int d=GameSession.day;
        if((m==1 && d>=19) || (m==2 && d<=14)){
            return true;
        }
        if(m==7 || m==8 || (m==6 && d>=24)){
            return true;
        }
        return false;
    }


    /*按日期重算年级和学期，供skip跳转使用 */
    public static void skipsetdate(int y, int m, int d){
        GameSession.year=y;
        GameSession.month=m;
        GameSession.day=d;
        int academicstart=(m>=9)?y:y-1;
        GameSession.grade=10+(academicstart-2025);
        if(m>=9 || m==1 || (m==2 && d<15)){
            GameSession.semester=1;
        }
        else{
            GameSession.semester=2;
        }
    }


    /*skip：假期跳到新学期；申请季跳到下一个结果结算日 */
    public static void skip(player character){
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
        if(character.isapplydone()){
            skipsetdate(2028, 6, 1);
            return;
        }
        if(!character.isapplied() && today>=20270801){
            skipsetdate(2027, 8, 1);
            return;
        }
        if(character.isapplied() && !character.isapplydone()){
            College ed=null;
            College ea=null;
            int eaday=99;
            for(int i=0; i<character.getColleges().size(); i++){
                College c=character.getColleges().get(i);
                if(!c.getResult().equals("pending")){
                    continue;
                }
                if(c.getRound().equals("ED")){
                    ed=c;
                }
                else if(c.getRound().equals("EA")){
                    if(c.getResultday()<eaday){
                        eaday=c.getResultday();
                        ea=c;
                    }
                }
            }
            if(ed!=null){
                int d=ed.getResultday();
                if(GameSession.year==2027 && GameSession.month==12 && GameSession.day>=1 && GameSession.day<=15 && d<GameSession.day){
                    d=GameSession.day;
                }
                if(today>20271215){
                    d=15;
                }
                skipsetdate(2027, 12, d);
                return;
            }
            if(ea!=null){
                int d=eaday;
                if(GameSession.year==2027 && GameSession.month==12 && GameSession.day>=1 && GameSession.day<=15 && d<GameSession.day){
                    d=GameSession.day;
                }
                if(today>20271215){
                    d=15;
                }
                skipsetdate(2027, 12, d);
                return;
            }
            if(!character.isrdphase()){
                GameIO.print("申请季结束了，你紧张而焦虑地等待着结果");
                GameIO.print("3个月后，RD结果公布了");
                GameSession.year=2028;
                GameSession.month=4;
                GameSession.day=1+(int)(Math.random()*30);
                GameSession.grade=12;
                GameSession.semester=2;
                character.setrdphase(true);
                return;
            }
            int nd=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 1);
            skipsetdate(CalendarMath.dateyear(nd), CalendarMath.datemonth(nd), CalendarMath.dateday(nd));
            return;
        }
        if(isvacation()){
            int ty=GameSession.year;
            int tm;
            int td;
            if(GameSession.month==1 || GameSession.month==2){
                tm=2;
                td=15;
            }
            else{
                tm=9;
                td=1;
            }
            int dest=ty*10000+tm*100+td;
            if(today<20270801 && dest>20270801){
                skipsetdate(2027, 8, 1);
            }
            else{
                skipsetdate(ty, tm, td);
            }
            return;
        }
        skipsetdate(2027, 8, 1);
    }


    public static void schedule(int semester){
        if(semester==1){
            GameIO.print("期中考试：11月25日、26日、27日（11月28日出分）");
            GameIO.print("期末考试：1月14日、15日、16日（1月19日出分）");
            GameIO.newline();
        } else {
            GameIO.print("期中考试：3月5日、6日、9日（3月10日出分）");
            GameIO.print("期末考试：6月19日、22日、23日（6月24日出分）");
            GameIO.newline();
        }
    }

    /* 纯日期计算的薄包装，实现在 CalendarMath。 */
    public static int datenum(int y, int m, int d) {
        return CalendarMath.datenum(y, m, d);
    }
    public static int weekday(int y, int m, int d) {
        return CalendarMath.weekday(y, m, d);
    }
    public static String weekdayname(int w) {
        return CalendarMath.weekdayname(w);
    }
    public static int adddays(int y, int m, int d, int n) {
        return CalendarMath.adddays(y, m, d, n);
    }
    public static int minusmonth(int y, int m, int d) {
        return CalendarMath.minusmonth(y, m, d);
    }
    public static int dateyear(int date) {
        return CalendarMath.dateyear(date);
    }
    public static int datemonth(int date) {
        return CalendarMath.datemonth(date);
    }
    public static int dateday(int date) {
        return CalendarMath.dateday(date);
    }
    public static int monthdays(int m) {
        return CalendarMath.monthdays(m);
    }

}
