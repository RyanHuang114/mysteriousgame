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
 * StandardizedSystem：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class StandardizedSystem {

    private StandardizedSystem() {
    }


    /*托福分数：英语熟练度>70为6.0，之后每5点降0.5（在上调15分的基础上再整体下调5分） */
    public static double toeflscore(double exp){
        if(exp>70){
            return 6.0;
        }
        else if(exp>60){
            return 5.5;
        }
        else if(exp>55){
            return 5.0;
        }
        else if(exp>50){
            return 4.5;
        }
        else if(exp>45){
            return 4.0;
        }
        else if(exp>40){
            return 3.5;
        }
        else if(exp>35){
            return 3.0;
        }
        else if(exp>30){
            return 2.5;
        }
        else if(exp>25){
            return 2.0;
        }
        else if(exp>20){
            return 1.5;
        }
        else if(exp>15){
            return 1.0;
        }
        else{
            return 0.5;
        }
    }


    /*SAT分数：英语熟练度/5*100+50+luckiness随机加成，四舍五入到十位，上限1600、下限400 */
    public static int satscore(player character){
        double base=character.getSubjectexp(0)/5.0*100+50;
        int bonus=(int)(character.getLuckiness()*Math.random());
        int score=(int)(Math.round((base+bonus*5)/10.0)*10);
        if(score>1600){
            score=1600;
        }
        if(score<400){
            score=400;
        }
        return score;
    }


    /*SAT考试日期：2025年9月~2027年12月 */
    public static int[] satdates={20250913, 20251004, 20251108, 20251206,
        20260314, 20260502, 20260606, 20260822, 20260912, 20261003, 20261107, 20261205,
        20270306, 20270501, 20270605, 20270828, 20270918, 20271009, 20271106, 20271204};


    public static void sat(player character){
        /*考试前一个月触发报考提示*/
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
        for(int i=0; i<satdates.length; i++){
            int date=satdates[i];
            int reg=CalendarMath.minusmonth(CalendarMath.dateyear(date), CalendarMath.datemonth(date), CalendarMath.dateday(date));
            if(today==reg){
                GameIO.print(CalendarMath.datemonth(date)+"月"+CalendarMath.dateday(date)+"日有SAT考试，你是否要报考？(Y/N)");
                String read=GameIO.getInput().nextLine();
                if(read.equals("Y")){
                    character.setsatexam(date);
                    character.setsatscoreday(CalendarMath.adddays(CalendarMath.dateyear(date), CalendarMath.datemonth(date), CalendarMath.dateday(date), 14));
                    GameIO.print("你报名了"+CalendarMath.datemonth(date)+"月"+CalendarMath.dateday(date)+"日的SAT考试");
                }
            }
        }
    }


    public static void toefl(player character){
        /*每周一询问是否参加本周六的考试*/
        int exam=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 5);
        GameIO.print("本周六（"+CalendarMath.datemonth(exam)+"月"+CalendarMath.dateday(exam)+"日）有托福考试，你是否要参加？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(read.equals("Y")){
            character.settoeflexam(exam);
            character.settoeflscoreday(CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 8));
            GameIO.print("你报名了本周六的托福考试");
        }
    }


    public static void toeflpractice(player character){
        int left=CalendarMath.datenum(CalendarMath.dateyear(character.gettoeflexam()), CalendarMath.datemonth(character.gettoeflexam()), CalendarMath.dateday(character.gettoeflexam()))
                -CalendarMath.datenum(GameSession.year, GameSession.month, GameSession.day);
        GameIO.print("距离托福考试还有"+left+"天，是否练习？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(read.equals("Y")){
            character.setEnergy(character.getEnergy()-3);
            AcademicsSystem.settlesubjectexp(character, 0, 3);
            GameIO.print("你练习了托福：精力-3，英语熟练度+3");
        }
    }


    public static void satpractice(player character){
        int left=CalendarMath.datenum(CalendarMath.dateyear(character.getsatexam()), CalendarMath.datemonth(character.getsatexam()), CalendarMath.dateday(character.getsatexam()))
                -CalendarMath.datenum(GameSession.year, GameSession.month, GameSession.day);
        GameIO.print("距离SAT考试还有"+left+"天，是否练习？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(read.equals("Y")){
            character.setEnergy(character.getEnergy()-3);
            AcademicsSystem.settlesubjectexp(character, 0, 3);
            GameIO.print("你练习了SAT：精力-3，英语熟练度+3");
        }
    }


    public static void toeflresult(player character){
        double score;
        if(character.istoeflcheatpurchased()){
            score=6.0;
            character.settoeflcheatpurchased(false);
            GameIO.print("托福出分了，你靠买题考了："+score);
        }
        else{
            score=toeflscore(character.getSubjectexp(0));
            GameIO.print("托福出分了，你的托福成绩是："+score);
        }
        character.settoeflscorevalue(score);
        character.settoeflexam(0);
        character.settoeflscoreday(0);
        GameIO.print("你是否考虑再次报考托福？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(read.equals("N")){
            character.settoeflbanned(true);
            GameIO.print("你决定不再报考托福了");
        }
    }


    public static void satresult(player character){
        int score;
        if(character.issatcheatpurchased()){
            score=1550+((int)(Math.random()*6))*10;
            character.setsatcheatpurchased(false);
            GameIO.print("SAT出分了，你靠买题考了："+score);
        }
        else{
            score=satscore(character);
            GameIO.print("SAT出分了，你的SAT成绩是："+score);
        }
        character.setsatscorevalue(score);
        character.setsatexam(0);
        character.setsatscoreday(0);
        GameIO.print("你是否考虑再次报考SAT？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(read.equals("N")){
            character.setsatbanned(true);
            GameIO.print("你决定不再报考SAT了");
        }
    }

}
