package mysteriousgame;

import java.util.ArrayList;
import java.util.function.BiConsumer;
import java.util.function.Predicate;

/* 特殊事件集合：以后扩充时在 daily 里加触发条件，并新增对应方法 */
public class specialevent {

    /* 问题列表：每条问题带subject；事件先随机学科，再从该学科的问题里随机抽一个 */
    public static ArrayList<question> questions = new ArrayList<question>();

    /* ==================== 需要玩家做选择的特殊事件 ==================== */

    /* 冲突事件列表：先留空。每个冲突有：触发条件、内容、选项、选项对应的结算 */
    public static ArrayList<conflict> conflicts = new ArrayList<conflict>();

    public static class conflict {
        public Predicate<player> condition;
        public String content;
        public String[] options;
        public BiConsumer<player, Integer> effect; /* 第二个参数是选中的选项下标(0开始) */

        public conflict(Predicate<player> condition, String content, String[] options, BiConsumer<player, Integer> effect){
            this.condition = condition;
            this.content = content;
            this.options = options;
            this.effect = effect;
        }
    }

    static void checkConflicts(player character){
        for(int i=0; i<conflicts.size(); i++){
            conflict c=conflicts.get(i);
            if(c.condition.test(character)){
                main.print(c.content);
                String[] copts=new String[c.options.length];
                for(int j=0; j<c.options.length; j++){
                    copts[j]=(j+1)+". "+c.options[j];
                }
                main.printoptions(copts);
                int choice=main.input.nextInt(1, c.options.length);
                if(c.effect != null){
                    c.effect.accept(character, choice-1);
                }
                return;
            }
        }
    }

    /* 学校活动列表：先留空。每个活动有报名日、活动日、报名说明、报名后到活动日之间的准备内容、活动日的多组选择及结算 */
    public static ArrayList<schoolactivity> schoolactivities = new ArrayList<schoolactivity>();

    public static class schoolactivity {
        public String name;
        public int signdate;
        public int activitydate;
        public String signupdesc;
        public String[] prep;             /* 报名后到活动日之间，每天依次显示一条；可以为空 */
        public String[] choicegroups;     /* 活动日每组选择的提示 */
        public String[][] choiceoptions;  /* 每组选择的选项 */
        public BiConsumer<player, int[]> effect; /* 参数是玩家在活动日每组选择的选项下标 */

        public schoolactivity(String name, int signdate, int activitydate, String signupdesc,
                String[] prep, String[] choicegroups, String[][] choiceoptions, BiConsumer<player, int[]> effect){
            this.name = name;
            this.signdate = signdate;
            this.activitydate = activitydate;
            this.signupdesc = signupdesc;
            this.prep = prep;
            this.choicegroups = choicegroups;
            this.choiceoptions = choiceoptions;
            this.effect = effect;
        }
    }

    public static class schoolactivitystate implements java.io.Serializable {
        private static final long serialVersionUID = 1L;
        public String name;
        public int signdate;
        public int activitydate;
        public int prepindex;
    }

    static void checkSchoolActivities(player character){
        int today=main.year*10000+main.month*100+main.day;

        /* 报名日 */
        for(int i=0; i<schoolactivities.size(); i++){
            schoolactivity a=schoolactivities.get(i);
            if(today==a.signdate && !hasActivity(character, a.name)){
                main.print(a.signupdesc);
                main.print("是否报名？(Y/N)");
                String read=main.input.nextLine();
                if(read.equals("Y")){
                    schoolactivitystate st=new schoolactivitystate();
                    st.name=a.name;
                    st.signdate=a.signdate;
                    st.activitydate=a.activitydate;
                    character.getActivitystates().add(st);
                }
            }
        }

        /* 已报名：报名后到活动日之间的准备，以及活动日当天 */
        for(int i=character.getActivitystates().size()-1; i>=0; i--){
            schoolactivitystate st=character.getActivitystates().get(i);
            schoolactivity a=findActivity(st.name);
            if(a==null){
                character.getActivitystates().remove(i);
                continue;
            }
            if(today>st.signdate && today<st.activitydate){
                if(a.prep != null && st.prepindex<a.prep.length){
                    main.print(a.prep[st.prepindex]);
                    st.prepindex++;
                }
            }
            if(today==st.activitydate){
                main.print("今天是"+a.name+"活动日。");
                int[] answers=new int[a.choicegroups.length];
                for(int j=0; j<a.choicegroups.length; j++){
                    main.print(a.choicegroups[j]);
                    String[] opts=a.choiceoptions[j];
                    String[] sopts=new String[opts.length];
                    for(int k=0; k<opts.length; k++){
                        sopts[k]=(k+1)+". "+opts[k];
                    }
                    main.printoptions(sopts);
                    answers[j]=main.input.nextInt(1, opts.length)-1;
                }
                if(a.effect != null){
                    a.effect.accept(character, answers);
                }
                character.getActivitystates().remove(i);
            }
        }
    }

    static boolean hasActivity(player character, String name){
        for(int i=0; i<character.getActivitystates().size(); i++){
            if(character.getActivitystates().get(i).name.equals(name)){
                return true;
            }
        }
        return false;
    }

    static schoolactivity findActivity(String name){
        for(int i=0; i<schoolactivities.size(); i++){
            if(schoolactivities.get(i).name.equals(name)){
                return schoolactivities.get(i);
            }
        }
        return null;
    }

    /* ==================== 每日入口 ==================== */

