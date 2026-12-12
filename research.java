package mysteriousgame;

import java.util.ArrayList;
import java.util.Collections;

/* 科研支线框架：主题列表先留空，以后往 researchtopics 里加 */
public class research {

    /* 研究主题列表 */
    public static ArrayList<researchtopic> researchtopics = new ArrayList<researchtopic>();

    static {
        /* 英语（论文） */
        researchtopics.add(new researchtopic("英语", "中英网络流行语的翻译与校园接受度调查", 3.0, 25, 4.0, 4.0));
        researchtopics.add(new researchtopic("英语", "英文小说改编电影的字幕文化词翻译比较", 4.0, 30, 5.0, 5.0));
        researchtopics.add(new researchtopic("英语", "中学生英语口语焦虑与课堂发言意愿调查", 3.0, 30, 4.5, 4.0));
        /* 数学 */
        researchtopics.add(new researchtopic("数学", "校园垃圾分类点的最短路线与选址优化", 5.0, 30, 5.0, 5.0));
        researchtopics.add(new researchtopic("数学", "中学生睡眠时间与考试成绩的统计分析", 3.5, 25, 4.5, 4.0));
        researchtopics.add(new researchtopic("数学", "校园植物中的斐波那契/黄金分割测量", 4.0, 25, 4.5, 4.5));
        /* 物理 */
        researchtopics.add(new researchtopic("物理", "不同材料与厚度的隔音效果测试", 4.0, 30, 5.0, 5.0));
        researchtopics.add(new researchtopic("物理", "教室自然采光与遮阳方案的效果测量", 3.5, 30, 4.5, 4.5));
        researchtopics.add(new researchtopic("物理", "纸飞机/降落伞形状与下落时间的关系", 3.0, 25, 4.0, 4.0));
        /* 化学 */
        researchtopics.add(new researchtopic("化学", "温度与品牌对维C泡腾片溶解速度的影响", 3.5, 25, 4.5, 4.0));
        researchtopics.add(new researchtopic("化学", "校园周边土壤/水样的pH与简易水质检测", 4.0, 30, 5.0, 5.0));
        researchtopics.add(new researchtopic("化学", "自制水果电池的电压与影响因素", 4.0, 30, 5.0, 5.0));
        /* 生物（论文） */
        researchtopics.add(new researchtopic("生物", "校园植物叶形/叶脉与光照环境的观察", 3.0, 25, 4.0, 4.0));
        researchtopics.add(new researchtopic("生物", "温度/光照对绿豆种子发芽的影响", 3.5, 25, 4.5, 4.5));
        researchtopics.add(new researchtopic("生物", "校园蚂蚁觅食路线与食物偏好观察", 3.0, 30, 4.5, 4.0));
        /* 历史（论文） */
        researchtopics.add(new researchtopic("历史", "本地老街/老建筑的历史变迁调查", 4.0, 30, 5.0, 4.5));
        researchtopics.add(new researchtopic("历史", "从家谱/老照片看家庭居住方式变化", 3.5, 30, 4.5, 4.5));
        researchtopics.add(new researchtopic("历史", "课本历史事件在影视作品中的呈现比较", 4.0, 30, 4.5, 5.0));
        /* 地理（论文） */
        researchtopics.add(new researchtopic("地理", "校园/社区不同下垫面的温度与湿度测量", 4.0, 30, 5.0, 5.0));
        researchtopics.add(new researchtopic("地理", "本地奶茶店/便利店分布与选址调查", 3.5, 30, 4.5, 4.5));
        researchtopics.add(new researchtopic("地理", "校园积水点与雨水径流路径观察", 4.0, 30, 4.5, 5.0));
        /* 体育 */
        researchtopics.add(new researchtopic("体育", "不同热身方式对50米/立定跳远成绩的影响", 4.0, 30, 5.0, 5.0));
        researchtopics.add(new researchtopic("体育", "中学生久坐/屏幕时间与体能测试关系调查", 3.5, 30, 4.5, 4.5));
        researchtopics.add(new researchtopic("体育", "校园课间活动方案设计与效果观察", 4.0, 30, 5.0, 5.0));
        /* 语文 */
        researchtopics.add(new researchtopic("语文", "网络流行语在校园的使用与态度调查", 3.0, 25, 4.0, 4.0));
        researchtopics.add(new researchtopic("语文", "本地方言词汇/童谣的收集与整理", 3.5, 30, 4.5, 4.5));
        researchtopics.add(new researchtopic("语文", "课本古诗中月/雨意象的统计与赏析", 3.5, 30, 4.5, 4.5));
        /* 计算机 */
        researchtopics.add(new researchtopic("计算机", "校园垃圾分类/食堂排队网页或小程序原型", 5.0, 30, 5.5, 6.0));
        researchtopics.add(new researchtopic("计算机", "用Python分析学生作息与成绩数据", 4.0, 30, 5.0, 5.0));
        researchtopics.add(new researchtopic("计算机", "不同排序/查找算法在校园数据中的效率比较", 4.5, 30, 5.0, 5.5));
        /* 经济（论文） */
        researchtopics.add(new researchtopic("经济", "校园自动售货机/奶茶店价格与销量调查", 3.5, 30, 5.0, 4.5));
        researchtopics.add(new researchtopic("经济", "中学生零花钱使用与消费观调查", 3.0, 25, 4.0, 4.0));
        researchtopics.add(new researchtopic("经济", "校园跳蚤市场/二手交易的定价实验", 4.0, 30, 5.0, 5.0));
        /* AP Psychology（额外课程） */
        researchtopics.add(new researchtopic("AP Psychology", "睡眠时间与记忆力/学习效率调查", 3.5, 25, 4.5, 4.0));
        researchtopics.add(new researchtopic("AP Psychology", "背景音乐/颜色对做题正确率的影响", 4.0, 30, 5.0, 4.5));
        researchtopics.add(new researchtopic("AP Psychology", "社交媒体使用与心情/注意力调查", 3.5, 30, 4.5, 4.5));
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

    /* 每天结束时扫描：学科熟练度>=75，且没有排除/已开始/待询问/冷却/无主题，则进入下一天的待询问列表 */
    public static void scan(player character){
        int today=main.year*10000+main.month*100+main.day;
        for(int i=0; i<character.getSubjectexpSize(); i++){
            if(character.getSubjectexp(i)<75){
                continue;
            }
            String subject=character.getSubjectname(i);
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
            if(topicsfor(subject).isEmpty()){
                continue;
            }
            character.getPendingresearch().add(subject);
        }
    }

    /* 询问是否做某学科科研 */
    static void offer(player character, String subject){
        character.getPendingresearch().remove(subject);
        main.print("你的"+subject+"熟练度已经达到75，是否要做"+subject+"方向的科研？(Y/N)");
        String read=main.input.nextLine();
        if(!read.equals("Y")){
            main.print("是否以后不考虑这一学科的科研？(Y/N)");
            String read2=main.input.nextLine();
            if(read2.equals("Y")){
                character.getResearchexcluded().add(subject);
                main.print("以后不再询问"+subject+"方向的科研。");
            }
            else{
                character.getResearchcooldowns().add(new researchcooldown(subject, mainline.adddays(main.year, main.month, main.day, 30)));
                main.print("30天后如果熟练度仍然达标，会再次询问。");
            }
            return;
        }

        ArrayList<researchtopic> topics=topicsfor(subject);
        if(topics.isEmpty()){
            main.print("这个学科暂时没有可用的研究主题，本次取消。");
            return;
        }

        main.print("请选择研究主题（输入序号）：");
        String[] topicopts=new String[topics.size()];
        for(int i=0; i<topics.size(); i++){
            researchtopic t=topics.get(i);
            topicopts[i]=(i+1)+". "+t.name+"（难度"+formatdiff(t.difficulty)+"，耗时"+t.days+"天，回报"+formatdiff(t.reward)+"，工作量"+formatdiff(t.workload)+"）";
        }
        main.printoptions(topicopts);
        int choice=main.input.nextInt(1, topics.size());
        researchtopic t=topics.get(choice-1);

        String goal;
        if(ispaperonly(subject)){
            main.print("这个学科只能选择研究目标：完成一份项目论文");
            goal="完成一份项目论文";
        }
        else{
            main.print("请选择研究目标（输入序号）：");
            main.printoptions(new String[]{"1. 完成一份项目论文", "2. 制作一个实物演示", "3. both"});
            int g=main.input.nextInt(1, 3);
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

        main.print("请给你的科研项目命名：");
        String name=main.input.nextLine();
        researchproject p=new researchproject(subject, t.name, t.difficulty, t.days, t.reward, t.workload, goal, name);
        character.getResearchprojects().add(p);
        character.getResearchstarted().add(subject);
        main.print("你已选择研究主题"+t.name+"和研究目标"+goal+"，现在开始研究。");
    }

    /* 每天推进一个进行中的项目 */
    static void dailyproject(player character, researchproject p){
        main.print("科研项目："+p.name+"（"+p.subject+"，"+stagename(p)+"，进度"+String.format("%.2f", p.progress)+"/10）");
        if(p.stage==1 && !p.literaturecompleted){
            main.print("文献调研尚未完成，不能进行数据收集。");
            return;
        }
        if(p.stage==2 && !p.datacompleted){
            main.print("数据收集尚未完成，不能进行后续环节。");
            return;
        }
        if(p.stage==3 && !p.papercompleted){
            main.print("论文尚未完成，不能开始实物制作。");
            return;
        }
        main.print("今天是否推进研究？(Y/N)");
        String read=main.input.nextLine();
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
                main.print("数据收集消耗了1点金钱。");
            }
        }
        p.progress+=inc;
        if(p.progress>=10){
            p.progress=10;
        }
        main.print(stagename(p)+"进度+"+String.format("%.2f", inc)+"，当前"+String.format("%.2f", p.progress)+"/10，精力-"+cost);

        if(p.progress>=10){
            if(p.stage==0){
                p.literaturecompleted=true;
                p.stage=1;
                p.progress=0;
                main.print("文献调研完成，进入数据收集阶段。");
            }
            else if(p.stage==1){
                p.datacompleted=true;
                p.stage=2;
                p.progress=0;
                if(p.goal.equals("制作一个实物演示")){
                    main.print("数据收集完成，进入实物制作阶段。");
                }
                else if(p.goal.equals("both")){
                    main.print("数据收集完成，进入论文写作阶段；论文完成后还要制作实物。");
                }
                else{
                    main.print("数据收集完成，进入论文写作阶段。");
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
                        main.print("论文写作完成，进入实物制作阶段。");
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
        character.getResearchprojects().remove(p);
        character.addResearch(p.name+"（"+p.subject+"，"+p.goal+"）：回报"+formatdiff(p.reward));
        character.setResearchexp(character.getResearchexp()+(int)p.reward);
        main.print("项目完成，已加入科研列表。");
        offerSubmissions(character, p);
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

    /* 投稿选择：竞赛/期刊/两者；两者时先竞赛后期刊 */
    static void offerSubmissions(player character, researchproject p){
        main.print("科研项目已完成。是否投稿科研竞赛/期刊？");
        main.printoptions(new String[]{"1. 投稿竞赛", "2. 投稿期刊", "3. 竞赛和期刊都投", "0. 不投稿"});
        int choice=main.input.nextInt(0, 3);
        if(choice==0){
            return;
        }
        boolean comp=choice==1 || choice==3;
        boolean journal=choice==2 || choice==3;
        if(comp){
            main.print("请选择科研竞赛：");
            main.printoptions(new String[]{"1. 丘成桐", "2. ISEF", "3. 两个都参加"});
            int c=main.input.nextInt(1, 3);
            main.print("你选择了科研竞赛投稿。");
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
        s.quality=p.exp;
        character.getResearchsubmissions().add(s);
        main.print("你报名了丘成桐科研竞赛。是否贿赂初赛评委？(Y/N)");
        String read=main.input.nextLine();
        if(read.equals("Y")){
            s.bribe_prelim=true;
            character.setMoney(character.getMoney()-25);
            character.setIntegrity(character.getIntegrity()-20);
            main.print("你贿赂了初赛评委，金钱-25，诚信-20。");
        }
        s.phase="KT_PRELIM";
        s.nextdate=mainline.adddays(main.year, main.month, main.day, 30);
        main.print("一个月后公布初赛结果。");
    }

    static void startISEF(player character, researchproject p){
        researchsubmission s=new researchsubmission(p.name, p.subject, "ISEF");
        s.quality=p.exp;
        character.getResearchsubmissions().add(s);
        main.print("你把材料交给学校，等待学校审核后给予你学校推荐名额。");
        s.phase="ISEF_SCHOOL";
        s.nextdate=mainline.adddays(main.year, main.month, main.day, 7);
    }

    static void startJournal(player character, researchproject p){
        researchsubmission s=new researchsubmission(p.name, p.subject, "期刊");
        s.quality=p.exp;
        character.getResearchsubmissions().add(s);
        main.print("你把论文投稿给一家学术期刊，等待审稿。");
        s.phase="JOURNAL";
        s.nextdate=mainline.adddays(main.year, main.month, main.day, 30);
    }

    /* 每天检查科研投稿时间线（不受考试日影响） */
    public static void checkevents(player character){
        int today=main.year*10000+main.month*100+main.day;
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
                main.print("初赛结果公布：你进入了半决赛答辩。");
                scheduleKTSemifinal(s, today);
            }
            else{
                int roll=(int)(Math.random()*51);
                if(roll==25){
                    main.print("初赛结果公布：你入围了半决赛答辩。");
                    scheduleKTSemifinal(s, today);
                }
                else{
                    main.print("初赛结果公布：你没有入围半决赛。");
                    main.print("看着半决赛入围名单，你发现有很多很水的论文居然入选了");
                    s.done=true;
                }
            }
        }
        else if(s.phase.equals("KT_SEMI_BRIBE")){
            main.print("半决赛答辩前两天，是否贿赂半决赛评委？(Y/N)");
            String read=main.input.nextLine();
            if(read.equals("Y")){
                s.bribe_semi=true;
                character.setMoney(character.getMoney()-30);
                character.setIntegrity(character.getIntegrity()-10);
                main.print("你贿赂了半决赛评委，金钱-30，诚信-10。");
            }
            s.phase="KT_SEMI_DEFENSE";
            s.nextdate=s.finaldate;
        }
        else if(s.phase.equals("KT_SEMI_DEFENSE")){
            main.print("你参加了丘成桐半决赛答辩。");
            s.phase="KT_FINALIST";
            s.nextdate=mainline.adddays(main.year, main.month, main.day, 15);
            main.print("半个月后公布决赛入围名单。");
        }
        else if(s.phase.equals("KT_FINALIST")){
            boolean entered=s.bribe_semi;
            if(!entered){
                entered=(int)(Math.random()*11)==5;
            }
            if(entered){
                main.print("决赛入围名单公布：你进入了决赛答辩。");
                s.finaldate=secondSundayAfter(today);
                s.phase="KT_FINAL_BRIBE";
                s.nextdate=s.finaldate-5;
            }
            else{
                main.print("决赛入围名单公布：你没有进入决赛答辩。");
                s.done=true;
            }
        }
        else if(s.phase.equals("KT_FINAL_BRIBE")){
            main.print("决赛答辩前五天，是否贿赂决赛评委？(Y/N)");
            String read=main.input.nextLine();
            if(read.equals("Y")){
                s.bribe_final=true;
                character.setMoney(character.getMoney()-30);
                character.setIntegrity(character.getIntegrity()-10);
                main.print("你贿赂了决赛评委，金钱-30，诚信-10。");
            }
            s.phase="KT_FINAL_DEFENSE";
            s.nextdate=s.finaldate;
        }
        else if(s.phase.equals("KT_FINAL_DEFENSE")){
            main.print("你参加了丘成桐决赛答辩。");
            s.phase="KT_RESULT";
            s.nextdate=mainline.adddays(main.year, main.month, main.day, 1);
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
            main.print("丘成桐决赛结果："+award+"。");
            character.getResearchlist().add(s.projectname+"（丘成桐）："+award);
        }
    }

    static void scheduleKTSemifinal(researchsubmission s, int today){
        s.finaldate=nextSunday(today);
        s.phase="KT_SEMI_BRIBE";
        s.nextdate=s.finaldate-2;
        main.print("半决赛答辩安排在下个周日（"+mainline.datemonth(s.finaldate)+"月"+mainline.dateday(s.finaldate)+"日）。");
    }

    static void processISEF(player character, researchsubmission s, int today){
        if(s.phase.equals("ISEF_SCHOOL")){
            main.print("你没有获得学校的推荐名额，只能自荐。你发现学校把推荐名额都给了校领导的儿子们");
            main.print("是否贿赂 ISEF 初赛评委？(Y/N)");
            String read=main.input.nextLine();
            if(read.equals("Y")){
                s.bribe_prelim=true;
                character.setMoney(character.getMoney()-15);
                character.setIntegrity(character.getIntegrity()-10);
                main.print("你贿赂了初赛评委，金钱-15，诚信-10。");
            }
            s.phase="ISEF_PRELIM";
            s.nextdate=mainline.adddays(main.year, main.month, main.day, 30);
        }
        else if(s.phase.equals("ISEF_PRELIM")){
            boolean entered=s.bribe_prelim;
            if(!entered){
                entered=(int)(Math.random()*20)+1==18;
            }
            if(entered){
                main.print("ISEF 初赛结果：你进入了决赛。");
                s.finaldate=mainline.adddays(main.year, main.month, main.day, 45);
                s.phase="ISEF_FINAL_BRIBE";
                s.nextdate=s.finaldate-1;
            }
            else{
                main.print("ISEF 初赛结果：你没有进入决赛。");
                s.done=true;
            }
        }
        else if(s.phase.equals("ISEF_FINAL_BRIBE")){
            main.print("ISEF 决赛前一天，是否贿赂决赛评委？(Y/N)");
            String read=main.input.nextLine();
            if(!read.equals("Y")){
                main.print("你没有贿赂决赛评委，最终没有获奖。");
                s.done=true;
                return;
            }
            s.bribe_final=true;
            int roll=(int)(Math.random()*3)+1;
            if(roll==2){
                main.print("这位评委为人正直，拒绝了你的贿赂，你的ISEF道路到此为止了");
                int report=(int)(Math.random()*11);
                if(report==10){
                    character.setcheatcaught(true);
                    main.print("你的作弊行为被举报了。");
                }
                s.done=true;
                return;
            }
            character.setMoney(character.getMoney()-50);
            character.setIntegrity(character.getIntegrity()-10);
            main.print("你贿赂了决赛评委，金钱-50，诚信-10。");
            s.phase="ISEF_FINAL";
            s.nextdate=s.finaldate;
        }
        else if(s.phase.equals("ISEF_FINAL")){
            main.print("你参加了 ISEF 决赛。");
            s.phase="ISEF_RESULT";
            s.nextdate=mainline.adddays(main.year, main.month, main.day, 1);
        }
        else if(s.phase.equals("ISEF_RESULT")){
            s.award="一等奖";
            s.done=true;
            main.print("ISEF 决赛结果：一等奖。");
            character.getResearchlist().add(s.projectname+"（ISEF）：一等奖");
        }
    }

    static void processJournal(player character, researchsubmission s){
        int roll=(int)(Math.random()*100);
        int threshold=Math.min(90, 30+s.quality*2+character.getResearchexp()/2);
        if(roll<threshold){
            s.award="期刊录用";
            main.print("期刊审稿结果：你的论文被录用了。");
            character.getResearchlist().add(s.projectname+"（期刊）：录用");
        }
        else{
            s.award="期刊拒稿";
            main.print("期刊审稿结果：你的论文被拒稿了。");
        }
        s.done=true;
    }

    static int nextSunday(int date){
        int y=mainline.dateyear(date);
        int m=mainline.datemonth(date);
        int d=mainline.dateday(date);
        int w=mainline.weekday(y, m, d);
        int add=(6-w+7)%7;
        if(add==0){
            add=7;
        }
        return mainline.adddays(y, m, d, add);
    }

    static int secondSundayAfter(int date){
        int first=nextSunday(date);
        return mainline.adddays(mainline.dateyear(first), mainline.datemonth(first), mainline.dateday(first), 7);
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
        for(int i=0; i<character.getSubjectexpSize(); i++){
            if(character.getSubjectname(i).equals(subject)){
                return character.getSubjectexp(i);
            }
        }
        return 25.0;
    }

    static ArrayList<researchtopic> topicsfor(String subject){
        ArrayList<researchtopic> list=new ArrayList<researchtopic>();
        for(int i=0; i<researchtopics.size(); i++){
            if(mainline.aliassubject(researchtopics.get(i).subject).equals(subject)){
                list.add(researchtopics.get(i));
            }
        }
        return list;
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

    /* 英语、经济、历史、地理、生物：只能做项目论文；AP经济也按经济处理 */
    static boolean ispaperonly(String subject){
        subject=mainline.aliassubject(subject);
        return subject.equals("英语") || subject.equals("经济") || subject.equals("历史")
            || subject.equals("地理") || subject.equals("生物")
            || subject.equals("AP Microeconomics") || subject.equals("AP Macroeconomics");
    }

    static String formatdiff(double d){
        if(d==Math.floor(d)){
            return String.valueOf((int)d);
        }
        return String.valueOf(d);
    }
}
