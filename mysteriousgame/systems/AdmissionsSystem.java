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
 * AdmissionsSystem：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class AdmissionsSystem {

    private AdmissionsSystem() {
    }


    public static void applycollege(player character){

    }


    /*申请季：30所学校、9个专业；MIT/Caltech难度随国籍变化 */
    public static String[] collegenames={"Harvard", "MIT", "Stanford", "Yale", "Princeton", "Columbia", "UChicago", "Caltech", "Johns Hopkins", "Northwestern",
        "Duke", "UPenn", "Cornell", "Dartmouth", "Vanderbilt", "Rice", "Notre Dame", "UC Berkeley", "UCLA", "UCD",
        "HKU", "HKUST", "Cambridge", "IC", "Oxford", "Penn State", "Arizona State", "Michigan State", "UC Riverside", "University of Oregon"};


    public static double[] collegedifficulty={10, 0, 10, 10, 10, 3, 5, 0, 5, 3,
        4, 3, 4, 3, 2, 5, 4, 4, 3, 2,
        4, 3, 4.5, 4.5, 4.5, 2, 1, 2, 2, 2};


    public static String[] majornames={"工程", "艺术", "文学", "商科", "计算机", "数学", "物理", "生物", "化学"};


    public static int[] majordifficulties={5, 1, 2, 3, 5, 5, 4, 4, 4};


    public static double collegediff(int idx, player character){
        if(idx==1){
            return character.getNationality().equals("American")?5.0:15.0;
        }
        if(idx==7){
            if(character.getNationality().equals("American")){
                return 5.0;
            }
            if(character.getNationality().equals("Green Card")){
                return 10.0;
            }
            return 15.0;
        }
        double d=collegedifficulty[idx];
        if(character.getNationality().equals("American")){
            d-=2;
        }
        else if(character.getNationality().equals("Green Card")){
            d-=1;
        }
        if(d<0){
            d=0;
        }
        return d;
    }


    public static String formatdiff(double d){
        if(d==Math.floor(d)){
            return String.valueOf((int)d);
        }
        return String.valueOf(d);
    }



    public static String joinlist(ArrayList<String> list){
        String s="";
        for(int i=0; i<list.size(); i++){
            if(i>0){
                s+="、";
            }
            s+=list.get(i);
        }
        return s;
    }


    public static int readint(String prompt, int min, int max){
        while(true){
            GameIO.print(prompt);
            String s=GameIO.getInput().nextLine().trim();
            try{
                int v=Integer.parseInt(s);
                if(v>=min && v<=max){
                    return v;
                }
            }
            catch(Exception e){
            }
            GameIO.print("输入无效，请重新输入");
        }
    }


    public static void shufflelist(ArrayList<Integer> list){
        for(int i=list.size()-1; i>0; i--){
            int j=(int)(Math.random()*(i+1));
            int tmp=list.get(i);
            list.set(i, list.get(j));
            list.set(j, tmp);
        }
    }


    public static int readcollegelist(player character, String prompt, ArrayList<Integer> used, int max, String round){
        GameIO.print(prompt);
        String line=GameIO.getInput().nextLine().trim();
        String[] parts=line.split("\\s+");
        int count=0;
        for(int i=0; i<parts.length && count<max; i++){
            if(parts[i].length()==0){
                continue;
            }
            int v;
            try{
                v=Integer.parseInt(parts[i]);
            }
            catch(Exception e){
                continue;
            }
            if(v==0){
                break;
            }
            if(v<1 || v>collegenames.length){
                continue;
            }
            if(used.contains(v)){
                continue;
            }
            used.add(v);
            College c=new College(collegenames[v-1], collegediff(v-1, character));
            c.setRound(round);
            character.addCollege(c);
            count++;
        }
        return count;
    }


    /*2027/8/1触发：结算总GPA、打印活动、选专业和ED/RD学校 */
    public static void applyseason(player character){
        character.getColleges().clear();
        GameIO.print("申请季到了。");
        double g10=character.getGradeGPA(10);
        double g11=character.getGradeGPA(11);
        double total=character.getTotalGPA();
        GameIO.print("10年级GPA："+String.format("%.2f", g10)+"（上学期"+String.format("%.2f", character.getSemesterGPA(10,1))
                +"，下学期"+String.format("%.2f", character.getSemesterGPA(10,2))+"）");
        GameIO.print("11年级GPA："+String.format("%.2f", g11)+"（上学期"+String.format("%.2f", character.getSemesterGPA(11,1))
                +"，下学期"+String.format("%.2f", character.getSemesterGPA(11,2))+"）");
        GameIO.print("总GPA："+String.format("%.3f", total)+"（10年级×0.4 + 11年级×0.6）");
        GameIO.print("竞赛："+joinlist(character.getContestlist()));
        GameIO.print("科研："+joinlist(character.getResearchlist()));
        GameIO.print("社团活动："+joinlist(character.getClublist()));
        GameIO.print("其余活动："+joinlist(character.getOtherlist()));
        GameIO.print("AP成绩："+joinlist(character.getApscores()));

        GameIO.print("请选择你要申请的专业（输入序号）：");
        String[] mjopts=new String[majornames.length];
        for(int i=0; i<majornames.length; i++){
            mjopts[i]=(i+1)+". "+majornames[i]+"（专业难度"+majordifficulties[i]+"）";
        }
        GameIO.printOptions(mjopts);
        int mj=readint("专业序号：", 1, majornames.length);
        character.setMajor(majornames[mj-1]);
        character.setMajordifficulty(majordifficulties[mj-1]);

        GameIO.print("可选学校：");
        String[] colopts=new String[collegenames.length];
        for(int i=0; i<collegenames.length; i++){
            colopts[i]=(i+1)+". "+collegenames[i]+"（学校难度"+formatdiff(collegediff(i, character))+"）";
        }
        GameIO.printOptions(colopts);
        int ed=readint("请输入ED学校编号（1-"+collegenames.length+"）：", 1, collegenames.length);
        College edc=new College(collegenames[ed-1], collegediff(ed-1, character));
        edc.setRound("ED");
        character.addCollege(edc);
        ArrayList<Integer> used=new ArrayList<Integer>();
        used.add(ed);
        int eacount=readcollegelist(character, "请输入EA学校编号（空格分隔，输入0结束，最多15所，ED学校不能重复）：", used, 15, "EA");
        int rdcount=readcollegelist(character, "请输入RD学校编号（空格分隔，输入0结束，最多15所，ED/EA学校不能重复）：", used, 15, "RD");
        GameIO.print("ED："+collegenames[ed-1]+"；EA共"+eacount+"所；RD共"+rdcount+"所。");
        /*早申结果日：12/1~12/15随机，尽量一天一所；早申超过15所则重叠 */
        ArrayList<College> early=new ArrayList<College>();
        for(int i=0; i<character.getColleges().size(); i++){
            College c=character.getColleges().get(i);
            if(c.getRound().equals("ED") || c.getRound().equals("EA")){
                early.add(c);
            }
        }
        ArrayList<Integer> days=new ArrayList<Integer>();
        for(int i=1; i<=15; i++){
            days.add(i);
        }
        shufflelist(days);
        for(int i=0; i<early.size(); i++){
            int d;
            if(i<15){
                d=days.get(i);
            }
            else{
                d=1+(int)(Math.random()*15);
            }
            early.get(i).setResultday(d);
        }
        character.setapplied(true);
        GameIO.print("申请材料已提交，接下来可以每天打磨文书。");
    }


    /*申请季每日流程：ED出分、文书打磨、12/31转RD、RD出分 */
    public static void applydaily(player character){
        if(character.isapplydone()){
            return;
        }
        if(!character.isapplied()){
            if(GameSession.year==2027 && GameSession.month==8 && GameSession.day==1){
                applyseason(character);
            }
            else{
                return;
            }
        }
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
        if(!character.isrdphase()){
            if(GameSession.year==2027 && GameSession.month==12 && GameSession.day>=1 && GameSession.day<=15){
                settleearly(character, GameSession.day);
                if(character.isapplydone()){
                    return;
                }
            }
            polish(character);
            if(today==20271231){
                GameIO.print("申请季结束了，你紧张而焦虑地等待着结果");
                GameIO.print("3个月后，RD结果公布了");
                GameSession.year=2028;
                GameSession.month=4;
                GameSession.day=1+(int)(Math.random()*30);
                character.setrdphase(true);
            }
        }
        else{
            rdresult(character);
        }
    }


    /*文书打磨：每天随机5~10所，每所单独询问，接受则精力-3、心情-10、文书+2 */
    public static void polish(player character){
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
        ArrayList<College> candidates=new ArrayList<College>();
        for(int i=0; i<character.getColleges().size(); i++){
            College c=character.getColleges().get(i);
            if(!c.getResult().equals("pending")){
                continue;
            }
            if((c.getRound().equals("ED") || c.getRound().equals("EA")) && today<20271115){
                candidates.add(c);
            }
            else if(c.getRound().equals("RD") && today<=20271231){
                candidates.add(c);
            }
        }
        if(candidates.isEmpty()){
            return;
        }
        int n=5+(int)(Math.random()*6);
        if(n>candidates.size()){
            n=candidates.size();
        }
        ArrayList<College> pool=new ArrayList<College>(candidates);
        ArrayList<College> picked=new ArrayList<College>();
        for(int i=0; i<n; i++){
            int idx=(int)(Math.random()*pool.size());
            picked.add(pool.remove(idx));
        }
        GameIO.print("今天的文书打磨名单：");
        String[] polishopts=new String[picked.size()];
        for(int i=0; i<picked.size(); i++){
            polishopts[i]=(i+1)+". "+picked.get(i).getName();
        }
        GameIO.printOptions(polishopts);
        for(int i=0; i<picked.size(); i++){
            College c=picked.get(i);
            GameIO.print("是否打磨"+c.getName()+"的文书？（精力-3，心情-10）(Y/N)");
            String read=GameIO.getInput().nextLine();
            if(read.equals("Y")){
                double q=c.getEssayquality()+2;
                if(q>50){
                    q=50;
                }
                c.setEssayquality(q);
                character.setEnergy(character.getEnergy()-3);
                character.setMood(character.getMood()-10);
                GameIO.print(c.getName()+"的文书质量提升到"+String.format("%.0f", q));
            }
        }
    }


    /*录取综合分：GPA30 + (文书+英语)/150*30 + 活动10 + 运气10 */
    /* AP成绩按专业重点AP数量给基础分；非5分扣分；非相关AP加分但有上限惩罚 */
    static String[] apforMajor(String major){
        if(major.equals("工程")){
            return new String[]{"AP Calculus BC","AP Physics 1","AP Physics 1 & CM","AP Physics 2","AP Physics 2 & CEM","AP Physics CEM","AP Physics CM","AP Chemistry","AP CSA","AP Statistics"};
        }
        if(major.equals("艺术")){
            return new String[]{"AP Art History","AP Music Theory","AP Language","AP Psychology"};
        }
        if(major.equals("文学")){
            return new String[]{"AP Language","AP World History","AP European History","AP Art History","AP Psychology","AP Seminar"};
        }
        if(major.equals("商科")){
            return new String[]{"AP Microeconomics","AP Macroeconomics","AP Statistics","AP Calculus BC","AP Psychology"};
        }
        if(major.equals("计算机")){
            return new String[]{"AP CSA","AP Calculus BC","AP Statistics","AP Physics 1","AP Physics 1 & CM","AP Physics 2","AP Physics 2 & CEM","AP Physics CEM","AP Physics CM"};
        }
        if(major.equals("数学")){
            return new String[]{"AP Calculus BC","AP Statistics","AP Physics 1","AP Physics 1 & CM","AP Physics 2","AP Physics 2 & CEM","AP Physics CEM","AP Physics CM","AP CSA"};
        }
        if(major.equals("物理")){
            return new String[]{"AP Physics 1","AP Physics 1 & CM","AP Physics 2","AP Physics 2 & CEM","AP Physics CEM","AP Physics CM","AP Calculus BC","AP Chemistry","AP CSA"};
        }
        if(major.equals("生物")){
            return new String[]{"AP Biology","AP Chemistry","AP Environmental Science","AP Psychology","AP Statistics"};
        }
        if(major.equals("化学")){
            return new String[]{"AP Chemistry","AP Biology","AP Physics 1","AP Physics 2","AP Physics 2 & CEM","AP Physics CEM","AP Physics CM","AP Environmental Science","AP Calculus BC"};
        }
        return new String[0];
    }


    static boolean containsString(String[] arr, String value){
        for(int i=0; i<arr.length; i++){
            if(arr[i].equals(value)){
                return true;
            }
        }
        return false;
    }


    static boolean isStemAp(String course){
        return course.equals("AP Precalculus") || course.equals("AP Calculus BC") || course.equals("AP Statistics")
                || course.equals("AP Physics 1") || course.equals("AP Physics 1 & CM")
                || course.equals("AP Physics 2") || course.equals("AP Physics 2 & CEM") || course.equals("AP Physics CEM") || course.equals("AP Physics CM")
                || course.equals("AP Chemistry")
                || course.equals("AP Biology") || course.equals("AP CSA") || course.equals("AP Environmental Science");
    }


    static boolean isHumanAp(String course){
        return course.equals("AP Language") || course.equals("AP World History") || course.equals("AP European History")
                || course.equals("AP Art History") || course.equals("AP Psychology") || course.equals("AP Microeconomics")
                || course.equals("AP Macroeconomics") || course.equals("AP Human Geography") || course.equals("AP Music Theory")
                || course.equals("AP Seminar");
    }


    static boolean isHumanMajor(String major){
        return major.equals("艺术") || major.equals("文学") || major.equals("商科");
    }


    static ArrayList<String> apCourses(player character){
        ArrayList<String> list=new ArrayList<String>();
        for(int i=0; i<character.getApscores().size(); i++){
            String s=character.getApscores().get(i);
            if(s!=null && s.contains("：")){
                list.add(s.substring(0, s.indexOf("：")));
            }
        }
        return list;
    }


    public static double apscorecomponent(player character){
        String[] relevant=apforMajor(character.getMajor());
        ArrayList<String> courses=apCourses(character);
        ArrayList<Integer> scores=new ArrayList<Integer>();
        for(int i=0; i<courses.size(); i++){
            String s=character.getApscores().get(i);
            try{
                scores.add(Integer.parseInt(s.substring(s.indexOf("：")+1).trim()));
            }
            catch(Exception e){
                scores.add(0);
            }
        }
        int relCount=0;
        int relNot5=0;
        for(int i=0; i<relevant.length; i++){
            int idx=courses.indexOf(relevant[i]);
            if(idx>=0){
                relCount++;
                if(scores.get(idx)<5){
                    relNot5++;
                }
            }
        }
        double base=relevant.length==0?0.0:(double)relCount/relevant.length*20.0;
        int nonCount=0;
        int nonNot5=0;
        for(int i=0; i<courses.size(); i++){
            if(!containsString(relevant, courses.get(i))){
                nonCount++;
                if(scores.get(i)<5){
                    nonNot5++;
                }
            }
        }
        return base - 3.0*relNot5 + 3.0*nonCount - 5.0*Math.max(0, nonCount-relCount) - 1.0*nonNot5;
    }


    /* 文理值：文科专业每个理科AP+3，理科专业每个人文AP+3，最多+6 */
    public static double breadthscore(player character){
        boolean human=isHumanMajor(character.getMajor());
        ArrayList<String> courses=apCourses(character);
        int count=0;
        for(int i=0; i<courses.size(); i++){
            if(human && isStemAp(courses.get(i))){
                count++;
            }
            else if(!human && isHumanAp(courses.get(i))){
                count++;
            }
        }
        return Math.min(6.0, count*3.0);
    }


    static String[] contestSubjectsForMajor(String major){
        if(major.equals("工程")){
            return new String[]{"物理","化学","数学","计算机","数学建模"};
        }
        if(major.equals("艺术")){
            return new String[]{"经济","英语","历史"};
        }
        if(major.equals("文学")){
            return new String[]{"英语","历史","地理","政治"};
        }
        if(major.equals("商科")){
            return new String[]{"经济","数学","计算机","数学建模"};
        }
        if(major.equals("计算机")){
            return new String[]{"计算机","数学","物理","数学建模"};
        }
        if(major.equals("数学")){
            return new String[]{"数学","计算机","物理","数学建模"};
        }
        if(major.equals("物理")){
            return new String[]{"物理","数学","化学","计算机","数学建模"};
        }
        if(major.equals("生物")){
            return new String[]{"生物","化学","数学"};
        }
        if(major.equals("化学")){
            return new String[]{"化学","生物","物理","数学"};
        }
        return new String[0];
    }


    static double awardvalue(String award){
        if(award.equals("超金")){
            return 10;
        }
        if(award.equals("金")){
            return 7;
        }
        if(award.equals("银")){
            return 4;
        }
        if(award.equals("铜")){
            return 2;
        }
        return 0;
    }


    /* 竞赛：专业相关按奖项全额，非相关按一半，总分最多10 */
    public static double contestscore(player character){
        String[] subjects=contestSubjectsForMajor(character.getMajor());
        double total=0;
        for(int i=0; i<character.getContests().size(); i++){
            contest c=character.getContests().get(i);
            if(c==null || c.award==null || c.award.isEmpty()){
                continue;
            }
            double value=awardvalue(c.award);
            if(value<=0){
                continue;
            }
            if(containsString(subjects, c.subject)){
                total+=value;
            }
            else{
                total+=value*0.5;
            }
        }
        return Math.min(10.0, total);
    }


    public static double applicationscore(player character, College c){
        double gpa=character.getTotalGPA()/5.0*20;
        double essay=(c.getEssayquality()+character.getSubjectexp(0))/150.0*20;
        double sat=character.getsatscorevalue()/1600.0*20;
        double toefl=character.gettoeflscorevalue()/6.0*15;
        double research=character.getResearchlist().isEmpty()?0:10;
        double contest=contestscore(character);
        /* 社团/其他活动默认获得15分；以后有内容可再细分 */
        double clubother=15;
        double ap=apscorecomponent(character);
        double luck=character.getLuckiness()*0.1;
        double breadth=breadthscore(character);
        double difficulty=c.getSchooldifficulty()*5 + character.getMajordifficulty()*5;
        return gpa+essay+sat+toefl+research+contest+clubother+ap+luck+breadth-difficulty;
    }


    /*12/1~12/15结算当天的早申结果：ED先，ED offer直接结束游戏 */
    public static void settleearly(player character, int day){
        ArrayList<College> todays=new ArrayList<College>();
        for(int i=0; i<character.getColleges().size(); i++){
            College c=character.getColleges().get(i);
            if((c.getRound().equals("ED") || c.getRound().equals("EA")) && c.getResult().equals("pending") && c.getResultday()<=day){
                todays.add(c);
            }
        }
        for(int pass=0; pass<2; pass++){
            String want=(pass==0)?"ED":"EA";
            for(int i=0; i<todays.size(); i++){
                College c=todays.get(i);
                if(!c.getRound().equals(want) || !c.getResult().equals("pending")){
                    continue;
                }
                earlyresult(character, c);
                if(character.isapplydone()){
                    return;
                }
            }
        }
    }


    public static void earlyresult(player character, College c){
        String round=c.getRound();
        double score=applicationscore(character, c);
        double threshold=70;
        if(score>=threshold){
            c.setResult("offer");
            GameIO.print(c.getName()+"的"+round+"结果：收到offer！");
            if(round.equals("ED")){
                character.addApplylist(c.getName());
                character.setapplydone(true);
                GameIO.print("你收到了"+c.getName()+"的ED offer，你决定去"+c.getName()+"。");
            }
        }
        else if(score>=threshold-8){
            c.setResult("delay");
            c.setRound("RD");
            GameIO.print(c.getName()+"的"+round+"结果：被delay到RD轮。");
        }
        else{
            c.setResult("reject");
            GameIO.print(c.getName()+"的"+round+"结果：被拒绝。");
        }
    }


    public static void rdresult(player character){
        ArrayList<College> pending=new ArrayList<College>();
        for(int i=0; i<character.getColleges().size(); i++){
            College c=character.getColleges().get(i);
            if(c.getRound().equals("RD") && c.getResult().equals("pending")){
                pending.add(c);
            }
        }
        if(pending.isEmpty()){
            finishapply(character);
            return;
        }
        College c=pending.get((int)(Math.random()*pending.size()));
        double score=applicationscore(character, c);
        double threshold=70;
        if(score>=threshold){
            c.setResult("offer");
            GameIO.print(c.getName()+"的RD结果：收到offer！");
        }
        else{
            c.setResult("reject");
            GameIO.print(c.getName()+"的RD结果：被拒绝。");
        }
        boolean anypending=false;
        for(int i=0; i<character.getColleges().size(); i++){
            if(character.getColleges().get(i).getResult().equals("pending")){
                anypending=true;
            }
        }
        if(!anypending){
            finishapply(character);
        }
    }


    /*所有结果结算完：有offer让玩家选校，没有则正常进入回家种地结局 */
    public static void finishapply(player character){
        if(character.isapplydone()){
            return;
        }
        ArrayList<College> offers=new ArrayList<College>();
        for(int i=0; i<character.getColleges().size(); i++){
            College c=character.getColleges().get(i);
            if(c.getResult().equals("offer")){
                offers.add(c);
            }
        }
        if(offers.isEmpty()){
            GameIO.print("你没有收到任何offer。");
            character.setapplydone(true);
            return;
        }
        GameIO.print("你收到了以下offer：");
        String[] offeropts=new String[offers.size()];
        for(int i=0; i<offers.size(); i++){
            offeropts[i]=(i+1)+". "+offers.get(i).getName();
        }
        GameIO.printOptions(offeropts);
        int choice=readint("请选择你要去的学校（输入序号）：", 1, offers.size());
        character.addApplylist(offers.get(choice-1).getName());
        character.setapplydone(true);
        GameIO.print("你决定去"+offers.get(choice-1).getName()+"。");
    }

    static {
        Catalogs.overlayColleges();
        Catalogs.overlayMajors();
    }

}
