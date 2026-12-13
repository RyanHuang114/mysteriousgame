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
 * ResearchCatalog：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class ResearchCatalog {

    private ResearchCatalog() {
    }



    /* 研究主题列表 */
    public static ArrayList<researchtopic> researchtopics = new ArrayList<researchtopic>();



    static {
        if (!Catalogs.overlayResearchTopics(researchtopics)) {
        /* 英语（论文） */
        researchtopics.add(new researchtopic("文学", "中英网络流行语的翻译与校园接受度调查", 3.0, 25, 4.0, 4.0));
        researchtopics.add(new researchtopic("文学", "英文小说改编电影的字幕文化词翻译比较", 4.0, 30, 5.0, 5.0));
        researchtopics.add(new researchtopic("文学", "中学生英语口语焦虑与课堂发言意愿调查", 3.0, 30, 4.5, 4.0));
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
        /* 语文 */
        researchtopics.add(new researchtopic("文学", "网络流行语在校园的使用与态度调查", 3.0, 25, 4.0, 4.0));
        researchtopics.add(new researchtopic("文学", "本地方言词汇/童谣的收集与整理", 3.5, 30, 4.5, 4.5));
        researchtopics.add(new researchtopic("文学", "课本古诗中月/雨意象的统计与赏析", 3.5, 30, 4.5, 4.5));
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
    }



    static ArrayList<journal> journalsFor(String subject){
        ArrayList<journal> list=new ArrayList<journal>();
        if(subject.equals("英语") || subject.equals("文学")){
            list.add(new journal("Journal of Language and Literature Studies", 2, 1.8));
            list.add(new journal("Applied Linguistics Review", 1, 3.2));
            list.add(new journal("English Today", 2, 2.0));
            list.add(new journal("Literary Studies Quarterly", 3, 1.2));
            list.add(new journal("Journal of English for Academic Purposes", 1, 2.8));
        }
        else if(subject.equals("数学")){
            list.add(new journal("Journal of Mathematical Analysis and Applications", 1, 2.6));
            list.add(new journal("Mathematics Letters", 2, 1.9));
            list.add(new journal("Applied Mathematics and Computation", 1, 4.0));
            list.add(new journal("Mathematical Methods in the Applied Sciences", 2, 2.4));
            list.add(new journal("Journal of Number Theory", 2, 1.5));
        }
        else if(subject.equals("物理")){
            list.add(new journal("Physical Review Letters", 1, 8.6));
            list.add(new journal("Journal of Applied Physics", 2, 3.2));
            list.add(new journal("Physics Letters A", 2, 2.4));
            list.add(new journal("European Physical Journal C", 1, 4.4));
            list.add(new journal("American Journal of Physics", 2, 1.5));
        }
        else if(subject.equals("化学")){
            list.add(new journal("Journal of the American Chemical Society", 1, 15.0));
            list.add(new journal("Journal of Chemical Education", 2, 2.0));
            list.add(new journal("Chemical Physics Letters", 2, 2.5));
            list.add(new journal("Green Chemistry", 1, 9.8));
            list.add(new journal("Journal of Physical Chemistry A", 2, 2.9));
        }
        else if(subject.equals("生物")){
            list.add(new journal("Nature", 1, 64.8));
            list.add(new journal("Biology Letters", 1, 3.0));
            list.add(new journal("Journal of Experimental Biology", 2, 2.8));
            list.add(new journal("Ecology", 1, 4.5));
            list.add(new journal("BMC Biology", 2, 4.0));
        }
        else if(subject.equals("历史")){
            list.add(new journal("Journal of Historical Studies", 2, 1.5));
            list.add(new journal("History Today", 3, 0.8));
            list.add(new journal("Past & Present", 1, 2.0));
            list.add(new journal("The American Historical Review", 1, 2.2));
            list.add(new journal("Journal of Social History", 2, 1.4));
        }
        else if(subject.equals("地理")){
            list.add(new journal("Geographical Research", 2, 2.0));
            list.add(new journal("Annals of the Association of American Geographers", 1, 3.5));
            list.add(new journal("Journal of Geographical Sciences", 2, 2.8));
            list.add(new journal("Environment and Planning A", 1, 4.0));
            list.add(new journal("Physical Geography", 3, 1.2));
        }
        else if(subject.equals("体育")){
            list.add(new journal("Journal of Sports Sciences", 2, 2.8));
            list.add(new journal("Medicine & Science in Sports & Exercise", 1, 4.5));
            list.add(new journal("Sports Medicine", 1, 9.0));
            list.add(new journal("Journal of Human Kinetics", 3, 1.5));
            list.add(new journal("International Journal of Sports Science", 2, 2.2));
        }
        else if(subject.equals("语文")){
            list.add(new journal("Chinese Literature: Essays, Articles, Reviews", 2, 1.2));
            list.add(new journal("Journal of Chinese Literature and Culture", 2, 1.0));
            list.add(new journal("Modern Chinese Literature and Culture", 1, 1.5));
            list.add(new journal("文学评论", 2, 1.8));
            list.add(new journal("中国语文", 2, 1.6));
        }
        else if(subject.equals("计算机")){
            list.add(new journal("IEEE Transactions on Computers", 1, 3.6));
            list.add(new journal("Journal of Machine Learning Research", 1, 6.0));
            list.add(new journal("Computer", 2, 2.0));
            list.add(new journal("ACM Computing Surveys", 1, 16.6));
            list.add(new journal("Journal of Computer Science", 3, 1.2));
        }
        else if(subject.equals("经济")){
            list.add(new journal("Economics Letters", 2, 2.0));
            list.add(new journal("American Economic Review", 1, 10.5));
            list.add(new journal("Journal of Economic Perspectives", 1, 7.0));
            list.add(new journal("Applied Economics", 3, 1.5));
            list.add(new journal("Journal of Behavioral Economics", 2, 1.8));
        }
        else if(subject.equals("AP Psychology")){
            list.add(new journal("Journal of Psychology", 2, 2.5));
            list.add(new journal("Psychological Science", 1, 6.0));
            list.add(new journal("Frontiers in Psychology", 2, 3.0));
            list.add(new journal("Journal of Applied Psychology", 1, 9.0));
            list.add(new journal("Psychology Today", 4, 0.5));
        }
        else{
            list.add(new journal("International Journal of Research", 3, 1.0));
            list.add(new journal("Journal of Academic Studies", 2, 1.5));
            list.add(new journal("Science and Society", 2, 2.0));
            list.add(new journal("Research Letters", 3, 1.2));
            list.add(new journal("Global Journal of Science", 4, 0.8));
        }
        return list;
    }



    /* 科研学科合并：英语、语文、文学统一按“文学”处理 */
    static String researchsubject(String subject){
        if(subject==null){
            return "";
        }
        if(subject.equals("英语") || subject.equals("语文") || subject.equals("文学")){
            return "文学";
        }
        return subject;
    }



    static ArrayList<researchtopic> topicsfor(String subject){
        ArrayList<researchtopic> list=new ArrayList<researchtopic>();
        for(int i=0; i<researchtopics.size(); i++){
            if(researchsubject(researchtopics.get(i).subject).equals(researchsubject(subject))){
                list.add(researchtopics.get(i));
            }
        }
        return list;
    }



    /* 英语、经济、历史、地理、生物：只能做项目论文；AP经济也按经济处理 */
    static boolean ispaperonly(String subject){
        subject=AcademicsSystem.aliassubject(subject);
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
