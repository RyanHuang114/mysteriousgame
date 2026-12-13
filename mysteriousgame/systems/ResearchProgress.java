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
 * ResearchProgress：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class ResearchProgress {

    private ResearchProgress() {
    }



    /* 每天开始时：从进行中的项目和待询问学科里随机触发1~3个（不足3个则全部触发） */
    public static void daily(player character){
        ArrayList<Object> events=new ArrayList<Object>();
        for(int i=0; i<character.getResearchprojects().size(); i++){
            events.add(character.getResearchprojects().get(i));
        }
        for(int i=0; i<character.getPendingresearch().size(); i++){
            events.add(character.getPendingresearch().get(i));
        }
        Collections.shuffle(events);
        int count=Math.min(3, events.size());
        for(int i=0; i<count; i++){
            Object ev=events.get(i);
            if(ev instanceof researchproject){
                dailyproject(character, (researchproject)ev);
            }
            else if(ev instanceof String){
                offer(character, (String)ev);
            }
        }
    }



    /* 每天结束时扫描：学科熟练度>=70，且没有排除/已开始/待询问/冷却/无主题，则进入下一天的待询问列表 */
    public static void scan(player character){
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
        for(int i=0; i<character.getSubjectexpSize(); i++){
            if(character.getSubjectexp(i)<70){
                continue;
            }
            String subject=ResearchCatalog.researchsubject(character.getSubjectname(i));
            if(character.getResearchexcluded().contains(subject)){
                continue;
            }
            if(character.getResearchstarted().contains(subject)){
                continue;
            }
            if(character.getPendingresearch().contains(subject)){
                continue;
            }
            if(incooldown(character, subject, today)){
                continue;
            }
            if(ResearchCatalog.topicsfor(subject).isEmpty()){
                continue;
            }
            character.getPendingresearch().add(subject);
        }
    }



    /* 询问是否做某学科科研 */
    static void offer(player character, String subject){
        character.getPendingresearch().remove(subject);
        GameIO.print("你的"+subject+"熟练度已经达到70，是否要做"+subject+"方向的科研？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(!read.equals("Y")){
            GameIO.print("是否以后不考虑这一学科的科研？(Y/N)");
            String read2=GameIO.getInput().nextLine();
            if(read2.equals("Y")){
                character.getResearchexcluded().add(subject);
                GameIO.print("以后不再询问"+subject+"方向的科研。");
            }
            else{
                character.getResearchcooldowns().add(new researchcooldown(subject, CalendarMath.adddays(GameSession.year, GameSession.month, GameSession.day, 30)));
                GameIO.print("30天后如果熟练度仍然达标，会再次询问。");
            }
            return;
        }

        ArrayList<researchtopic> topics=ResearchCatalog.topicsfor(subject);
        if(topics.isEmpty()){
            GameIO.print("这个学科暂时没有可用的研究主题，本次取消。");
            return;
        }

        GameIO.print("请选择研究主题（输入序号）：");
        String[] topicopts=new String[topics.size()];
        for(int i=0; i<topics.size(); i++){
            researchtopic t=topics.get(i);
            topicopts[i]=(i+1)+". "+t.name+"（难度"+ResearchCatalog.formatdiff(t.difficulty)+"，耗时"+t.days+"天，回报"+ResearchCatalog.formatdiff(t.reward)+"，工作量"+ResearchCatalog.formatdiff(t.workload)+"）";
        }
        GameIO.printOptions(topicopts);
        int choice=GameIO.getInput().nextInt(1, topics.size());
        researchtopic t=topics.get(choice-1);

        String goal;
        if(ResearchCatalog.ispaperonly(subject)){
            GameIO.print("这个学科只能选择研究目标：完成一份项目论文");
            goal="完成一份项目论文";
        }
        else{
            GameIO.print("请选择研究目标（输入序号）：");
            GameIO.printOptions(new String[]{"1. 完成一份项目论文", "2. 制作一个实物演示", "3. both"});
            int g=GameIO.getInput().nextInt(1, 3);
            if(g==1){
                goal="完成一份项目论文";
            }
            else if(g==2){
                goal="制作一个实物演示";
            }
            else{
                goal="both";
            }
        }

        GameIO.print("请给你的科研项目命名：");
        String name=GameIO.getInput().nextLine();
        researchproject p=new researchproject(subject, t.name, t.difficulty, t.days, t.reward, t.workload, goal, name);
        character.getResearchprojects().add(p);
        character.getResearchstarted().add(subject);
        GameIO.print("你已选择研究主题"+t.name+"和研究目标"+goal+"，现在开始研究。");
    }



    /* 每天推进一个进行中的项目 */
    static void dailyproject(player character, researchproject p){
        GameIO.print("科研项目："+p.name+"（"+p.subject+"，"+stagename(p)+"，进度"+String.format("%.2f", p.progress)+"/10）");
        if(p.stage==1 && !p.literaturecompleted){
            GameIO.print("文献调研尚未完成，不能进行数据收集。");
            return;
        }
        if(p.stage==2 && !p.datacompleted){
            GameIO.print("数据收集尚未完成，不能进行后续环节。");
            return;
        }
        if(p.stage==3 && !p.papercompleted){
            GameIO.print("论文尚未完成，不能开始实物制作。");
            return;
        }
        GameIO.print("今天是否推进研究？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(!read.equals("Y")){
            return;
        }

        int cost;
        double inc;
        if(p.stage==0){
            inc=literatureinc(character, p);
            cost=3;
        }
        else if(p.stage==1){
            inc=datainc(character, p);
            cost=5;
        }
        else if(p.stage==2){
            inc=analysisinc(character, p);
            cost=3;
        }
        else if(p.stage==3){
            inc=analysisinc(character, p);
            cost=3;
        }
        else{
            return;
        }

        character.setEnergy(character.getEnergy()-cost);
        p.exp++;
        character.setResearchexp(character.getResearchexp()+1);
        if(p.stage==1){
            p.datadays++;
            if(p.datadays%3==0){
                character.setMoney(character.getMoney()-1);
                GameIO.print("数据收集消耗了1点金钱。");
            }
        }
        p.progress+=inc;
        if(p.progress>=10){
            p.progress=10;
        }
        GameIO.print(stagename(p)+"进度+"+String.format("%.2f", inc)+"，当前"+String.format("%.2f", p.progress)+"/10，精力-"+cost);

        if(p.progress>=10){
            if(p.stage==0){
                p.literaturecompleted=true;
                p.stage=1;
                p.progress=0;
                GameIO.print("文献调研完成，进入数据收集阶段。");
            }
            else if(p.stage==1){
                p.datacompleted=true;
                p.stage=2;
                p.progress=0;
                if(p.goal.equals("制作一个实物演示")){
                    GameIO.print("数据收集完成，进入实物制作阶段。");
                }
                else if(p.goal.equals("both")){
                    GameIO.print("数据收集完成，进入论文写作阶段；论文完成后还要制作实物。");
                }
                else{
                    GameIO.print("数据收集完成，进入论文写作阶段。");
                }
            }
            else if(p.stage==2){
                if(p.goal.equals("制作一个实物演示")){
                    p.productcompleted=true;
                    complete(character, p);
                }
                else{
                    p.papercompleted=true;
                    if(p.goal.equals("both")){
                        p.stage=3;
                        p.progress=0;
                        GameIO.print("论文写作完成，进入实物制作阶段。");
                    }
                    else{
                        complete(character, p);
                    }
                }
            }
            else if(p.stage==3){
                p.productcompleted=true;
                complete(character, p);
            }
        }
    }



    /* 论文/实物全部完成：加入科研列表，并进入投稿选择 */
    static void complete(player character, researchproject p){
        p.quality=calcQuality(character, p);
        character.getResearchprojects().remove(p);
        character.addResearch(p.name+"（"+p.subject+"，"+p.goal+"）：回报"+ResearchCatalog.formatdiff(p.reward));
        character.setResearchexp(character.getResearchexp()+(int)p.reward);
        GameIO.print("项目完成，质量 "+p.quality+"/100，已加入科研列表。");
        ResearchSubmissionPipeline.offerSubmissions(character, p);
    }



    public static int calcQuality(player character, researchproject p){
        double skill=subjectskill(character, p.subject);
        double q=15.0
                + Math.min(25.0, p.exp*0.8)
                + p.difficulty*5.0
                + Math.min(20.0, character.getResearchexp()/5.0)
                + skill/5.0
                - p.workload*2.0
                - p.totaldays/10.0;
        q=clamp(q, 0.0, 100.0);
        return (int)Math.round(q);
    }



    static String stagename(researchproject p){
        if(p.stage==0){
            return "文献调研";
        }
        if(p.stage==1){
            return "数据收集";
        }
        if(p.stage==2){
            return p.goal.equals("制作一个实物演示") ? "实物制作" : "论文写作";
        }
        if(p.stage==3){
            return "实物制作";
        }
        return "完成";
    }



    /* 文献调研：占15%，受luckiness、学科熟练度、topic难度影响 */
    static double literatureinc(player character, researchproject p){
        double base=10.0/(p.totaldays*0.15);
        double skill=subjectskill(character, p.subject);
        double mod=0.5 + character.getLuckiness()/200.0 + skill/200.0 - p.difficulty/20.0;
        mod=clamp(mod, 0.2, 2.0);
        return base*mod;
    }



    /* 数据收集：占60%，受luckiness、学科熟练度、工作量影响 */
    static double datainc(player character, researchproject p){
        double base=10.0/(p.totaldays*0.60);
        double skill=subjectskill(character, p.subject);
        double mod=0.5 + character.getLuckiness()/200.0 + skill/200.0 - p.workload/20.0;
        mod=clamp(mod, 0.2, 2.0);
        return base*mod;
    }



    /* 数据分析与论文撰写：占15%，受数学熟练度、英语熟练度、luckiness影响 */
    static double analysisinc(player character, researchproject p){
        double base=10.0/(p.totaldays*0.15);
        double math=subjectskill(character, "数学");
        double english=subjectskill(character, "英语");
        double mod=0.5 + math/200.0 + english/200.0 + character.getLuckiness()/400.0;
        mod=clamp(mod, 0.2, 2.0);
        return base*mod;
    }



    static double clamp(double v, double min, double max){
        if(v<min){
            return min;
        }
        if(v>max){
            return max;
        }
        return v;
    }



    static double subjectskill(player character, String subject){
        if(subject.equals("文学")){
            return Math.max(subjectskill(character, "英语"), subjectskill(character, "语文"));
        }
        for(int i=0; i<character.getSubjectexpSize(); i++){
            if(character.getSubjectname(i).equals(subject)){
                return character.getSubjectexp(i);
            }
        }
        return 25.0;
    }



    static boolean incooldown(player character, String subject, int today){
        for(int i=0; i<character.getResearchcooldowns().size(); i++){
            researchcooldown c=character.getResearchcooldowns().get(i);
            if(c.subject.equals(subject) && today<c.date){
                return true;
            }
        }
        return false;
    }

}
