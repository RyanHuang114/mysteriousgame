package mysteriousgame;

import java.util.ArrayList;
public class mainline {
    /* 期中/期末持续3个上学日，第4天出分；周末跳过、不计入 */
    public static boolean isexamday(){
        if(main.grade>=12){
            return false;
        }
        int m=main.month;
        int d=main.day;
        return (m==11 && (d==25 || d==26 || d==27))
            || (m==3 && (d==5 || d==6 || d==9))
            || (m==1 && (d==14 || d==15 || d==16))
            || (m==6 && (d==19 || d==22 || d==23));
    }
    public static boolean isexamresultday(){
        if(main.grade>=12){
            return false;
        }
        int m=main.month;
        int d=main.day;
        return (m==11 && d==28) || (m==3 && d==10) || (m==1 && d==19) || (m==6 && d==24);
    }
    public static boolean isexamperiod(){
        return isexamday() || isexamresultday();
    }
    public static ArrayList<String> findevents(player character, int month, int day){
        ArrayList<String> events= new ArrayList<String>();
        if(main.grade>=12){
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
            main.print("你本学年没有选择AP课程，无法报考AP考试。");
            return;
        }
        main.print("AP考试报名：本学年你选择了以下AP课程。");
        String[] opts=new String[apcourses.size()];
        for(int i=0; i<apcourses.size(); i++){
            opts[i]=(i+1)+". "+apcourses.get(i);
        }
        main.printoptions(opts);
        main.print("请输入要报考的序号（空格分隔；all=全部；0=不报考）：");
        String read=main.input.nextLine().trim();
        if(read.isEmpty() || read.equals("0")){
            main.print("你决定不报考AP考试。");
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
            main.print("没有选择有效的AP科目，本次不报考。");
        }
        else{
            main.print("你已报考："+joinlist(character.getApregistered()));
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
            main.print("你今年没有参加AP考试。");
            return;
        }
        main.print("AP成绩公布了：");
        for(int i=0; i<character.getApregistered().size(); i++){
            String course=character.getApregistered().get(i);
            int sidx=subjectindex(character, course);
            double exp=character.getSubjectexp(sidx);
            int score=apscore(exp);
            character.getApscores().add(course+"："+score);
            main.print(course+"：AP "+score+"分");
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
                && main.year*10000+main.month*100+main.day<=character.getSeriousweekend();
        for(int i=2; i<ran; i++){
            int courseidx=start+(int)(Math.random()*(character.getsubjects().size()-start));
            main.print("今天你的第"+(i-1)+"门课是："+character.getsubjects(courseidx));
            int choice;
            if(serious){
                choice=1;
            }
            else{
                main.print("你选择(输入序号)：");
                String[] lessopts=new String[lesson.length];
                for(int j=0; j<lesson.length; j++){
                    lessopts[j]=(j+1)+"."+lesson[j];
                }
                main.printoptions(lessopts);
                choice=main.input.nextInt(1, 5);
            }
            int subjectidx=subjectindex(character, character.getsubjects(courseidx));
            character.setEnergy(character.getEnergy()-1); /*每上一节课消耗1点精力，可以扣成负数*/
            if(choice==1){
                main.print("你认真上课，对应学科熟练度+0.75");
                settlesubjectexp(character, subjectidx, 0.75);
            }
            else if(choice==2){
                main.print("你上课睡觉，对应学科熟练度+0.0，生命值恢复+1，心情值恢复+1");
                character.setLive(character.getLive()+1);
                character.setMood(character.getMood()+1);
            }
            else if(choice==3){
                main.print("你上课在"+lessongame[(int)(Math.random()*lessongame.length)]+"，对应学科熟练度-0.2，心情值恢复+3");
                character.setMood(character.getMood()+3);
                settlesubjectexp(character, subjectidx, -0.2);
            }
            else if(choice==4){
                main.print("你逃课了，对应学科熟练度-0.5，心情值恢复+2，教师信任度-5");
                
                character.setMood(character.getMood()+2);
                character.setTeachercred(character.getTeachercred()-5);
                settlesubjectexp(character, subjectidx, -0.5);
            }
            else if(choice==5){
                main.print("你上课写作业，对应学科熟练度+0.0，随机学科熟练度+0.75");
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
    /*每日精力池：生命值/10-1，再在现有基础上减半（整数向下取整） */
    public static int dailyenergy(int live){
        return (live/10 - 1) / 2;
    }
    /*每日精力结算：当天结束时精力为负，则心情值-10、生命值-10 */
    public static void energysettle(player character){
        main.print("今日精力剩余："+character.getEnergy());
        if(character.getEnergy()>0){
            character.setLive(character.getLive()+2);
            character.setMood(character.getMood()+3);
        }
        if(character.getEnergy()<0){
            main.print("你的精力透支了，心情值-10，生命值-10");
            character.setMood(character.getMood()-10);
            character.setLive(character.getLive()-10);
        }
        /* 按当天最终的生命/心情值更新debuff计时器 */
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
        
        main.print("你发现今天有体育课，你是否选择上体育课？(Y/N)");
        String choice=main.input.nextLine();
        if(choice.equals("Y")){
            main.print("你选择了上体育课，生命值恢复+5，心情值恢复+5，生命值上限+1，心情值上限+1");
            character.setLive(character.getLive()+5);
            character.setMood(character.getMood()+5);
            character.setLive_max(character.getLive_max()+1);
            character.setMood_max(character.getMood_max()+1);
            character.setPecount(character.getPecount()+1);
            if(character.getPecount()%5==0){
                character.setLive_max(character.getLive_max()+2);
                main.print("你已经上了"+character.getPecount()+"次体育课，生命值上限+2");
            }
        }
        
    }
    public static void midtermday(player character){
        main.print("今天进行期中考试。");
    }
    public static void finalday(player character){
        main.print("今天进行期末考试。");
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
            main.print(course+"："+grade);
            sum+=gradevalue(course, grade)*5;
            count++;
        }
        double gpa=count>0 ? sum/(count*5.0) : 0.0;
        gpa=Math.round(gpa*100)/100.0;
        character.setGPA(gpa);
        character.setLastexamgpa(gpa);
        character.addSemesterGPA(main.grade, main.semester, gpa);
        if(isfinal){
            character.setLastsemestergpa(character.getSemesterGPA(main.grade, main.semester));
        }
        main.print("GPA："+String.format("%.2f", gpa));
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
    /*日期工具：游戏日历固定2月28天，2025/9/1为星期一 */
    public static int datenum(int y, int m, int d){
        int[] mon={31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        int n=(y-2025)*365;
        for(int i=0; i<m-1; i++){
            n+=mon[i];
        }
        n+=d;
        return n;
    }
    public static int weekday(int y, int m, int d){
        return Math.floorMod(datenum(y,m,d)-datenum(2025,9,1), 7); /*0=星期一*/
    }
    public static String weekdayname(int w){
        String[] names={"星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"};
        return names[w];
    }
    /*上学日：周末、寒暑假（上学期期末1/18到下学期开始2/15；6/23到9/1）、12年级都不上课 */
    public static boolean isschoolday(){
        if(main.grade>=12){
            return false;
        }
        if(weekday(main.year, main.month, main.day)>=5){
            return false;
        }
        int m=main.month;
        int d=main.day;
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
    public static int adddays(int y, int m, int d, int n){
        int[] mon={31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        while(n>0){
            d++;
            if(d>mon[m-1]){
                d=1;
                m++;
                if(m>12){
                    m=1;
                    y++;
                }
            }
            n--;
        }
        return y*10000+m*100+d;
    }
    public static int minusmonth(int y, int m, int d){
        if(m==1){
            y--;
            m=12;
        }
        else{
            m--;
        }
        return y*10000+m*100+d;
    }
    public static int dateyear(int date){
        return date/10000;
    }
    public static int datemonth(int date){
        return date/100%100;
    }
    public static int dateday(int date){
        return date%100;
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
        int today=main.year*10000+main.month*100+main.day;
        for(int i=0; i<satdates.length; i++){
            int date=satdates[i];
            int reg=minusmonth(dateyear(date), datemonth(date), dateday(date));
            if(today==reg){
                main.print(datemonth(date)+"月"+dateday(date)+"日有SAT考试，你是否要报考？(Y/N)");
                String read=main.input.nextLine();
                if(read.equals("Y")){
                    character.setsatexam(date);
                    character.setsatscoreday(adddays(dateyear(date), datemonth(date), dateday(date), 14));
                    main.print("你报名了"+datemonth(date)+"月"+dateday(date)+"日的SAT考试");
                }
            }
        }
    }
    public static void toefl(player character){
        /*每周一询问是否参加本周六的考试*/
        int exam=adddays(main.year, main.month, main.day, 5);
        main.print("本周六（"+datemonth(exam)+"月"+dateday(exam)+"日）有托福考试，你是否要参加？(Y/N)");
        String read=main.input.nextLine();
        if(read.equals("Y")){
            character.settoeflexam(exam);
            character.settoeflscoreday(adddays(main.year, main.month, main.day, 8));
            main.print("你报名了本周六的托福考试");
        }
    }
    public static void toeflpractice(player character){
        int left=datenum(dateyear(character.gettoeflexam()), datemonth(character.gettoeflexam()), dateday(character.gettoeflexam()))
                -datenum(main.year, main.month, main.day);
        main.print("距离托福考试还有"+left+"天，是否练习？(Y/N)");
        String read=main.input.nextLine();
        if(read.equals("Y")){
            character.setEnergy(character.getEnergy()-3);
            settlesubjectexp(character, 0, 3);
            main.print("你练习了托福：精力-3，英语熟练度+3");
        }
    }
    public static void satpractice(player character){
        int left=datenum(dateyear(character.getsatexam()), datemonth(character.getsatexam()), dateday(character.getsatexam()))
                -datenum(main.year, main.month, main.day);
        main.print("距离SAT考试还有"+left+"天，是否练习？(Y/N)");
        String read=main.input.nextLine();
        if(read.equals("Y")){
            character.setEnergy(character.getEnergy()-3);
            settlesubjectexp(character, 0, 3);
            main.print("你练习了SAT：精力-3，英语熟练度+3");
        }
    }
    public static void toeflresult(player character){
        double score;
        if(character.istoeflcheatpurchased()){
            score=6.0;
            character.settoeflcheatpurchased(false);
            main.print("托福出分了，你靠买题考了："+score);
        }
        else{
            score=toeflscore(character.getSubjectexp(0));
            main.print("托福出分了，你的托福成绩是："+score);
        }
        character.settoeflscorevalue(score);
        character.settoeflexam(0);
        character.settoeflscoreday(0);
        main.print("你是否考虑再次报考托福？(Y/N)");
        String read=main.input.nextLine();
        if(read.equals("N")){
            character.settoeflbanned(true);
            main.print("你决定不再报考托福了");
        }
    }
    public static void satresult(player character){
        int score;
        if(character.issatcheatpurchased()){
            score=1550+((int)(Math.random()*6))*10;
            character.setsatcheatpurchased(false);
            main.print("SAT出分了，你靠买题考了："+score);
        }
        else{
            score=satscore(character);
            main.print("SAT出分了，你的SAT成绩是："+score);
        }
        character.setsatscorevalue(score);
        character.setsatexam(0);
        character.setsatscoreday(0);
        main.print("你是否考虑再次报考SAT？(Y/N)");
        String read=main.input.nextLine();
        if(read.equals("N")){
            character.setsatbanned(true);
            main.print("你决定不再报考SAT了");
        }
    }
    /*托福/SAT的每日流程：考试日提示、出分、报名、练习 */
    public static void examevents(player character){
        int today=main.year*10000+main.month*100+main.day;
        if(character.gettoeflexam()!=0 && today==character.gettoeflexam()){
            main.print("今天是你报名的托福考试日，考试正在进行中");
        }
        if(character.getsatexam()!=0 && today==character.getsatexam()){
            main.print("今天是你报名的SAT考试日，考试正在进行中");
        }
        if(character.gettoeflexam()!=0 && today==character.gettoeflscoreday()){
            toeflresult(character);
        }
        if(character.getsatexam()!=0 && today==character.getsatscoreday()){
            satresult(character);
        }
        if(!character.istoeflbanned() && character.gettoeflexam()==0 && weekday(main.year, main.month, main.day)==0){
            toefl(character);
        }
        if(!character.issatbanned() && character.getsatexam()==0){
            sat(character);
        }
        if(character.gettoeflexam()!=0 && today<character.gettoeflexam()){
            toeflpractice(character);
        }
        if(character.getsatexam()!=0 && today<character.getsatexam()){
            satpractice(character);
        }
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
            main.print(prompt);
            String s=main.input.nextLine().trim();
            try{
                int v=Integer.parseInt(s);
                if(v>=min && v<=max){
                    return v;
                }
            }
            catch(Exception e){
            }
            main.print("输入无效，请重新输入");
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
        main.print(prompt);
        String line=main.input.nextLine().trim();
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
        main.print("申请季到了。");
        double g10=character.getGradeGPA(10);
        double g11=character.getGradeGPA(11);
        double total=character.getTotalGPA();
        main.print("10年级GPA："+String.format("%.2f", g10)+"（上学期"+String.format("%.2f", character.getSemesterGPA(10,1))
                +"，下学期"+String.format("%.2f", character.getSemesterGPA(10,2))+"）");
        main.print("11年级GPA："+String.format("%.2f", g11)+"（上学期"+String.format("%.2f", character.getSemesterGPA(11,1))
                +"，下学期"+String.format("%.2f", character.getSemesterGPA(11,2))+"）");
        main.print("总GPA："+String.format("%.3f", total)+"（10年级×0.4 + 11年级×0.6）");
        main.print("竞赛："+joinlist(character.getContestlist()));
        main.print("科研："+joinlist(character.getResearchlist()));
        main.print("社团活动："+joinlist(character.getClublist()));
        main.print("其余活动："+joinlist(character.getOtherlist()));
        main.print("AP成绩："+joinlist(character.getApscores()));

        main.print("请选择你要申请的专业（输入序号）：");
        String[] mjopts=new String[majornames.length];
        for(int i=0; i<majornames.length; i++){
            mjopts[i]=(i+1)+". "+majornames[i]+"（专业难度"+majordifficulties[i]+"）";
        }
        main.printoptions(mjopts);
        int mj=readint("专业序号：", 1, majornames.length);
        character.setMajor(majornames[mj-1]);
        character.setMajordifficulty(majordifficulties[mj-1]);

        main.print("可选学校：");
        String[] colopts=new String[collegenames.length];
        for(int i=0; i<collegenames.length; i++){
            colopts[i]=(i+1)+". "+collegenames[i]+"（学校难度"+formatdiff(collegediff(i, character))+"）";
        }
        main.printoptions(colopts);
        int ed=readint("请输入ED学校编号（1-"+collegenames.length+"）：", 1, collegenames.length);
        College edc=new College(collegenames[ed-1], collegediff(ed-1, character));
        edc.setRound("ED");
        character.addCollege(edc);
        ArrayList<Integer> used=new ArrayList<Integer>();
        used.add(ed);
        int eacount=readcollegelist(character, "请输入EA学校编号（空格分隔，输入0结束，最多15所，ED学校不能重复）：", used, 15, "EA");
        int rdcount=readcollegelist(character, "请输入RD学校编号（空格分隔，输入0结束，最多15所，ED/EA学校不能重复）：", used, 15, "RD");
        main.print("ED："+collegenames[ed-1]+"；EA共"+eacount+"所；RD共"+rdcount+"所。");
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
        main.print("申请材料已提交，接下来可以每天打磨文书。");
    }
    /*申请季每日流程：ED出分、文书打磨、12/31转RD、RD出分 */
    public static void applydaily(player character){
        if(character.isapplydone()){
            return;
        }
        if(!character.isapplied()){
            if(main.year==2027 && main.month==8 && main.day==1){
                applyseason(character);
            }
            else{
                return;
            }
        }
        int today=main.year*10000+main.month*100+main.day;
        if(!character.isrdphase()){
            if(main.year==2027 && main.month==12 && main.day>=1 && main.day<=15){
                settleearly(character, main.day);
                if(character.isapplydone()){
                    return;
                }
            }
            polish(character);
            if(today==20271231){
                main.print("申请季结束了，你紧张而焦虑地等待着结果");
                main.print("3个月后，RD结果公布了");
                main.year=2028;
                main.month=4;
                main.day=1+(int)(Math.random()*30);
                character.setrdphase(true);
            }
        }
        else{
            rdresult(character);
        }
    }
    /*文书打磨：每天随机5~10所，每所单独询问，接受则精力-3、心情-10、文书+2 */
    public static void polish(player character){
        int today=main.year*10000+main.month*100+main.day;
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
        main.print("今天的文书打磨名单：");
        String[] polishopts=new String[picked.size()];
        for(int i=0; i<picked.size(); i++){
            polishopts[i]=(i+1)+". "+picked.get(i).getName();
        }
        main.printoptions(polishopts);
        for(int i=0; i<picked.size(); i++){
            College c=picked.get(i);
            main.print("是否打磨"+c.getName()+"的文书？（精力-3，心情-10）(Y/N)");
            String read=main.input.nextLine();
            if(read.equals("Y")){
                double q=c.getEssayquality()+2;
                if(q>50){
                    q=50;
                }
                c.setEssayquality(q);
                character.setEnergy(character.getEnergy()-3);
                character.setMood(character.getMood()-10);
                main.print(c.getName()+"的文书质量提升到"+String.format("%.0f", q));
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
            main.print(c.getName()+"的"+round+"结果：收到offer！");
            if(round.equals("ED")){
                character.addApplylist(c.getName());
                character.setapplydone(true);
                main.print("你收到了"+c.getName()+"的ED offer，你决定去"+c.getName()+"。");
            }
        }
        else if(score>=threshold-8){
            c.setResult("delay");
            c.setRound("RD");
            main.print(c.getName()+"的"+round+"结果：被delay到RD轮。");
        }
        else{
            c.setResult("reject");
            main.print(c.getName()+"的"+round+"结果：被拒绝。");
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
            main.print(c.getName()+"的RD结果：收到offer！");
        }
        else{
            c.setResult("reject");
            main.print(c.getName()+"的RD结果：被拒绝。");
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
            main.print("你没有收到任何offer。");
            character.setapplydone(true);
            return;
        }
        main.print("你收到了以下offer：");
        String[] offeropts=new String[offers.size()];
        for(int i=0; i<offers.size(); i++){
            offeropts[i]=(i+1)+". "+offers.get(i).getName();
        }
        main.printoptions(offeropts);
        int choice=readint("请选择你要去的学校（输入序号）：", 1, offers.size());
        character.addApplylist(offers.get(choice-1).getName());
        character.setapplydone(true);
        main.print("你决定去"+offers.get(choice-1).getName()+"。");
    }
    /*是否寒暑假：1/19~2/14，6/24~8/31 */
    public static boolean isvacation(){
        int m=main.month;
        int d=main.day;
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
        main.year=y;
        main.month=m;
        main.day=d;
        int academicstart=(m>=9)?y:y-1;
        main.grade=10+(academicstart-2025);
        if(m>=9 || m==1 || (m==2 && d<15)){
            main.semester=1;
        }
        else{
            main.semester=2;
        }
    }
    /*skip：假期跳到新学期；申请季跳到下一个结果结算日 */
    public static void skip(player character){
        int today=main.year*10000+main.month*100+main.day;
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
                if(main.year==2027 && main.month==12 && main.day>=1 && main.day<=15 && d<main.day){
                    d=main.day;
                }
                if(today>20271215){
                    d=15;
                }
                skipsetdate(2027, 12, d);
                return;
            }
            if(ea!=null){
                int d=eaday;
                if(main.year==2027 && main.month==12 && main.day>=1 && main.day<=15 && d<main.day){
                    d=main.day;
                }
                if(today>20271215){
                    d=15;
                }
                skipsetdate(2027, 12, d);
                return;
            }
            if(!character.isrdphase()){
                main.print("申请季结束了，你紧张而焦虑地等待着结果");
                main.print("3个月后，RD结果公布了");
                main.year=2028;
                main.month=4;
                main.day=1+(int)(Math.random()*30);
                main.grade=12;
                main.semester=2;
                character.setrdphase(true);
                return;
            }
            int nd=adddays(main.year, main.month, main.day, 1);
            skipsetdate(dateyear(nd), datemonth(nd), dateday(nd));
            return;
        }
        if(isvacation()){
            int ty=main.year;
            int tm;
            int td;
            if(main.month==1 || main.month==2){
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
            main.print("期中考试：11月25日、26日、27日（11月28日出分）");
            main.print("期末考试：1月14日、15日、16日（1月19日出分）");
            System.out.println();
        } else {
            main.print("期中考试：3月5日、6日、9日（3月10日出分）");
            main.print("期末考试：6月19日、22日、23日（6月24日出分）");
            System.out.println();
        }
    }

    /* 遗忘机制：每天随机三个科目熟练度-1，不给玩家显示；熟练度最低到0 */
    public static void forget(player character){
        int size=character.getSubjectexpSize();
        if(size<=0){
            return;
        }
        int count=Math.min(3, size);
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

    private static int monthdays(int m){
        int[] days={31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        return days[m-1];
    }
    private static int randomday(java.util.Random rnd, int y, int m){
        return y*10000+m*100+(1+rnd.nextInt(monthdays(m)));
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
        int y=dateyear(date);
        int m=datemonth(date);
        int d=dateday(date);
        int pm=m-1;
        int py=y;
        if(pm==0){
            pm=12;
            py--;
        }
        if(d>monthdays(pm)){
            d=monthdays(pm);
        }
        return py*10000+pm*100+d;
    }
    /* 考试日之后1.5个月：先加一个月（按月底截断），再加15天 */
    private static int addmonthhalf(int date){
        int y=dateyear(date);
        int m=datemonth(date);
        int d=dateday(date);
        int nm=m+1;
        int ny=y;
        if(nm==13){
            nm=1;
            ny++;
        }
        if(d>monthdays(nm)){
            d=monthdays(nm);
        }
        int first=ny*10000+nm*100+d;
        return adddays(dateyear(first), datemonth(first), dateday(first), 15);
    }
    private static String datestr(int date){
        return dateyear(date)+"年"+datemonth(date)+"月"+dateday(date)+"日";
    }

    /* 每日竞赛流程：报名提醒（考试前一个月）→考试日自动参加→结果日公布 */
    public static void contestevent(player character){
        int today=main.year*10000+main.month*100+main.day;
        ArrayList<contest> list=character.getContests();
        for(int i=0; i<list.size(); i++){
            contest c=list.get(i);
            if(c.state.equals("scheduled") && today==c.regdate && c.regdate>=20250901){
                if(!contestcondition(character, c)){
                    c.state="unavailable";
                    continue;
                }
                main.print("竞赛报名："+c.name+"（"+c.subject+"，难度"+formatdiff(c.difficulty)+"）");
                main.print("考试日期："+datestr(c.examdate)+"；结果公布："+datestr(c.resultdate));
                main.print("是否报名？(Y/N)");
                String read=main.input.nextLine();
                if(read.equals("Y")){
                    c.state="registered";
                    main.print("报名成功。");
                }
                else{
                    c.state="declined";
                    main.print("已放弃本次竞赛。");
                }
            }
            else if(c.state.equals("registered") && today==c.examdate){
                c.award=contestresult(character, c);
                c.state="waiting";
                main.print("今天参加了"+c.name+"考试。");
                main.print("考试结束，结果将于"+datestr(c.resultdate)+"公布。");
            }
            else if(c.state.equals("waiting") && today==c.resultdate){
                c.state="done";
                character.addContest(c.name+"（"+dateyear(c.examdate)+"）："+c.award);
                main.print("竞赛结果公布："+c.name+"："+c.award);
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
            return main.grade==10;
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
        subject=aliassubject(subject);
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
}