    public static void daily(player character){
        checkConflicts(character);
        checkSchoolActivities(character);

        int w=mainline.weekday(main.year, main.month, main.day);

        /* 事件1：周一到周五，每天1/5概率 */
        if(w>=0 && w<=4 && Math.random()<0.2){
            eventLunch(character);
        }

        /* 事件2：每天1/6概率 */
        if(Math.random()<1.0/6.0){
            eventClassmateQuestion(character);
        }

        /* 买彩票：每天1/20概率 */
        if(Math.random()<1.0/20.0){
            eventLottery(character);
        }

        /* 灵光一现：每天1/16概率 */
        if(Math.random()<1.0/16.0){
            eventInspiration(character);
        }
    }

    /* ==================== 无选择事件 ==================== */

    /* 买彩票：1/100中奖，奖金=luckiness*0~1随机数*100+100（万），直接加money，回满心情 */
    static void eventLottery(player character){
        main.print("你买了一张彩票。");
        if(Math.random()<0.01){
            int prize=(int)(character.getLuckiness()*Math.random()*100+100);
            character.setMoney(character.getMoney()+prize);
            character.setMood(character.getMood_max());
            character.setlotterywon(true);
            main.print("中奖了！奖金"+prize+"万，心情回满。");
        }
        else{
            character.setMood(character.getMood()-1);
            main.print("没中奖，心情-1。");
        }
    }

    /* 灵光一现：1/20想通问题，随机学科熟练度+2、心情+2；否则犯糖，心情-1 */
    static void eventInspiration(player character){
        main.print("你灵光一现，突然想到了一个绝妙的idea");
        if(Math.random()<1.0/20.0){
            main.print("你发现这个idea是正确的");
            if(character.getSubjectexpSize()>0){
                main.print("随机学科熟练度+2");
                int idx=(int)(Math.random()*character.getSubjectexpSize());
                character.setSubjectexp(idx, character.getSubjectexp(idx)+2);
            }
            character.setMood(character.getMood()+2);
        }
        else{
            main.print("你发现自己犯糖了");
            main.print("心情-1");
            character.setMood(character.getMood()-1);
        }
    }

    /* ==================== 原有特殊事件 ==================== */

    /* 事件1：食堂/外卖 */
    static void eventLunch(player character){
        main.print("你感到胃袋略显空荡，正在思索是吃食堂还是点外卖");
        main.print("1. 吃食堂");
        main.print("2. 吃外卖");
        int choice=main.input.nextInt(1, 2);

        if(choice==2){
            int w=mainline.weekday(main.year, main.month, main.day);
            if(w==1 || w==3){ /* 周二或周四 */
                main.print("太好了，今天可以点外卖，心情+5");
                character.setMood(character.getMood()+5);
            }
            else{
                main.print("法克，今天不能点外卖，心情-5");
                character.setMood(character.getMood()-5);
            }
        }
        else{
            if(Math.random()<0.5){
                main.print("谢特，今天食堂的饭菜简直就是答辩，心情-5");
                character.setMood(character.getMood()-5);
            }
            else{
                main.print("你选择了吃食堂");
            }
        }
    }

    /* 事件2：同学提问；问题列表为空时走“只写问题”的通用分支 */
    static void eventClassmateQuestion(player character){
        ArrayList<classmate> classmates=character.getClassmates();
        ArrayList<String> courses=character.getsubjects();
        if(classmates.isEmpty() || courses.isEmpty()){
            return;
        }

        classmate cm=classmates.get((int)(Math.random()*classmates.size()));
        String course=courses.get((int)(Math.random()*courses.size()));
        int sidx=mainline.subjectindex(character, course);
        String subject=character.getSubjectname(sidx);
        ArrayList<question> pool=questionsFor(subject);
        boolean useList=!pool.isEmpty() && Math.random()<0.5;

        if(!useList){
            /* 只写“问题”的通用分支 */
            main.print(cm.getName()+"向你询问了一个"+course+"科目的问题，是否回答？(Y/N)");
            String read=main.input.nextLine();
            if(read.equals("Y")){
                main.print("你回答了"+cm.getName()+"的问题，社交经验+2，"+course+"熟练度+2，好感度+2");
                character.setSocialexp(character.getSocialexp()+2);
                character.setSubjectexp(sidx, character.getSubjectexp(sidx)+2);
                cm.setFavorability(cm.getFavorability()+2);
            }
            else{
                main.print("你拒绝了"+cm.getName()+"的问题，好感度-1");
                character.setSocialexp(character.getSocialexp()-2);
                cm.setFavorability(cm.getFavorability()-1);
            }
        }
        else{
            /* 从该学科的问题列表随机抽一个，答案正确/错误/拒绝 */
            question q=pool.get((int)(Math.random()*pool.size()));
            main.print(cm.getName()+"向你询问了一个"+course+"科目的"+q.question+"，是否回答？(Y/N)");
            String read=main.input.nextLine();
            if(read.equals("Y")){
                main.print("你的答案是：");
                String ans=main.input.nextLine();
                if(ans.trim().equalsIgnoreCase(q.answer.trim())){
                    main.print("你答对了这个问题，社交经验+5，"+course+"熟练度+3，好感度+5");
                    character.setSocialexp(character.getSocialexp()+5);
                    character.setSubjectexp(sidx, character.getSubjectexp(sidx)+3);
                    cm.setFavorability(cm.getFavorability()+5);
                }
                else{
                    main.print("非常不幸，你答错了这个问题，社交经验+1");
                    character.setSocialexp(character.getSocialexp()+1);
                }
            }
            else{
                main.print("你拒绝了"+cm.getName()+"的问题，社交经验-1，好感度-1");
                character.setSocialexp(character.getSocialexp()-1);
                cm.setFavorability(cm.getFavorability()-1);
            }
        }
    }

    static ArrayList<question> questionsFor(String subject){
        ArrayList<question> list=new ArrayList<question>();
        for(int i=0; i<questions.size(); i++){
            if(mainline.aliassubject(questions.get(i).subject).equals(subject)){
                list.add(questions.get(i));
            }
        }
        return list;
    }
}
