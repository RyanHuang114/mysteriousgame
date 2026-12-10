package mysteriousgame;
import java.util.Scanner;
import java.util.ArrayList;
public class main {
    /*初次启动顺序：是否读档----否----创建角色----输入姓名---创建player---开始前说明(背景信息、控制台命令等)---
    调用mainline启动主线---显示玩家信息---启动计时循环 */
    /*循环顺序：显示时间---调用result判定结局---调用主线判断主线事件---调用result判定支线事件触发---判定事件是否全部完成
    ---进入下一天*/
    /*javac -encoding UTF-8 -d build *.java
java -cp build mysteriousgame.main */
    public static int year;
    public static int month;
    public static int day;
    public static int grade;
    public static int semester;
    public static ArrayList<String> dailyeventlist=new ArrayList<String>();    public static ArrayList<String> futureeventlist=new ArrayList<String>();
    public static ArrayList<Integer> futureeventtime=new ArrayList<Integer>();
    public static gameinput input = new gameinput();
    public static boolean loadedgame=false;
    public static int startskipdate=0;

    /* ==================== 更新日志（手动填写） ==================== */
    public static String[] updatelog = {
        // "2026-12-10：第一条更新日志",
    };
    /* ==================== 后记（手动填写） ==================== */
    public static String[] afterword = {
        // "在这里写后记",
    };
    /* ==================== 开发者名单（手动填写） ==================== */
    public static String[] developers = {
        // "在这里写开发者名单",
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
        for(int i=0; i<options.length; i++){
            System.out.println(options[i]);
        }
    }
    public static void main(String[] args){
        gamewindow.start();
        gameinput.enabled=false;
        showupdatelog();
        
        String read="";
        while(true){
            System.out.println("欢迎进入Mysterious Game, 您是否需要读档? (Y/N，输入skip可跳过若干天)");
            read=input.nextLine();
            if(read.equals("skip")){
                int target=input.nextSkipTarget(2025,9,1);
                if(target!=0){
                    startskipdate=target;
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
                System.out.println("无法识别您的输入，请重新输入");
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
        System.out.println("声明：本游戏与现实无关，不存在对现实人物/主体的任何损害，若游玩时感到不适，请及时退出");
        delay();
        printline();
        futureeventlist.clear();
        futureeventtime.clear();
        game(character);
        

        input.close();
    }
    public static void game(player character){
        gameinput.enabled=true;
        if(!loadedgame){
            year=2025;
            month=9;
            day=1;
            grade=10;
            semester=1;
        }
        loadedgame=false;
        if(startskipdate!=0){
            mainline.skipsetdate(mainline.dateyear(startskipdate), mainline.datemonth(startskipdate), mainline.dateday(startskipdate));
            startskipdate=0;
        }
        while(true){ 
            try{
            show(character);
            if(result.isresult(character)){
                print(character.getName()+"，你已触发结局判定");
                printline();
                break;
            }
            if(grade==12 && month==6){
                print("三年的国际学校生活结束了");
                break;   
            }    
            if(month==9 && day==1 && grade<12){
                print("今天是学期的第一天，你收到了校历:");
                mainline.schedule(1);
                character.setGradecoursestart(character.getsubjects().size());
                choosesubject(character);
                character.addsubject("Pre-AP Literature");
                character.addsubject("AP Language");
                character.addsubject("语文");
                if(grade==10){
                    character.addsubject("历史");
                    character.addsubject("地理");
                }
                else if(grade==11){
                    character.addsubject("历史");
                    character.addsubject("地理");
                    character.addsubject("政治");
                }
            }
            if(month==2 && day==15 && grade<12){
                print("今天是学期的第一天，你收到了校历:");
                mainline.schedule(2);
            }
            dailyeventlist.clear();
            dailyeventlist=mainline.findevents(character, month,day);
            character.setEnergy(character.getLive()/10 - 1);
            character.resetDailygain();
            boolean examday=mainline.isexamday();
            if(!examday){
                mainline.forget(character);
                research.daily(character);
            }
            eventqueue(character, dailyeventlist);


            resolveevents(dailyeventlist, character);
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
            if(!examday){
                research.scan(character);
            }
            achievements.check(character);


            
            addtime();
            savegame.save(character);
            delay();
            printline();
            }
            catch(gameinput.SkipException e){
                dailyeventlist.clear();
                continue;
            }
        } 
        achievements.checkEnd(character);
        print(result.findresult(character));
        showafterword();
        showdevelopers();
        showquery();
        gameinput.enabled=false;
        print("您是否要重新开始游戏？(Y/N)");
        
        String read=main.input.nextLine();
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
            print("你发现了一个事件/任务，请选择是否接受(Y/N):"+events.get(i));
            String read=main.input.nextLine();
            if(read.equals("Y")){
                checkevent(character, events.get(i));
            }
            
        }
        
    }
    public static void showquery(){
        print("感谢您的游玩，为了更好的体验，请您填写以下问卷");
        System.out.println("https://v.wjx.cn/vm/mGGs4KT.aspx");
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
        print(grade+"年级，你可以选择2门AP课程，请在下列选项中选择一个(输入序号)");
        ArrayList<String> apoptions=new ArrayList<String>();
        for(int i=0; i<8; i++){
            if(isapchoosable(character, i)){
                apoptions.add((i+1)+". "+subjectsap[i]);
            }
        }
        if(grade==11){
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
        printoptions(apoptions.toArray(new String[0]));

        int choice=0;
        while(true){
            choice=main.input.nextInt(1, subjectsap.length);
            if(isapchoosable(character, choice-1)){
                break;
            }
            print("不能选择这门课程，请重新输入。");
        }
        character.addsubject(subjectsap[choice-1]);
        print("你选择了"+subjectsap[choice-1]+"作为你"+grade+"年级的第一门AP课程");

        print("请选择第二门AP课程（输入序号，不能与第一门相同）：");
        int choice2=0;
        while(true){
            choice2=main.input.nextInt(1, subjectsap.length);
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
        print("你选择了"+subjectsap[choice2-1]+"作为你"+grade+"年级的第二门AP课程");

        print("现在你需要选择一门数学课程，请在下列选项中选择一个(输入序号)");
        ArrayList<String> mathoptions=new ArrayList<String>();
        if(grade==10){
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
            choicem=main.input.nextInt(1, subjectsmath.length);
            if(mathchoosable(character, choicem-1)){
                break;
            }
            print("不能选择这门课程，请重新输入。");
        }
        character.addsubject(subjectsmath[choicem-1]);
        print("你选择了"+subjectsmath[choicem-1]+"作为你"+grade+"年级的数学课程");

        print("现在你需要选择一门Elective课程，请在下列选项中选择一个(输入序号)");
        ArrayList<String> eleoptions=new ArrayList<String>();
        if(grade==10){
            for(int i=0; i<2; i++){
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
            choicee=main.input.nextInt(1, subjectselective.length);
            if(electivechoosable(character, choicee-1)){
                break;
            }
            print("不能选择这门课程，请重新输入。");
        }
        character.addsubject(subjectselective[choicee-1]);
        print("你选择了"+subjectselective[choicee-1]+"作为你"+grade+"年级的Elective课程");
        print("你已经完成了"+grade+"年级的课程选择，祝你在新学期学习顺利");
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
        else if(character.getsubjects().contains(course)){
            return false;
        }
        if(idx<8){
            return true;
        }
        if(idx==8){
            return grade==11 && isbio(character);
        }
        if(idx==9 || idx==10){
            return grade==11 && !isbio(character);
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
        if(grade==10){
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
        if(grade==10){
            return idx<2;
        }
        return idx>=2;
    }
    public static String[] subjectsap={"AP Chemistry","AP Physics 1","AP Physics 1 & CM","AP CSA", "AP Psychology","AP World History","AP Music Theory","AP Microeconomics", "AP Biology", 
        "AP Human Geography", "AP Macroeconomics"
    };
    public static String[] subjectsmath={"AP Precalculus", "AP Calculus BC", "AP Statistics"};
    public static String[] subjectselective={"Discrete Mathematics", "Biology", "AP Seminar", "Linear Algebra"};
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
        if((day+1)% mon[month-1]==1){
            if((month+1)%12==1){
                day=1;
                month=1;
                year++;
            }
            else{
                day= (day+1)% mon[month-1];
                month++;
            }
        }
        else{
            day++;
        }
        if(month==9 && day==1){
            if(semester==2){
                grade++;
            }
            semester=1;
        }
        if(month==2 && day==15){
            semester=2;
            
        }
    }
    
    public static void show(player character){
        show_time();
        printline();
        show_playerinfo(character);
    }
    public static void show_time(){
        System.out.println(year+"年"+month+"月"+day+"日 "+mainline.weekdayname(mainline.weekday(year,month,day))+"，"+grade+"年级第"+semester+"学期");
    }
    public static void show_playerinfo(player character){
        System.out.println("生命值:"+character.getLive()+"/"+character.getLive_max()+" 心情值:"+character.getMood()+"/"+character.getMood_max()+" GPA:"+String.format("%.2f", character.getLastsemestergpa())+" 身份:"+character.getNationality()+" 金钱:"+character.getMoney());
    }
    public static void printline(){
        System.out.println("----------------------------------------------------------");
    }
    public static void delay(int ms) {

        try {
            Thread.sleep(ms);
        }
        catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

    }
    public static void delay() {

        try {
            Thread.sleep(2500);
        }
        catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

    }
    public static void print(String text) {

    gamewindow.skipLine=false;
    for (int i = 0; i < text.length(); i++) {

        System.out.print(text.charAt(i));

        if (gamewindow.skipLine) {
            if (i + 1 < text.length()) {
                System.out.print(text.substring(i + 1));
            }
            break;
        }

        try {
            Thread.sleep(25);
        }
        catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
    }

    System.out.println();
    }
}
