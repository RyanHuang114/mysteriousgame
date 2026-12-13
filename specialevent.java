package mysteriousgame;
import mysteriousgame.core.GameIO;
import mysteriousgame.core.GameSession;

import java.util.ArrayList;
import java.util.function.BiConsumer;
import java.util.function.Predicate;

/* 特殊事件集合：以后扩充时在 daily 里加触发条件，并新增对应方法 */
public class specialevent {

    /* 问题列表：每条问题带subject；事件先随机学科，再从该学科的问题里随机抽一个 */
    public static ArrayList<question> questions = new ArrayList<question>();

    static {
        /* 英语（文学是英语的单向别名） */
        questions.add(new question("英语", "英语中“苹果”的单词是什么？", "apple"));
        questions.add(new question("英语", "英语中“书”的单词是什么？", "book"));
        questions.add(new question("英语", "英语中“朋友”的单词是什么？", "friend"));
        questions.add(new question("文学", "英语中“文学”的单词是什么？", "literature"));

        /* 数学 */
        questions.add(new question("数学", "3的平方是多少？", "9"));
        questions.add(new question("数学", "三角形的内角和是多少度？", "180"));
        questions.add(new question("数学", "sin30°的值是多少（用小数表示）？", "0.5"));
        questions.add(new question("数学", "All pink elephants can fly (T/F)", "T"));

        /* 物理 */
        questions.add(new question("物理", "标准大气压下水的沸点是多少摄氏度？", "100"));
        questions.add(new question("物理", "高中物理中重力加速度g通常取多少m/s²？", "9.8"));
        questions.add(new question("物理", "质量2kg、速度3m/s的物体动能是多少焦耳？", "9"));

        /* 化学 */
        questions.add(new question("化学", "水的化学式是什么？", "H2O"));
        questions.add(new question("化学", "空气中体积分数最多的气体化学式是什么？", "N2"));
        questions.add(new question("化学", "原子序数为1的元素元素符号是什么？", "H"));

        /* 生物 */
        questions.add(new question("生物", "人体最大的器官是什么？", "皮肤"));
        questions.add(new question("生物", "细胞进行有氧呼吸的主要场所是什么？", "线粒体"));
        questions.add(new question("生物", "细胞中主要的遗传物质是什么？", "DNA"));

        /* 历史 */
        questions.add(new question("历史", "中国历史上第一个统一的中央集权王朝是什么？", "秦朝"));
        questions.add(new question("历史", "辛亥革命爆发于哪一年？", "1911"));
        questions.add(new question("历史", "第一次世界大战爆发于哪一年？", "1914"));

        /* 地理 */
        questions.add(new question("地理", "世界上面积最大的大洋是什么？", "太平洋"));
        questions.add(new question("地理", "中国最长的河流是什么？", "长江"));
        questions.add(new question("地理", "地球自转一周约多少小时？", "24"));

        /* 政治 */
        questions.add(new question("政治", "我国的根本政治制度是什么？", "人民代表大会制度"));
        questions.add(new question("政治", "我国的根本大法是什么？", "宪法"));
        questions.add(new question("政治", "我国最高国家权力机关是什么？", "全国人民代表大会"));

        /* 体育 */
        questions.add(new question("体育", "足球比赛每队上场多少人？", "11"));
        questions.add(new question("体育", "篮球比赛每队上场多少人？", "5"));
        questions.add(new question("体育", "标准田径跑道一圈多少米？", "400"));

        /* 语文 */
        questions.add(new question("语文", "《静夜思》的作者是谁？", "李白"));
        questions.add(new question("语文", "《西游记》的作者是谁？", "吴承恩"));
        questions.add(new question("语文", "《红楼梦》的作者是谁？", "曹雪芹"));

        /* 计算机 */
        questions.add(new question("计算机", "二进制1010等于十进制多少？", "10"));
        questions.add(new question("计算机", "一个字节等于多少位？", "8"));
        questions.add(new question("计算机", "1KB等于多少字节？", "1024"));

        /* 经济 */
        questions.add(new question("经济", "其他条件不变时，商品价格上升，需求量会减少还是增加？", "减少"));
        questions.add(new question("经济", "GDP的中文全称是什么？", "国内生产总值"));
        questions.add(new question("经济", "通货膨胀通常表现为物价持续上涨还是下跌？", "上涨"));

        /* AP Psychology（额外课程） */
        questions.add(new question("AP Psychology", "巴甫洛夫实验中，狗听到铃声就分泌唾液，这属于哪种条件反射？", "经典条件反射"));
        questions.add(new question("AP Psychology", "马斯洛需求层次理论的最高层是什么？", "自我实现"));
        questions.add(new question("AP Psychology", "神经元之间传递信息的结构叫什么？", "突触"));

        /* AP Music Theory（额外课程） */
        questions.add(new question("AP Music Theory", "C大调的主音是哪个音？", "C"));
        questions.add(new question("AP Music Theory", "一个八度包含多少个半音？", "12"));
        questions.add(new question("AP Music Theory", "4/4拍每小节有几拍？", "4"));
    }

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
                GameIO.print(c.content);
                String[] copts=new String[c.options.length];
                for(int j=0; j<c.options.length; j++){
                    copts[j]=(j+1)+". "+c.options[j];
                }
                GameIO.printOptions(copts);
                int choice=GameIO.getInput().nextInt(1, c.options.length);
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
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;

