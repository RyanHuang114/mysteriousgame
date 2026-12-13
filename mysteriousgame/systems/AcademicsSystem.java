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
 * AcademicsSystem：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class AcademicsSystem {

    private static boolean energyOverdraftSettled = false;

    private AcademicsSystem() {
    }

    public static void beginEnergyDay() {
        energyOverdraftSettled = false;
    }

    /** 事件内扣精力；首次跌破 0 时立刻结算透支惩罚。 */
    public static void spendEnergy(player character, int cost) {
        int before = character.getEnergy();
        character.setEnergy(before - cost);
        if (!energyOverdraftSettled && before >= 0 && character.getEnergy() < 0) {
            energyOverdraftSettled = true;
            GameIO.print("你的精力透支了，心情值-5，生命值-5");
            character.setMood(character.getMood() - 5);
            character.setLive(character.getLive() - 5);
        }
    }


    /* 本学年选择的AP课程（用于AP报名） */
    public static ArrayList<String> currentapcourses(player character){
        ArrayList<String> list=new ArrayList<String>();
        for(int i=character.getGradecoursestart(); i<character.getsubjects().size(); i++){
            String course=character.getsubjects().get(i);
            if(course.startsWith("AP ")){
                list.add(course);
            }
        }
        return list;
    }


    public static void apregistration(player character){        character.getApregistered().clear();
        character.setapdone(false);
        ArrayList<String> apcourses=currentapcourses(character);
        if(apcourses.isEmpty()){
            GameIO.print("你本学年没有选择AP课程，无法报考AP考试。");
            return;
        }
        GameIO.print("AP考试报名：本学年你选择了以下AP课程。");
        String[] opts=new String[apcourses.size()];
        for(int i=0; i<apcourses.size(); i++){
            opts[i]=(i+1)+". "+apcourses.get(i);
        }
        GameIO.printOptions(opts);
        GameIO.print("请输入要报考的序号（空格分隔；all=全部；0=不报考）：");
        String read=GameIO.getInput().nextLine().trim();
        if(read.isEmpty() || read.equals("0")){
            GameIO.print("你决定不报考AP考试。");
            return;
        }
        if(read.equalsIgnoreCase("all")){
            for(int i=0; i<apcourses.size(); i++){
                addapcourse(character, apcourses.get(i));
            }
        }
        else{
            String[] parts=read.split("\\s+");
            for(int i=0; i<parts.length; i++){
                try{
                    int idx=Integer.parseInt(parts[i]);
                    if(idx>=1 && idx<=apcourses.size()){
                        addapcourse(character, apcourses.get(idx-1));
                    }
                }
                catch(Exception e){
                }
            }
        }
        if(character.getApregistered().isEmpty()){
            GameIO.print("没有选择有效的AP科目，本次不报考。");
        }
        else{
            GameIO.print("你已报考："+AdmissionsSystem.joinlist(character.getApregistered()));
        }
    }


    /* AP Physics 1 & CM / AP Physics 2 & CEM 实际分别报考两门 */
    static void addapcourse(player character, String course){
        if(course.equals("AP Physics 1 & CM")){
            addapunique(character, "AP Physics 1");
            addapunique(character, "AP Physics CM");
        }
        else if(course.equals("AP Physics 2 & CEM")){
            addapunique(character, "AP Physics 2");
            addapunique(character, "AP Physics CEM");
        }
        else{
            addapunique(character, course);
        }
    }


    static void addapunique(player character, String exam){
        if(!character.getApregistered().contains(exam)){
            character.getApregistered().add(exam);
        }
    }


    public static int apscore(double exp){        if(exp>=75){
            return 5;
        }
        if(exp>=65){
            return 4;
        }
        if(exp>=55){
            return 3;
        }
        if(exp>=45){
            return 2;
        }
        return 1;
    }


    public static void apresults(player character){
        if(character.getApregistered().isEmpty()){
            GameIO.print("你今年没有参加AP考试。");
            return;
        }
        GameIO.print("AP成绩公布了：");
        for(int i=0; i<character.getApregistered().size(); i++){
            String course=character.getApregistered().get(i);
            int sidx=subjectindex(character, course);
            double exp=character.getSubjectexp(sidx);
            int score=apscore(exp);
            character.getApscores().add(course+"："+score);
            GameIO.print(course+"：AP "+score+"分");
        }
        character.getApregistered().clear();
    }


    public static void dailylesson(player character){
        String[] lesson={"认真上课", "上课睡觉", "上课玩手机", "逃课", "上课写作业"};
        
        int start=character.getGradecoursestart();
        if(start<0){
            start=0;
        }
        int ran=(int)(Math.random()*7+3);
        boolean serious=character.isSeriousweek()
                && GameSession.year*10000+GameSession.month*100+GameSession.day<=character.getSeriousweekend();
        for(int i=2; i<ran; i++){
            int courseidx=start+(int)(Math.random()*(character.getsubjects().size()-start));
            GameIO.print("今天你的第"+(i-1)+"门课是："+character.getsubjects(courseidx));
            int choice;
            if(serious){
                choice=1;
            }
            else{
                GameIO.print("你选择(输入序号)：");
                String[] lessopts=new String[lesson.length];
                for(int j=0; j<lesson.length; j++){
                    lessopts[j]=(j+1)+"."+lesson[j];
                }
                GameIO.printOptions(lessopts);
                choice=GameIO.getInput().nextInt(1, 5);
            }
            int subjectidx=subjectindex(character, character.getsubjects(courseidx));
            spendEnergy(character, 1);
            if(choice==1){
                GameIO.print("你认真上课，对应学科熟练度+0.75");
                settlesubjectexp(character, subjectidx, 0.75);
            }
            else if(choice==2){
                GameIO.print("你上课睡觉，对应学科熟练度+0.0，生命值恢复+1，心情值恢复+1");
                character.setLive(character.getLive()+1);
                character.setMood(character.getMood()+1);
            }
            else if(choice==3){
                GameIO.print("你上课在"+lessongame[(int)(Math.random()*lessongame.length)]+"，对应学科熟练度-0.2，心情值恢复+3");
                character.setMood(character.getMood()+3);
                settlesubjectexp(character, subjectidx, -0.2);
            }
            else if(choice==4){
                GameIO.print("你逃课了，对应学科熟练度-0.5，心情值恢复+2，教师信任度-5");
                character.setMood(character.getMood()+2);
                character.setTeachercred(character.getTeachercred()-5);
                settlesubjectexp(character, subjectidx, -0.5);
            }
            else if(choice==5){
                GameIO.print("你上课写作业，对应学科熟练度+0.0，随机学科熟练度+0.75");
                settlesubjectexp(character, (int)(Math.random()*character.getSubjectexpSize()), 0.75);
            }
        }

        

        
    }


    /* 学科别名：文学单向归入英语；英语不会反向变成文学 */
    public static String aliassubject(String subject){
        if(subject != null && subject.equals("文学")){
            return "英语";
        }
        return subject;
    }


    /*上课结算：把课程映射到subjectexp的下标；无法归入固定学科的课程各占一槽（见player.getextrasubject） */
    public static int subjectindex(player character, String course){
        String c=aliassubject(course);
        if(c.equals("英语") || c.equals("Pre-AP Literature") || c.equals("AP Language")){
            return 0;
        }
        else if(c.equals("语文")){
            return 9;
        }
        else if(c.equals("AP Chemistry")){
            return 3;
        }
        else if(c.equals("有机化学")){
            return 3;
        }
        else if(c.equals("AP Physics 1") || c.equals("AP Physics 1 & CM")
                || c.equals("AP Physics 2") || c.equals("AP Physics 2 & CEM")
                || c.equals("AP Physics CM") || c.equals("AP Physics CEM")){
            return 2;
        }
        else if(c.equals("AP World History")){
            return 5;
        }
        else if(c.equals("AP European History") || c.equals("AP Art History")){
            return 5;
        }
        else if(c.equals("历史")){
            return 5;
        }
        else if(c.equals("AP Human Geography")){
            return 6;
        }
        else if(c.equals("地理")){
            return 6;
        }
        else if(c.equals("政治")){
            return 7;
        }
        else if(c.equals("AP Biology") || c.equals("Biology")){
            return 4;
        }
        else if(c.equals("AP Environmental Science")){
            return 4;
        }
        else if(c.equals("AP Precalculus") || c.equals("AP Calculus BC") || c.equals("AP Statistics")
                || c.equals("Discrete Mathematics") || c.equals("Linear Algebra")){
            return 1;
        }
        else if(c.equals("AP CSA") || c.equals("计算机")){
            return 10;
        }
        else if(c.equals("AP Microeconomics") || c.equals("AP Macroeconomics") || c.equals("经济")){
            return 11;
        }
        else{
            return character.getextrasubject(c);
        }
    }


    /*学科熟练度结算：小数直接累加，只有下限0；每科每天最多提升4点 */
    public static void settlesubjectexp(player character, int idx, double value){
        if(value>0){
            double left=4.0-character.getDailygain(idx);
            if(left<0){
                left=0;
            }
            if(value>left){
                value=left;
            }
        }
        double exp=character.getSubjectexp(idx)+value;
        if(exp<0){
            exp=0;
        }
        character.setSubjectexp(idx, exp);
        if(value>0){
            character.setDailygain(idx, character.getDailygain(idx)+value);
        }
    }


    /*每日精力池：生命值/10-1，再在现有基础上减半（整数向下取整），最后+3 */
    public static int dailyenergy(int live){
        return (live/10 - 1) / 2 + 3;
    }


    /* 日末安静结算：透支已在 spendEnergy 事件内处理；剩余精力只温和转心情+1 */
    public static void energysettle(player character){
        GameIO.print("今日精力剩余："+character.getEnergy());
        if(character.getEnergy()>0){
            character.setMood(character.getMood()+1);
            GameIO.print("余力尚存，心情+1");
        }
        else if(character.getEnergy()<0 && !energyOverdraftSettled){
            energyOverdraftSettled = true;
            GameIO.print("你的精力透支了，心情值-5，生命值-5");
            character.setMood(character.getMood()-5);
            character.setLive(character.getLive()-5);
        }
        character.updateDebuffTimers();
    }


    /* 生命值低于75时，每天有1/4概率猝死 */
    public static void suddendeath(player character){
        if(character.getLive()<75 && (int)(Math.random()*4)==2){
            character.setsuddendeath(true);
        }
    }


    public static String[] lessongame={"飞行棋","雀魂","打瓦","掼蛋","反正就是玩手机了"};


    public static void PE(player character){
        
        GameIO.print("你发现今天有体育课，你是否选择上体育课？(Y/N)");
        String choice=GameIO.getInput().nextLine();
        if(choice.equals("Y")){
            GameIO.print("你选择了上体育课，生命值恢复+5，心情值恢复+5，生命值上限+1，心情值上限+1");
            character.setLive(character.getLive()+5);
            character.setMood(character.getMood()+5);
            character.setLive_max(character.getLive_max()+1);
            character.setMood_max(character.getMood_max()+1);
            character.setPecount(character.getPecount()+1);
            if(character.getPecount()%5==0){
                character.setLive_max(character.getLive_max()+2);
                GameIO.print("你已经上了"+character.getPecount()+"次体育课，生命值上限+2");
            }
        }
        
    }


    public static void midtermday(player character){
        GameIO.print("今天进行期中考试。");
    }


    public static void finalday(player character){
        GameIO.print("今天进行期末考试。");
    }


    public static void midterm(player character){
        examresult(character, false);
    }


    public static void finalexam(player character){
        examresult(character, true);
    }


    /*期中/期末结算：打印当前学年课程的成绩，按等第值计算并更新GPA（每门5学分） */
    public static void examresult(player character, boolean isfinal){
        ArrayList<String> subjects=character.getsubjects();
        int start=character.getGradecoursestart();
        if(start<0){
            start=0;
        }
        double sum=0;
        int count=0;
        for(int i=start; i<subjects.size(); i++){
            String course=subjects.get(i);
            String grade=subjectgrade(character.getSubjectexp(subjectindex(character, course)));
            GameIO.print(course+"："+grade);
            sum+=gradevalue(course, grade)*5;
            count++;
        }
        double gpa=count>0 ? sum/(count*5.0) : 0.0;
        gpa=Math.round(gpa*100)/100.0;
        character.setGPA(gpa);
        character.setLastexamgpa(gpa);
        character.addSemesterGPA(GameSession.grade, GameSession.semester, gpa);
        if(isfinal){
            character.setLastsemestergpa(character.getSemesterGPA(GameSession.grade, GameSession.semester));
        }
        GameIO.print("GPA："+String.format("%.2f", gpa));
    }


    /*等第线：图片中的Percentile列整体下调5分 */
    public static String subjectgrade(double exp){
        if(exp>=92){
            return "A+";
        }
        else if(exp>=87){
            return "A";
        }
        else if(exp>=82){
            return "A-";
        }
        else if(exp>=77){
            return "B+";
        }
        else if(exp>=72){
            return "B";
        }
        else if(exp>=65){
            return "B-";
        }
        else if(exp>=60){
            return "C";
        }
        else if(exp>=55){
            return "D";
        }
        else{
            return "F";
        }
    }


    public static int gradeindex(String grade){
        if(grade.equals("A+")){
            return 0;
        }
        else if(grade.equals("A")){
            return 1;
        }
        else if(grade.equals("A-")){
            return 2;
        }
        else if(grade.equals("B+")){
            return 3;
        }
        else if(grade.equals("B")){
            return 4;
        }
        else if(grade.equals("B-")){
            return 5;
        }
        else if(grade.equals("C")){
            return 6;
        }
        else if(grade.equals("D")){
            return 7;
        }
        else{
            return 8;
        }
    }


    public static double[] apvalue={5.0, 5.0, 4.7, 4.3, 4.0, 3.7, 3.2, 2.7, 0};


    public static double[] preapvalue={4.8, 4.8, 4.5, 4.1, 3.8, 3.5, 3.0, 2.5, 0};


    public static double[] hvalue={4.5, 4.5, 4.2, 3.8, 3.5, 3.2, 2.7, 2.2, 0};


    public static double[] standardvalue={4.0, 4.0, 3.7, 3.3, 3.0, 2.7, 2.2, 1.7, 0};


    public static double gradevalue(String course, String grade){
        int i=gradeindex(grade);
        if(course.equals("Pre-AP Literature")){
            return preapvalue[i];
        }
        else if(course.equals("语文")){
            return hvalue[i];
        }
        else if(course.equals("Discrete Mathematics") || course.equals("Biology") || course.equals("Linear Algebra")){
            return standardvalue[i];
        }
        else{
            return apvalue[i];
        }
    }


    /*托福/SAT的每日流程：考试日提示、出分、报名、练习 */
    public static void examevents(player character){
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
        if(character.gettoeflexam()!=0 && today==character.gettoeflexam()){
            GameIO.print("今天是你报名的托福考试日，考试正在进行中");
        }
        if(character.getsatexam()!=0 && today==character.getsatexam()){
            GameIO.print("今天是你报名的SAT考试日，考试正在进行中");
        }
        if(character.gettoeflexam()!=0 && today==character.gettoeflscoreday()){
            StandardizedSystem.toeflresult(character);
        }
        if(character.getsatexam()!=0 && today==character.getsatscoreday()){
            StandardizedSystem.satresult(character);
        }
        if(!character.istoeflbanned() && character.gettoeflexam()==0 && CalendarMath.weekday(GameSession.year, GameSession.month, GameSession.day)==0){
            StandardizedSystem.toefl(character);
        }
        if(!character.issatbanned() && character.getsatexam()==0){
            StandardizedSystem.sat(character);
        }
        if(character.gettoeflexam()!=0 && today<character.gettoeflexam()){
            StandardizedSystem.toeflpractice(character);
        }
        if(character.getsatexam()!=0 && today<character.getsatexam()){
            StandardizedSystem.satpractice(character);
        }
    }



    /* 遗忘机制：每天随机一个科目熟练度-1，不给玩家显示；熟练度最低到0 */
    public static void forget(player character){
        int size=character.getSubjectexpSize();
        if(size<=0){
            return;
        }
        int count=Math.min(1, size);
        ArrayList<Integer> idx=new ArrayList<Integer>();
        for(int i=0; i<size; i++){
            idx.add(i);
        }
        for(int i=0; i<count; i++){
            int j=i+(int)(Math.random()*(size-i));
            int tmp=idx.get(i);
            idx.set(i, idx.get(j));
            idx.set(j, tmp);
            int k=idx.get(i);
            double v=character.getSubjectexp(k)-1.0;
            if(v<0){
                v=0;
            }
            character.setSubjectexp(k, v);
        }
    }

}
