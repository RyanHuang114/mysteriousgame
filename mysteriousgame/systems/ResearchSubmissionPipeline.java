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
 * ResearchSubmissionPipeline：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class ResearchSubmissionPipeline {

    private ResearchSubmissionPipeline() {
    }



    /* 投稿选择：竞赛/期刊/两者；两者时先竞赛后期刊 */
    static void offerSubmissions(player character, researchproject p){
        GameIO.print("科研项目已完成。是否投稿科研竞赛/期刊？");
        GameIO.printOptions(new String[]{"1. 投稿竞赛", "2. 投稿期刊", "3. 竞赛和期刊都投", "0. 不投稿"});
        int choice=GameIO.getInput().nextInt(0, 3);
        if(choice==0){
            return;
        }
        boolean comp=choice==1 || choice==3;
        boolean journal=choice==2 || choice==3;
        if(comp){
            GameIO.print("请选择科研竞赛：");
            GameIO.printOptions(new String[]{"1. 丘成桐", "2. ISEF", "3. 两个都参加"});
            int c=GameIO.getInput().nextInt(1, 3);
            GameIO.print("你选择了科研竞赛投稿。");
            if(c==1 || c==3){
                startKT(character, p);
            }
            if(c==2 || c==3){
                startISEF(character, p);
            }
        }
        if(journal){
            startJournal(character, p);
        }
    }



    static void startKT(player character, researchproject p){
        researchsubmission s=new researchsubmission(p.name, p.subject, "丘成桐");
        s.quality=p.quality;
        character.getResearchsubmissions().add(s);
        GameIO.print("你报名了丘成桐科研竞赛。是否贿赂初赛评委？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(read.equals("Y")){
            s.bribe_prelim=true;
            character.setMoney(character.getMoney()-25);
            character.setIntegrity(character.getIntegrity()-20);
            GameIO.print("你贿赂了初赛评委，金钱-25，诚信-20。");
        }
        s.phase="KT_PRELIM";
        s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 30);
        GameIO.print("一个月后公布初赛结果。");
    }



    static void startISEF(player character, researchproject p){
        researchsubmission s=new researchsubmission(p.name, p.subject, "ISEF");
        s.quality=p.quality;
        character.getResearchsubmissions().add(s);
        GameIO.print("你把材料交给学校，等待学校审核后给予你学校推荐名额。");
        s.phase="ISEF_SCHOOL";
        s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 7);
    }



    static void startJournal(player character, researchproject p){
        researchsubmission s=new researchsubmission(p.name, p.subject, "期刊");
        s.quality=p.quality;
        character.getResearchsubmissions().add(s);
        chooseJournal(character, s);
        GameIO.print("投稿后一周内会进行初审。");
        s.phase="JOURNAL_DESK";
        s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 7);
        s.finaldate=s.nextdate;
    }



    static void chooseJournal(player character, researchsubmission s){
        ArrayList<journal> list=ResearchCatalog.journalsFor(s.subject);
        GameIO.print("选择期刊（JCR分区 / Impact Factor）：");
        String[] opts=new String[list.size()];
        for(int i=0; i<list.size(); i++){
            journal j=list.get(i);
            opts[i]=(i+1)+". "+j.name+"（JCR Q"+j.jcr+"，IF "+String.format("%.1f", j.impactfactor)+"）";
        }
        GameIO.printOptions(opts);
        int choice=GameIO.getInput().nextInt(1, list.size());
        journal j=list.get(choice-1);
        s.journal=j.name;
        s.jcr=j.jcr;
        s.impactfactor=j.impactfactor;
        GameIO.print("你选择了"+j.name+"（JCR Q"+j.jcr+"，IF "+String.format("%.1f", j.impactfactor)+"）。");
    }



    static double deskScore(player character, researchsubmission s){
        return s.quality*0.8 + 10.0 + character.getLuckiness()*0.05
                + (s.jcr-1)*10.0
                - Math.max(0.0, s.impactfactor-2.0)*3.0;
    }



    static void journalRejectChoice(player character, researchsubmission s){
        GameIO.print("初审被拒，请选择：");
        GameIO.printOptions(new String[]{"1. 重投其他期刊", "2. 打磨论文后重投", "3. 再也不投稿"});
        int choice=GameIO.getInput().nextInt(1, 3);
        if(choice==3){
            s.award="Desk Reject";
            s.done=true;
            GameIO.print("你决定不再投稿。");
            return;
        }
        if(choice==2){
            s.quality=Math.min(100, s.quality+5);
            GameIO.print("你打磨了论文，质量+5，当前质量"+s.quality+"/100。");
        }
        chooseJournal(character, s);
        s.phase="JOURNAL_DESK";
        s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 7);
        GameIO.print("一周后进行初审。");
    }



    /* 每天检查科研投稿时间线（不受考试日影响） */
    public static void checkevents(player character){
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
        for(int i=0; i<character.getResearchsubmissions().size(); i++){
            researchsubmission s=character.getResearchsubmissions().get(i);
            if(s.done || s.nextdate>today){
                continue;
            }
            if(s.type.equals("丘成桐")){
                processKT(character, s, today);
            }
            else if(s.type.equals("ISEF")){
                processISEF(character, s, today);
            }
            else if(s.type.equals("期刊")){
                processJournal(character, s);
            }
        }
    }



    static void processKT(player character, researchsubmission s, int today){
        if(s.phase.equals("KT_PRELIM")){
            if(s.bribe_prelim){
                GameIO.print("初赛结果公布：你进入了半决赛答辩。");
                scheduleKTSemifinal(s, today);
            }
            else{
                int roll=(int)(Math.random()*51);
                if(roll==25){
                    GameIO.print("初赛结果公布：你入围了半决赛答辩。");
                    scheduleKTSemifinal(s, today);
                }
                else{
                    GameIO.print("初赛结果公布：你没有入围半决赛。");
                    GameIO.print("看着半决赛入围名单，你发现有很多很水的论文居然入选了");
                    s.done=true;
                }
            }
        }
        else if(s.phase.equals("KT_SEMI_BRIBE")){
            GameIO.print("半决赛答辩前两天，是否贿赂半决赛评委？(Y/N)");
            String read=GameIO.getInput().nextLine();
            if(read.equals("Y")){
                s.bribe_semi=true;
                character.setMoney(character.getMoney()-30);
                character.setIntegrity(character.getIntegrity()-10);
                GameIO.print("你贿赂了半决赛评委，金钱-30，诚信-10。");
            }
            s.phase="KT_SEMI_DEFENSE";
            s.nextdate=s.finaldate;
        }
        else if(s.phase.equals("KT_SEMI_DEFENSE")){
            GameIO.print("你参加了丘成桐半决赛答辩。");
            s.phase="KT_FINALIST";
            s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 15);
            GameIO.print("半个月后公布决赛入围名单。");
        }
        else if(s.phase.equals("KT_FINALIST")){
            boolean entered=s.bribe_semi;
            if(!entered){
                entered=(int)(Math.random()*11)==5;
            }
            if(entered){
                GameIO.print("决赛入围名单公布：你进入了决赛答辩。");
                s.finaldate=secondSundayAfter(today);
                s.phase="KT_FINAL_BRIBE";
                s.nextdate=s.finaldate-5;
            }
            else{
                GameIO.print("决赛入围名单公布：你没有进入决赛答辩。");
                s.done=true;
            }
        }
        else if(s.phase.equals("KT_FINAL_BRIBE")){
            GameIO.print("决赛答辩前五天，是否贿赂决赛评委？(Y/N)");
            String read=GameIO.getInput().nextLine();
            if(read.equals("Y")){
                s.bribe_final=true;
                character.setMoney(character.getMoney()-30);
                character.setIntegrity(character.getIntegrity()-10);
                GameIO.print("你贿赂了决赛评委，金钱-30，诚信-10。");
            }
            s.phase="KT_FINAL_DEFENSE";
            s.nextdate=s.finaldate;
        }
        else if(s.phase.equals("KT_FINAL_DEFENSE")){
            GameIO.print("你参加了丘成桐决赛答辩。");
            s.phase="KT_RESULT";
            s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 1);
        }
        else if(s.phase.equals("KT_RESULT")){
            String award;
            if(s.bribe_final){
                award="一等奖";
            }
            else{
                int roll=(int)(Math.random()*4);
                if(roll==0){
                    award="无奖项";
                }
                else if(roll==1){
                    award="优胜奖";
                }
                else if(roll==2){
                    award="三等奖";
                }
                else{
                    award="二等奖";
                }
            }
            s.award=award;
            s.done=true;
            GameIO.print("丘成桐决赛结果："+award+"。");
            character.getResearchlist().add(s.projectname+"（丘成桐）："+award);
        }
    }



    static void scheduleKTSemifinal(researchsubmission s, int today){
        s.finaldate=nextSunday(today);
        s.phase="KT_SEMI_BRIBE";
        s.nextdate=s.finaldate-2;
        GameIO.print("半决赛答辩安排在下个周日（"+CalendarMath.datemonth(s.finaldate)+"月"+CalendarMath.dateday(s.finaldate)+"日）。");
    }



    static void processISEF(player character, researchsubmission s, int today){
        if(s.phase.equals("ISEF_SCHOOL")){
            GameIO.print("你没有获得学校的推荐名额，只能自荐。你发现学校把推荐名额都给了校领导的儿子们");
            GameIO.print("是否贿赂 ISEF 初赛评委？(Y/N)");
            String read=GameIO.getInput().nextLine();
            if(read.equals("Y")){
                s.bribe_prelim=true;
                character.setMoney(character.getMoney()-15);
                character.setIntegrity(character.getIntegrity()-10);
                GameIO.print("你贿赂了初赛评委，金钱-15，诚信-10。");
            }
            s.phase="ISEF_PRELIM";
            s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 30);
        }
        else if(s.phase.equals("ISEF_PRELIM")){
            boolean entered=s.bribe_prelim;
            if(!entered){
                entered=(int)(Math.random()*20)+1==18;
            }
            if(entered){
                GameIO.print("ISEF 初赛结果：你进入了决赛。");
                s.finaldate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 45);
                s.phase="ISEF_FINAL_BRIBE";
                s.nextdate=s.finaldate-1;
            }
            else{
                GameIO.print("ISEF 初赛结果：你没有进入决赛。");
                s.done=true;
            }
        }
        else if(s.phase.equals("ISEF_FINAL_BRIBE")){
            GameIO.print("ISEF 决赛前一天，是否贿赂决赛评委？(Y/N)");
            String read=GameIO.getInput().nextLine();
            if(!read.equals("Y")){
                GameIO.print("你没有贿赂决赛评委，最终没有获奖。");
                s.done=true;
                return;
            }
            s.bribe_final=true;
            int roll=(int)(Math.random()*3)+1;
            if(roll==2){
                GameIO.print("这位评委为人正直，拒绝了你的贿赂，你的ISEF道路到此为止了");
                int report=(int)(Math.random()*11);
                if(report==10){
                    character.setcheatcaught(true);
                    GameIO.print("你的作弊行为被举报了。");
                }
                s.done=true;
                return;
            }
            character.setMoney(character.getMoney()-50);
            character.setIntegrity(character.getIntegrity()-10);
            GameIO.print("你贿赂了决赛评委，金钱-50，诚信-10。");
            s.phase="ISEF_FINAL";
            s.nextdate=s.finaldate;
        }
        else if(s.phase.equals("ISEF_FINAL")){
            GameIO.print("你参加了 ISEF 决赛。");
            s.phase="ISEF_RESULT";
            s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 1);
        }
        else if(s.phase.equals("ISEF_RESULT")){
            s.award="一等奖";
            s.done=true;
            GameIO.print("ISEF 决赛结果：一等奖。");
            character.getResearchlist().add(s.projectname+"（ISEF）：一等奖");
        }
    }



    static void processJournal(player character, researchsubmission s){
        if(s.phase.equals("JOURNAL_DESK")){
            double desk=deskScore(character, s);
            if(desk<50.0){
                GameIO.print("初审结果：Desk Reject。");
                journalRejectChoice(character, s);
            }
            else{
                GameIO.print("初审结果：Under Review。");
                s.phase="JOURNAL_REVIEW";
                s.nextdate=CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 30);
                GameIO.print("一个月后公布同行评审结果。");
            }
        }
        else if(s.phase.equals("JOURNAL_REVIEW")){
            int roll=(int)(Math.random()*3);
            if(roll==2){
                GameIO.print("你遇到了AI审稿，审稿人给你提了一大堆莫名其妙的意见，最后被Reject了");
                s.award="AI审稿拒稿";
                s.done=true;
                return;
            }
            double review=s.quality*0.8 + character.getLuckiness()*0.1 + (Math.random()*21.0-10.0);
            String result;
            if(review>=75.0){
                result="Accept";
            }
            else if(review>=60.0){
                result="Minor Revision";
            }
            else{
                result="Major Revision";
            }
            s.award=result;
            s.done=true;
            GameIO.print("同行评审结果："+result+"。");
            character.getResearchlist().add(s.projectname+"（期刊："+s.journal+"）："+result);
        }
    }



    static int nextSunday(int date){
        int y=CalendarMath.dateyear(date);
        int m=CalendarMath.datemonth(date);
        int d=CalendarMath.dateday(date);
        int w=CalendarMath.weekday(y, m, d);
        int add=(6-w+7)%7;
        if(add==0){
            add=7;
        }
        return CalendarMath.adddays(y, m, d, add);
    }



    static int secondSundayAfter(int date){
        int first=nextSunday(date);
        return CalendarMath.adddays(CalendarMath.dateyear(first), CalendarMath.datemonth(first), CalendarMath.dateday(first), 7);
    }

}
