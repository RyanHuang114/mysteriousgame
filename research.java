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
        main.print("科研项目："+p.name+"（"+p.subject+"，"+stagename(p.stage)+"，进度"+String.format("%.2f", p.progress)+"/10）");
        /* 阶段门禁：前一个环节没完成，不能做后面的环节 */
        if(p.stage==1 && !p.literaturecompleted){
            main.print("文献调研尚未完成，不能进行数据收集。");
            return;
        }
        if(p.stage==2 && !p.datacompleted){
            main.print("数据收集尚未完成，不能进行数据分析与论文撰写。");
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
        main.print(stagename(p.stage)+"进度+"+String.format("%.2f", inc)+"，当前"+String.format("%.2f", p.progress)+"/10，精力-"+cost);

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
                main.print("数据收集完成，进入数据分析与论文撰写阶段。");
            }
            else if(p.stage==2){
                p.stage=3;
                p.progress=0;
                complete(character, p);
            }
        }
    }

    /* 分析完成：先结算并加入科研列表，预留的10%后续再做 */
    static void complete(player character, researchproject p){
        character.getResearchprojects().remove(p);
        character.addResearch(p.name+"（"+p.subject+"，"+p.goal+"）：回报"+formatdiff(p.reward));
        character.setResearchexp(character.getResearchexp()+(int)p.reward);
        main.print("论文完成（预留后续10%环节）。项目已加入科研列表。");
    }

    static String stagename(int stage){
        if(stage==0){
            return "文献调研";
        }
        if(stage==1){
            return "数据收集";
        }
        if(stage==2){
            return "数据分析与论文撰写";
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
