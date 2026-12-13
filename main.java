package mysteriousgame;
import mysteriousgame.core.GameSession;
import mysteriousgame.core.GameIO;
import mysteriousgame.core.CalendarMath;
import java.util.ArrayList;
import mysteriousgame.ui.GameUI;
import mysteriousgame.ui.ConsoleUI;
public class main {
    /*初次启动顺序：是否读档----否----创建角色----输入姓名---创建player---开始前说明(背景信息、控制台命令等)---
    调用mainline启动主线---显示玩家信息---启动计时循环 */
    /*循环顺序：显示时间---调用result判定结局---调用主线判断主线事件---调用result判定支线事件触发---判定事件是否全部完成
    ---进入下一天*/
    /*javac -encoding UTF-8 -d build *.java
java -cp build mysteriousgame.main */
    /* 时钟、事件列表、读档标记和当前玩家在 GameSession。 */
    public static GameUI ui = new ConsoleUI();
    /* 输入半边的旧名称；与 ui 指向同一个界面对象。 */
    public static GameUI input = ui;
    static {
        GameIO.setUI(ui);
    }

    /* ==================== 更新日志（手动填写） ==================== */
    public static String[] updatelog = {
        "Mysterioug Game v1.1.0 更新日志",
        "本次更新包含以下内容：",
        "增加了：存档功能，科研系统，作弊系统，竞赛系统，成就系统，以及部分支线事件，包括npc互动与特殊事件",
        "修复了：选课系统bug，每日课程显示bug与随机数bug，结局判定bug，更新了部分事件的判定逻辑并修改了一些事件",
        "下次更新预告：社团系统，npc互动系统，更多的支线事件与特殊事件。",
        "我们预计将在下个版本或下下个版本中加入恋爱支线与web图形化界面；",
        "如果您使用的是web版本，请手动保存存档文件，关闭浏览器后本地数据将会丢失",
        "若您对游戏有更多建议，可以填写问卷https://v.wjx.cn/vm/mGGs4KT.aspx 或联系策划组成员"
    };
    /* ==================== 后记（手动填写） ==================== */
    public static String[] afterword = {
        "这是一个非常初步的版本，我们预计将在未来的版本中逐步完善游戏，增强对现实的模拟，并加入图形化界面",
        "无论通过什么方式，但是感谢你玩到这里触发结局。笔者制作这个游戏的初衷有二，其一是为了让非国际学校的",
        "同学体验国际学校生活，其二则是为了讽刺现实。无论是特殊结局还是特殊事件，笔者希望现实中的你能对这些",
        "“特殊事件”多多留心，并在适当的时候做出你认为正确的选择。",
        "现实是残酷而黑暗的，笔者在游戏里唯二体现这一点的只有不设保底的随机事件与上面提及过的特殊结局和特殊事件",
        "《三体》中的宇宙在过去是12维的田园时代，现在是三维，而未来则是难以想象的二维。笔者不敢说黑暗森林是否真的",
        "在现实中存在——毕竟现实里抱有善意的人依然在释放他们的温暖——然而我们不可忽略的是，现实世界里自然选择般的竞争与",
        "先天的不公无处不在。十年前的国际生想要申请到一所好的大学只需要考5门AP，考一个托福和sat，也不需要多么丰富的",
        "活动或竞赛履历；而如今，一篇科研论文，数个不同的竞赛，人均10门的ap，6.0的托福和1550的sat已经成为申请的标配",
        "这到底是一种“通货膨胀”还是现实世界的维度降低，我们无从得知。",
        "Never-the-less, 在无限美好的黄昏之后，是光天化日的黑夜。"
    };
    /* ==================== 开发者名单（手动填写） ==================== */
    public static String[] developers = {
        "架构与游戏设计：Ryan Huang",
        "代码：Ryan Huang & Deepseek",
        "策划组：Ryan Huang, Chip Sun, Sean Li, Alice Liu, Sophie Chen, Tori Zhu, Deepseek"
    };