        /* 报名日 */
        for(int i=0; i<schoolactivities.size(); i++){
            schoolactivity a=schoolactivities.get(i);
            if(today==a.signdate && !hasActivity(character, a.name)){
                GameIO.print(a.signupdesc);
                GameIO.print("是否报名？(Y/N)");
                String read=GameIO.getInput().nextLine();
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
                    GameIO.print(a.prep[st.prepindex]);
                    st.prepindex++;
                }
            }
            if(today==st.activitydate){
                GameIO.print("今天是"+a.name+"活动日。");
                int[] answers=new int[a.choicegroups.length];
                for(int j=0; j<a.choicegroups.length; j++){
                    GameIO.print(a.choicegroups[j]);
                    String[] opts=a.choiceoptions[j];
                    String[] sopts=new String[opts.length];
                    for(int k=0; k<opts.length; k++){
                        sopts[k]=(k+1)+". "+opts[k];
                    }
                    GameIO.printOptions(sopts);
                    answers[j]=GameIO.getInput().nextInt(1, opts.length)-1;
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

        int w=mainline.weekday(GameSession.year, GameSession.month, GameSession.day);

        /* 事件1：周一到周五，基准 1/5，经情景场微调 */
        if(w>=0 && w<=4 && Math.random()<0.2){
            eventLunch(character);
        }

        /* 事件2：基准 1/6 */
        if(Math.random()<1.0/6.0){
            eventClassmateQuestion(character);
        }

        /* 买彩票：基准 1/20 */
        if(Math.random()<1.0/20.0){
            eventLottery(character);
        }

        /* 灵光一现：基准 1/16 */
        if(Math.random()<1.0/16.0){
            eventInspiration(character);
        }
    }

    /* ==================== 无选择事件 ==================== */

    /* 买彩票：1/100中奖，奖金=luckiness*0~1随机数*100+100（万），直接加money，回满心情 */
    static void eventLottery(player character){
        GameIO.print("你买了一张彩票。");
        if(Math.random()<0.01){
            int prize=(int)(character.getLuckiness()*Math.random()*100+100);
            character.setMoney(character.getMoney()+prize);
            character.setMood(character.getMood_max());
            character.setlotterywon(true);
            GameIO.print("中奖了！奖金"+prize+"万，心情回满。");
        }
        else{
            character.setMood(character.getMood()-1);
            GameIO.print("没中奖，心情-1。");
        }
    }

    /* 灵光一现：1/20想通问题，随机学科熟练度+2、心情+2；否则犯糖，心情-1 */
    static void eventInspiration(player character){
        GameIO.print("你灵光一现，突然想到了一个绝妙的idea");
        if(Math.random()<1.0/20.0){
            GameIO.print("你发现这个idea是正确的");
            if(character.getSubjectexpSize()>0){
                GameIO.print("随机学科熟练度+2");
                int idx=(int)(Math.random()*character.getSubjectexpSize());
                character.setSubjectexp(idx, character.getSubjectexp(idx)+2);
            }
            character.setMood(character.getMood()+2);
        }
        else{
            GameIO.print("你发现自己犯糖了");
            GameIO.print("心情-1");
            character.setMood(character.getMood()-1);
        }
    }

    /* ==================== 原有特殊事件 ==================== */

    /* 事件1：食堂/外卖 */
    static void eventLunch(player character){
        GameIO.print("你感到胃袋略显空荡，正在思索是吃食堂还是点外卖");
        GameIO.print("1. 吃食堂");
        GameIO.print("2. 吃外卖");
        int choice=GameIO.getInput().nextInt(1, 2);

        if(choice==2){
            int w=mainline.weekday(GameSession.year, GameSession.month, GameSession.day);
            if(w==1 || w==3){ /* 周二或周四 */
                GameIO.print("太好了，今天可以点外卖，心情+5");
                character.setMood(character.getMood()+5);
            }
            else{
                GameIO.print("法克，今天不能点外卖，心情-5");
                character.setMood(character.getMood()-5);
            }
        }
        else{
            if(Math.random()<0.5){
                GameIO.print("谢特，今天食堂的饭菜简直就是答辩，心情-5");
                character.setMood(character.getMood()-5);
            }
            else{
                GameIO.print("你选择了吃食堂");
            }
        }
    }

    /* 事件2：同学提问；问题列表为空时走“只写问题”的通用分支 */
    static void eventClassmateQuestion(player character){
        ArrayList<classmate> classmates=character.getClassmates();
        ArrayList<String> allcourses=character.getsubjects();
        ArrayList<String> courses=new ArrayList<String>();
        for(int i=0; i<allcourses.size(); i++){
            String course=allcourses.get(i);
            int sidx=mainline.subjectindex(character, course);
            String subject=character.getSubjectname(sidx);
            /* AP Seminar 不作为同学提问的学科 */
            if(subject.equals("AP Seminar")){
                continue;
            }
            courses.add(course);
        }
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
            GameIO.print(cm.getName()+"向你询问了一个"+course+"科目的问题，是否回答？(Y/N)");
            String read=GameIO.getInput().nextLine();
            if(read.equals("Y")){
                GameIO.print("你回答了"+cm.getName()+"的问题，社交经验+2，"+course+"熟练度+2，好感度+2");
                character.setSocialexp(character.getSocialexp()+2);
                character.setSubjectexp(sidx, character.getSubjectexp(sidx)+2);
                cm.setFavorability(cm.getFavorability()+2);
            }
            else{
                GameIO.print("你拒绝了"+cm.getName()+"的问题，好感度-1");
                character.setSocialexp(character.getSocialexp()-2);
                cm.setFavorability(cm.getFavorability()-1);
            }
        }
        else{
            /* 从该学科的问题列表随机抽一个，答案正确/错误/拒绝 */
            question q=pool.get((int)(Math.random()*pool.size()));
            GameIO.print(cm.getName()+"向你询问了一个"+course+"科目的"+q.question+"，是否回答？(Y/N)");
            String read=GameIO.getInput().nextLine();
            if(read.equals("Y")){
                GameIO.print("你的答案是：");
                String ans=GameIO.getInput().nextLine();
                if(ans.trim().equalsIgnoreCase(q.answer.trim())){
                    GameIO.print("你答对了这个问题，社交经验+5，"+course+"熟练度+3，好感度+5");
                    character.setSocialexp(character.getSocialexp()+5);
                    character.setSubjectexp(sidx, character.getSubjectexp(sidx)+3);
                    cm.setFavorability(cm.getFavorability()+5);
                }
                else{
                    GameIO.print("非常不幸，你答错了这个问题，社交经验+1");
                    character.setSocialexp(character.getSocialexp()+1);
                }
            }
            else{
                GameIO.print("你拒绝了"+cm.getName()+"的问题，社交经验-1，好感度-1");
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
