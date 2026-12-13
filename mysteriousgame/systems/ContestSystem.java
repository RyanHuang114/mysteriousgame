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
 * ContestSystem：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class ContestSystem {

    private ContestSystem() {
    }



    /* ==================== 竞赛 ==================== */
    /* 竞赛定义：名称、学科、难度、月份（0=每学年随机一天）、是否组队、触发条件 */
    public static contest[] contestdefs={
        new contest("BPhO","物理",5,11,false,"award","SPC"),
        new contest("Physics Bowl","物理",4,3,false,"none",""),
        new contest("SPC","物理",2,2,false,"none",""),
        new contest("CCO","化学",5,9,false,"award","CCC"),
        new contest("UKChO","化学",3,1,false,"none",""),
        new contest("CCC","化学",2,4,false,"none",""),
        new contest("BBO","生物",4,4,false,"none",""),
        new contest("USABO","生物",4,9,false,"none",""),
        new contest("AMC10","数学",3,11,false,"grade10",""),
        new contest("AMC12","数学",4,11,false,"none",""),
        new contest("AIME","数学",5,4,false,"amcgold",""),
        new contest("HMMT","数学",7,1,false,"none",""),
        new contest("BMT","数学",7,10,false,"none",""),
        new contest("PUMAC","数学",10,1,false,"none",""),
        new contest("USACO","计算机",5,0,false,"none",""),
        new contest("IEO","经济",5,0,true,"team",""),
        new contest("HIMCM","数学建模",5,11,true,"team",""),
        new contest("IMMC","数学建模",4,2,true,"team","")
    };



    /* 生成整局竞赛日程：标月份的每年一次（到11年级结束），没标月份的每学年一次 */
    public static ArrayList<contest> makeContestSchedule(){
        ArrayList<contest> list=new ArrayList<contest>();
        java.util.Random rnd=new java.util.Random();
        for(int i=0; i<contestdefs.length; i++){
            contest def=contestdefs[i];
            /* 组队竞赛暂时不触发 */
            if(def.team){
                continue;
            }
            if(def.month>0){
                for(int y=2025; y<=2027; y++){
                    int exam=randomday(rnd, y, def.month);
                    if(exam<20250901 || exam>20270831){
                        continue;
                    }
                    contest c=def.copy();
                    c.year=y;
                    c.examdate=exam;
                    c.regdate=onemonthbefore(exam);
                    c.resultdate=addmonthhalf(exam);
                    list.add(c);
                }
            }
            else{
                for(int start=2025; start<=2026; start++){
                    int exam=randomacademic(rnd, start);
                    contest c=def.copy();
                    c.year=start;
                    c.examdate=exam;
                    c.regdate=onemonthbefore(exam);
                    c.resultdate=addmonthhalf(exam);
                    list.add(c);
                }
            }
        }
        return list;
    }


    private static int randomday(java.util.Random rnd, int y, int m){
        return y*10000+m*100+(1+rnd.nextInt(CalendarMath.monthdays(m)));
    }


    /* 没标月份的竞赛：在 10月1日~次年5月31日 内随机一天，保证每个学年一次 */
    private static int randomacademic(java.util.Random rnd, int start){
        int[] months={10, 11, 12, 1, 2, 3, 4, 5};
        int m=months[rnd.nextInt(months.length)];
        int y=(m>=10)?start:start+1;
        return randomday(rnd, y, m);
    }


    /* 考试日前一个月，日期超出目标月天数时取月底 */
    private static int onemonthbefore(int date){
        int y=CalendarMath.dateyear(date);
        int m=CalendarMath.datemonth(date);
        int d=CalendarMath.dateday(date);
        int pm=m-1;
        int py=y;
        if(pm==0){
            pm=12;
            py--;
        }
        if(d>CalendarMath.monthdays(pm)){
            d=CalendarMath.monthdays(pm);
        }
        return py*10000+pm*100+d;
    }


    /* 考试日之后1.5个月：先加一个月（按月底截断），再加15天 */
    private static int addmonthhalf(int date){
        int y=CalendarMath.dateyear(date);
        int m=CalendarMath.datemonth(date);
        int d=CalendarMath.dateday(date);
        int nm=m+1;
        int ny=y;
        if(nm==13){
            nm=1;
            ny++;
        }
        if(d>CalendarMath.monthdays(nm)){
            d=CalendarMath.monthdays(nm);
        }
        int first=ny*10000+nm*100+d;
        return CalendarMath.adddays(CalendarMath.dateyear(first), CalendarMath.datemonth(first), CalendarMath.dateday(first), 15);
    }


    private static String datestr(int date){
        return CalendarMath.dateyear(date)+"年"+CalendarMath.datemonth(date)+"月"+CalendarMath.dateday(date)+"日";
    }



    /* 每日竞赛流程：报名提醒（考试前一个月）→考试日自动参加→结果日公布 */
    public static void contestevent(player character){
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
        ArrayList<contest> list=character.getContests();
        for(int i=0; i<list.size(); i++){
            contest c=list.get(i);
            if(c.state.equals("scheduled") && today==c.regdate && c.regdate>=20250901){
                if(!contestcondition(character, c)){
                    c.state="unavailable";
                    continue;
                }
                GameIO.print("竞赛报名："+c.name+"（"+c.subject+"，难度"+AdmissionsSystem.formatdiff(c.difficulty)+"）");
                GameIO.print("考试日期："+datestr(c.examdate)+"；结果公布："+datestr(c.resultdate));
                GameIO.print("是否报名？(Y/N)");
                String read=GameIO.getInput().nextLine();
                if(read.equals("Y")){
                    c.state="registered";
                    GameIO.print("报名成功。");
                }
                else{
                    c.state="declined";
                    GameIO.print("已放弃本次竞赛。");
                }
            }
            else if(c.state.equals("registered") && today==c.examdate){
                c.award=contestresult(character, c);
                c.state="waiting";
                GameIO.print("今天参加了"+c.name+"考试。");
                GameIO.print("考试结束，结果将于"+datestr(c.resultdate)+"公布。");
            }
            else if(c.state.equals("waiting") && today==c.resultdate){
                c.state="done";
                character.addContest(c.name+"（"+CalendarMath.dateyear(c.examdate)+"）："+c.award);
                GameIO.print("竞赛结果公布："+c.name+"："+c.award);
            }
        }
    }



    /* 特殊触发条件：none/team/grade10/award/amcgold */
    static boolean contestcondition(player character, contest c){
        if(c.condition.equals("none")){
            return true;
        }
        if(c.condition.equals("team")){
            return true; /* classmates 还没做，先默认组队成功 */
        }
        if(c.condition.equals("grade10")){
            return GameSession.grade==10;
        }
        if(c.condition.equals("award")){
            return hasaward(character, c.conditionparam);
        }
        if(c.condition.equals("amcgold")){
            return hasgold(character, "AMC10") || hasgold(character, "AMC12");
        }
        return true;
    }


    /* 任意年份的某竞赛有奖（超金/金/银/铜） */
    static boolean hasaward(player character, String name){
        ArrayList<String> list=character.getContestlist();
        for(int i=0; i<list.size(); i++){
            String s=list.get(i);
            if(s!=null && s.startsWith(name+"（") && s.contains("）：")){
                String award=s.substring(s.indexOf("）：")+2);
                if(!award.equals("无奖项")){
                    return true;
                }
            }
        }
        return false;
    }


    /* 任意年份的某竞赛金/超金 */
    static boolean hasgold(player character, String name){
        ArrayList<String> list=character.getContestlist();
        for(int i=0; i<list.size(); i++){
            String s=list.get(i);
            if(s!=null && s.startsWith(name+"（") && s.contains("）：")){
                String award=s.substring(s.indexOf("）：")+2);
                if(award.equals("金") || award.equals("超金")){
                    return true;
                }
            }
        }
        return false;
    }


    static boolean hasaward(player character, String name, int year){
        String prefix=name+"（"+year+"）：";
        ArrayList<String> list=character.getContestlist();
        for(int i=0; i<list.size(); i++){
            String s=list.get(i);
            if(s!=null && s.startsWith(prefix)){
                return !s.substring(prefix.length()).equals("无奖项");
            }
        }
        return false;
    }


    static boolean hasgold(player character, String name, int year){
        String prefix=name+"（"+year+"）：";
        ArrayList<String> list=character.getContestlist();
        for(int i=0; i<list.size(); i++){
            String s=list.get(i);
            if(s!=null && s.startsWith(prefix)){
                String award=s.substring(prefix.length());
                return award.equals("金") || award.equals("超金");
            }
        }
        return false;
    }



    /* 对应学科熟练度：计算机/经济使用基础学科下标10/11 */
    static double contestskill(player character, String subject){
        subject=AcademicsSystem.aliassubject(subject);
        if(subject.equals("物理")){
            return character.getSubjectexp(2);
        }
        if(subject.equals("化学")){
            return character.getSubjectexp(3);
        }
        if(subject.equals("生物")){
            return character.getSubjectexp(4);
        }
        if(subject.equals("数学") || subject.equals("数学建模")){
            return character.getSubjectexp(1);
        }
        if(subject.equals("英语")){
            return character.getSubjectexp(0);
        }
        if(subject.equals("计算机")){
            return character.getSubjectexp(10);
        }
        if(subject.equals("经济")){
            return character.getSubjectexp(11);
        }
        return 25.0;
    }



    /* 结果：组队=0.6熟练度+0.3人际关系+0.1教师信任；再加运气/正态随机/难度 */
    static String contestresult(player character, contest c){
        /* 买题作弊：竞赛直接随机金/超金 */
        if(c.cheatbought){
            return (Math.random()<0.5) ? "金" : "超金";
        }
        double skill=contestskill(character, c.subject);
        double power;
        if(c.team){
            power=0.6*skill + 0.3*character.getSocialexp() + 0.1*character.getTeachercred();
        }
        else{
            power=skill;
        }
        double score=power + (character.getLuckiness()-50)*0.2 + utils.normal_clt(0,8,6) - c.difficulty*5;
        if(score>=40){
            return "超金";
        }
        if(score>=25){
            return "金";
        }
        if(score>=10){
            return "银";
        }
        if(score>=-5){
            return "铜";
        }
        return "无奖项";
    }

    static {
        Catalogs.overlayContests();
    }

}