    public static void showupdatelog(){
        printline();
        print("更新日志");
        if(updatelog.length==0){
            print("（待填写）");
        }
        for(int i=0; i<updatelog.length; i++){
            print(updatelog[i]);
        }
        printline();
    }

    public static void showafterword(){
        printline();
        print("后记");
        if(afterword.length==0){
            print("（待填写）");
        }
        for(int i=0; i<afterword.length; i++){
            print(afterword[i]);
        }
    }

    public static void showdevelopers(){
        printline();
        print("开发者名单");
        if(developers.length==0){
            print("（待填写）");
        }
        for(int i=0; i<developers.length; i++){
            print(developers[i]);
        }
        printline();
    }

    /* 选项一次性全部输出，不走逐字打印 */
    public static void printoptions(String[] options){
        GameIO.printOptions(options);
    }

    /* ==================== 入口与 UI 安装 ==================== */

    /** 兼容旧入口：桌面版（Swing 窗口）。实现委托给 desktopLauncher。 */
    public static void main(String[] args){
        desktopLauncher.launch(args);
    }

    /** 当前界面抽象。 */
    public static GameUI getUI(){
        return ui;
    }

    /** 安装界面：同时作为输出、输入和手动存档回调的提供者。 */
    public static void installUI(GameUI newUI){
        if(newUI==null){
            return;
        }
        ui=newUI;
        input=newUI;
        GameIO.setUI(newUI);
        newUI.setSaveHandler(new java.util.function.BooleanSupplier(){
            public boolean getAsBoolean(){
                return manualsave();
            }
        });
    }

    /** 手动存档：保存当前 player + 完整时钟/事件列表；不消耗任何待输入内容。 */
    public static boolean manualsave(){
        player p=GameSession.currentplayer;
        if(p==null){
            return false;
        }
        return savegame.save(p);
    }

    /** 运行游戏应用（更新日志/读档菜单/建角色/主循环）；不包含任何界面创建代码。 */
    public static void runApp(){
        input.setSkipEnabled(false);
        showupdatelog();
        
        String read="";
        while(true){
            println("欢迎进入Mysterious Game, 您是否需要读档? (Y/N，输入skip可跳过若干天)");
            read=input.nextLine();
            if(read.equals("skip")){
                int target=input.nextSkipTarget(2025,9,1);
                if(target!=0){
                    GameSession.startskipdate=target;
                    read="N";
                    break;
                }
                continue;
            }
            if(read.equals("Y")){
                break;
            }
            else if(read.equals("N")){
                break;
            }
            else{
                println("无法识别您的输入，请重新输入");
            }
        }
        if(read.equals("Y")){
            player loaded=savegame.load();
            if(loaded!=null){
                print("读档成功，欢迎回来，"+loaded.getName()+"。");
                game(loaded);
                input.close();
                return;
            }
            print("没有找到存档或存档损坏，将开始新游戏。");
        }
        print("新玩家，欢迎您，正在为您创建角色");
        delay();
        print("欢迎来到Shanghai Jiangrui International School(SJRIS)");
        delay(500);
        print("你是一名10年级新生，你将在这所学校度过作为国际学校学生的三年生活");
        delay(500);
        print("作为一名国际学校学生，你的生活自由度将是“前所未有”的，请你随着主线剧情，自由探索");
        delay(500);
        print("对了，我们还不知道你叫什么名字呢，请输入你的名字");
        read=input.nextLine();
        player character = new player(read);
        print("太好了，欢迎你，"+character.getName()+" !");
        delay(500);
        print("让我们开始吧!");
        delay(250);
        println("声明：本游戏与现实无关，不存在对现实人物/主体的任何损害，若游玩时感到不适，请及时退出");
        delay();
        printline();
        GameSession.futureeventlist.clear();
        GameSession.futureeventtime.clear();
        game(character);
        

        input.close();
    }
    public static void game(player character){
        input.setSkipEnabled(true);
        GameSession.currentplayer=character;
        if(!GameSession.loadedgame){
            GameSession.year=2025;
            GameSession.month=9;
            GameSession.day=1;
            GameSession.grade=10;
            GameSession.semester=1;
        }
        GameSession.loadedgame=false;
        if(GameSession.startskipdate!=0){
            mainline.skipsetdate(mainline.dateyear(GameSession.startskipdate), mainline.datemonth(GameSession.startskipdate), mainline.dateday(GameSession.startskipdate));
            GameSession.startskipdate=0;
        }
        while(true){ 
            try{
            show(character);
            if(result.isresult(character)){
                print(character.getName()+"，你已触发结局判定");
                printline();
                break;
            }
            if(GameSession.grade==12 && GameSession.month==6){
                print("三年的国际学校生活结束了");
                break;   
            }    
            if(GameSession.month==9 && GameSession.day==1 && GameSession.grade<12){
                print("今天是学期的第一天，你收到了校历:");
                mainline.schedule(1);
                character.setGradecoursestart(character.getsubjects().size());
                choosesubject(character);
                character.addsubject("Pre-AP Literature");
                character.addsubject("AP Language");
                character.addsubject("语文");
                if(GameSession.grade==10){
                    character.addsubject("历史");
                    character.addsubject("地理");
                }
                else if(GameSession.grade==11){
                    character.addsubject("历史");
                    character.addsubject("地理");
                    character.addsubject("政治");
                }
            }
            if(GameSession.month==2 && GameSession.day==15 && GameSession.grade<12){
                print("今天是学期的第一天，你收到了校历:");
                mainline.schedule(2);
            }
            if(GameSession.month==5 && GameSession.day==1 && GameSession.grade<12 && !character.isapdone()){
                print("AP考试月来了，你正在参加AP考试");
                character.setapdone(true);
                mainline.skipsetdate(GameSession.year, 6, 1);
                continue;
            }
            GameSession.dailyeventlist.clear();
            GameSession.dailyeventlist=mainline.findevents(character, GameSession.month,GameSession.day);
            character.setEnergy(mainline.dailyenergy(character.getLive()));
            mainline.beginEnergyDay();
            character.resetDailygain();
            boolean examday=mainline.isexamday();
            if(!examday){
                mainline.forget(character);
                research.daily(character);
            }
            research.checkevents(character);
            eventqueue(character, GameSession.dailyeventlist);


            resolveevents(GameSession.dailyeventlist, character);
            if(!examday){
                mainline.examevents(character);
            }
            mainline.contestevent(character);
            if(!examday){
                cheatevent.daily(character);
                specialevent.daily(character);
            }
            mainline.applydaily(character);
            mainline.energysettle(character);
            mainline.suddendeath(character);
            if(!examday){
                research.scan(character);
            }
            achievements.check(character);


            
            addtime();
            savegame.save(character);
            delay();
            printline();
            }
            catch(GameUI.SkipException e){
                if(e.targetDate!=0){
                    mainline.skipsetdate(CalendarMath.dateyear(e.targetDate), CalendarMath.datemonth(e.targetDate), CalendarMath.dateday(e.targetDate));
                }
                GameSession.dailyeventlist.clear();
                continue;
            }
        } 
        achievements.checkEnd(character);
        print(result.findresult(character));
        showafterword();
        showdevelopers();
        showquery();
        input.setSkipEnabled(false);
        print("您是否要重新开始游戏？(Y/N)");
        
        String read=GameIO.getInput().nextLine();
        if(read.equals("Y")){
            main.main(subjectsap);
        }
        else{
            print("感谢您的游玩，祝您生活愉快");
        }
        input.close();
    }
    public static void resolveevents(ArrayList<String> events, player character){
        if(!events.isEmpty()){
            print("你来到学校，触发了以下事件：");
        }
        
        for(int i=0; i<events.size(); i++){
            String event=events.get(i);
            if(event.equals("期中考试") || event.equals("期中出分")
                    || event.equals("期末考试") || event.equals("期末出分")
                    || event.equals("AP报名") || event.equals("AP出分")){
                checkevent(character, event);
                continue;
            }
            if(event.equals("上课") && character.isSeriousweek()){
                int today=GameSession.year*10000+GameSession.month*100+GameSession.day;
                if(today<=character.getSeriousweekend()){
                    checkevent(character, event);
                    continue;
                }
                character.setSeriousweek(false);
            }
            print("你发现了一个事件/任务，请选择是否接受(Y/N):"+event);
            String read=GameIO.getInput().nextLine();
            if(read.equals("Y")){
                if(event.equals("上课") && mainline.weekday(GameSession.year, GameSession.month, GameSession.day)==0
                        && !character.isSeriousweek()){
                    print("这一周都认真上课吗？(Y/N)");
                    String week=GameIO.getInput().nextLine();
                    if(week.equals("Y")){
                        character.setSeriousweek(true);
                        int w=mainline.weekday(GameSession.year, GameSession.month, GameSession.day);
                        character.setSeriousweekend(mainline.adddays(GameSession.year, GameSession.month, GameSession.day, 6-w));
                        print("这一周你都会认真上课。");
                    }
                }
                checkevent(character, event);
            }
            
        }
        
    }
    public static void showquery(){
        print("感谢您的游玩，为了更好的体验，请您填写以下问卷");
        println("https://v.wjx.cn/vm/mGGs4KT.aspx");
    }
    public static void eventqueue(player character, ArrayList<String> events){
        if(mainline.isschoolday() && !mainline.isexamperiod()){
            events.add("上课");
            if((int)(Math.random()*15)==2){
                events.add("体育课");
            }
        }

    }
    public static void checkevent(player character, String event){
        if(event.equals("期中考试")){
            mainline.midtermday(character);
        }
        else if(event.equals("期中出分")){
            mainline.midterm(character);
        }
        else if(event.equals("期末考试")){
            mainline.finalday(character);
        }
        else if(event.equals("期末出分")){
            mainline.finalexam(character);
        }
        else if(event.equals("AP报名")){
            mainline.apregistration(character);
        }
        else if(event.equals("AP出分")){
            mainline.apresults(character);
        }
        else if(event.equals("SAT(stupid american test)")){
            mainline.sat(character);
        }
        else if(event.equals("TOEFL")){
            mainline.toefl(character);
        }
        else if(event.equals("体育课")){
            mainline.PE(character);
        }
        else if(event.equals("Apply College")){
            mainline.applycollege(character);
        }
        else if(event.equals("上课")){
            mainline.dailylesson(character);
        }
    }
    public static void choosesubject(player character){
        print(GameSession.grade+"年级，你可以选择2门AP课程，请在下列选项中选择一个(输入序号)");
        ArrayList<String> apoptions=new ArrayList<String>();
        for(int i=0; i<8; i++){
            if(isapchoosable(character, i)){
                apoptions.add((i+1)+". "+subjectsap[i]);
            }
        }
        if(GameSession.grade==11){
            if(isbio(character)){
                if(isapchoosable(character, 8)){
                    apoptions.add("9. "+subjectsap[8]);
                }
            }
            else{
                for(int i=9; i<11; i++){
                    if(isapchoosable(character, i)){
                        apoptions.add((i+1)+". "+subjectsap[i]);
                    }
                }
            }
        }
        if(GameSession.grade==11){
            for(int i=11; i<subjectsap.length; i++){
                if(isapchoosable(character, i)){
                    apoptions.add((i+1)+". "+subjectsap[i]);
                }
            }
        }
        printoptions(apoptions.toArray(new String[0]));

        int choice=0;
        while(true){
            choice=GameIO.getInput().nextInt(1, subjectsap.length);
            if(isapchoosable(character, choice-1)){
                break;
            }
            print("不能选择这门课程，请重新输入。");
        }
        character.addsubject(subjectsap[choice-1]);
        print("你选择了"+subjectsap[choice-1]+"作为你"+GameSession.grade+"年级的第一门AP课程");

        print("请选择第二门AP课程（输入序号，不能与第一门相同）：");
        int choice2=0;
        while(true){
            choice2=GameIO.getInput().nextInt(1, subjectsap.length);
            if(choice2==choice){
                print("不能与第一门AP课程相同，请重新输入。");
                continue;
            }
            if(isapchoosable(character, choice2-1)){
                break;
            }
            print("不能选择这门课程，请重新输入。");
        }
        character.addsubject(subjectsap[choice2-1]);
        print("你选择了"+subjectsap[choice2-1]+"作为你"+GameSession.grade+"年级的第二门AP课程");

        print("现在你需要选择一门数学课程，请在下列选项中选择一个(输入序号)");
        ArrayList<String> mathoptions=new ArrayList<String>();
        if(GameSession.grade==10){
            for(int i=0; i<2; i++){
                if(mathchoosable(character, i)){
                    mathoptions.add((i+1)+". "+subjectsmath[i]);
                }
            }
        }
        else{
            for(int i=1; i<3; i++){
                if(mathchoosable(character, i)){
                    mathoptions.add((i+1)+". "+subjectsmath[i]);
                }
            }
        }
        printoptions(mathoptions.toArray(new String[0]));
        int choicem=0;
        while(true){
            choicem=GameIO.getInput().nextInt(1, subjectsmath.length);
            if(mathchoosable(character, choicem-1)){
                break;
            }
            print("不能选择这门课程，请重新输入。");
        }
        character.addsubject(subjectsmath[choicem-1]);
        print("你选择了"+subjectsmath[choicem-1]+"作为你"+GameSession.grade+"年级的数学课程");

        print("现在你需要选择一门Elective课程，请在下列选项中选择一个(输入序号)");
        ArrayList<String> eleoptions=new ArrayList<String>();
        if(GameSession.grade==10){
            for(int i=0; i<subjectselective.length; i++){
                if(electivechoosable(character, i)){
                    eleoptions.add((i+1)+". "+subjectselective[i]);
                }
            }
        }
        else{
            for(int i=2; i<4; i++){
                if(electivechoosable(character, i)){
                    eleoptions.add((i+1)+". "+subjectselective[i]);
                }
            }
        }
        printoptions(eleoptions.toArray(new String[0]));
        int choicee=0;
        while(true){
            choicee=GameIO.getInput().nextInt(1, subjectselective.length);
            if(electivechoosable(character, choicee-1)){
                break;
            }
            print("不能选择这门课程，请重新输入。");
        }
        character.addsubject(subjectselective[choicee-1]);
        print("你选择了"+subjectselective[choicee-1]+"作为你"+GameSession.grade+"年级的Elective课程");
        print("你已经完成了"+GameSession.grade+"年级的课程选择，祝你在新学期学习顺利");
    }

    /* 某门AP是否可选：不能重复选，10年级选过的11年级不能再选，9~11按年级/生物先修限制 */
    static boolean isapchoosable(player character, int idx){
        if(idx<0 || idx>=subjectsap.length){
            return false;
        }
        String course=subjectsap[idx];
        /* AP Physics 1 与 AP Physics 1 & CM 视为同一门AP，不能跨年级重复 */
        if(course.equals("AP Physics 1") || course.equals("AP Physics 1 & CM")){
            if(character.getsubjects().contains("AP Physics 1")
                    || character.getsubjects().contains("AP Physics 1 & CM")){
                return false;
            }
        }
        else if(course.equals("AP Physics 2") || course.equals("AP Physics 2 & CEM")){
            if(character.getsubjects().contains("AP Physics 2")
                    || character.getsubjects().contains("AP Physics 2 & CEM")){
                return false;
            }
        }
        else if(character.getsubjects().contains(course)){
            return false;
        }
        if(idx<8){
            return true;
        }
        if(idx==8){
            return GameSession.grade==11 && isbio(character);
        }
        if(idx==9 || idx==10){
            return GameSession.grade==11 && !isbio(character);
        }
        if(idx>=11 && idx<subjectsap.length){
            return GameSession.grade==11;
        }
        return false;
    }

    static boolean mathchoosable(player character, int idx){
        if(idx<0 || idx>=subjectsmath.length){
            return false;
        }
        if(character.getsubjects().contains(subjectsmath[idx])){
            return false;
        }
        if(GameSession.grade==10){
            return idx<2;
        }
        return idx>=1;
    }

    static boolean electivechoosable(player character, int idx){
        if(idx<0 || idx>=subjectselective.length){
            return false;
        }
        if(character.getsubjects().contains(subjectselective[idx])){
            return false;
        }
        if(GameSession.grade==10){
            return idx==0 || idx==1 || idx==4;
        }
        return idx==2 || idx==3;
    }
    public static String[] subjectsap={"AP Chemistry","AP Physics 1","AP Physics 1 & CM","AP CSA", "AP Psychology","AP World History","AP Music Theory","AP Microeconomics", "AP Biology", 
        "AP Human Geography", "AP Macroeconomics", "AP Environmental Science", "AP European History", "AP Art History",
        "AP Physics 2", "AP Physics 2 & CEM"
    };
    public static String[] subjectsmath={"AP Precalculus", "AP Calculus BC", "AP Statistics"};
    public static String[] subjectselective={"Discrete Mathematics", "Biology", "AP Seminar", "Linear Algebra", "有机化学"};
    public static boolean isbio(player character){
        if(character.getsubjects().contains("Biology")){
            return true;
        }
        else{
            return false;
        }
    }
    public static void addtime(){
        
        int[] mon={31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        if((GameSession.day+1)% mon[GameSession.month-1]==1){
            if((GameSession.month+1)%12==1){
                GameSession.day=1;
                GameSession.month=1;
                GameSession.year++;
            }
            else{
                GameSession.day= (GameSession.day+1)% mon[GameSession.month-1];
                GameSession.month++;
            }
        }
        else{
            GameSession.day++;
        }
        if(GameSession.month==9 && GameSession.day==1){
            if(GameSession.semester==2){
                GameSession.grade++;
            }
            GameSession.semester=1;
        }
        if(GameSession.month==2 && GameSession.day==15){
            GameSession.semester=2;
            
        }
    }
    
    public static void show(player character){
        show_time();
        printline();
        show_playerinfo(character);
    }
    public static void show_time(){
        println(GameSession.year+"年"+GameSession.month+"月"+GameSession.day+"日 "+mainline.weekdayname(mainline.weekday(GameSession.year,GameSession.month,GameSession.day))+"，"+GameSession.grade+"年级第"+GameSession.semester+"学期");
    }
    public static void show_playerinfo(player character){
        println("生命值:"+character.getLive()+"/"+character.getLive_max()+" 心情值:"+character.getMood()+"/"+character.getMood_max()+" GPA:"+String.format("%.2f", character.getLastsemestergpa())+" 身份:"+character.getNationality()+" 金钱:"+character.getMoney());
    }
    public static void printline(){
        println("----------------------------------------------------------");
    }
    public static void delay(int ms) {
        GameIO.delay(ms);
    }
    public static void delay() {
        GameIO.delay();
    }
    /* ==================== 输出门面：事件逻辑只依赖 ui 抽象 ==================== */

    public static void print(String text) {
        GameIO.print(text);
    }

    public static void println(String text) {
        GameIO.println(text);
    }

    public static void newline() {
        GameIO.newline();
    }
}
