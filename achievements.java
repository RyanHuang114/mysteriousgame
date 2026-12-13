package mysteriousgame;
import mysteriousgame.core.GameIO;

/* 成就系统：每日检查一次，结局时再检查一次 */
public class achievements {

    public static void check(player character){
        /* 第一次竞赛：获奖=初出茅庐，无奖=这什么扎啤竞赛 */
        if(character.getContestlist().size()>0 && !has(character,"初出茅庐") && !has(character,"这什么扎啤竞赛")){
            String first=character.getContestlist().get(0);
            if(first.endsWith("：无奖项")){
                unlock(character, "这什么扎啤竞赛");
            }
            else{
                unlock(character, "初出茅庐");
            }
        }
        if(award(character, "超金") && !has(character,"老子是天才")){
            unlock(character, "老子是天才");
        }
        /* 超金和金算同一档，加银、铜即可 */
        if(awardgold(character) && award(character, "银") && award(character, "铜") && !has(character,"金银铜大满贯")){
            unlock(character, "金银铜大满贯");
        }
        if(amcgold(character) && aime(character) && !has(character,"AMC/AIME 连击")){
            unlock(character, "AMC/AIME 连击");
        }

        double gpa=character.getTotalGPA();
        if(gpa>=4.0-1e-9 && !has(character,"GPA满绩")){
            unlock(character, "GPA满绩");
        }
        else if(gpa>=3.8 && !has(character,"超高GPA")){
            unlock(character, "超高GPA");
        }

        /* 每一科一个“XX百晓生” */
        for(int i=0; i<character.getSubjectexpSize(); i++){
            if(character.getSubjectexp(i)>=100.0){
                String name=character.getSubjectname(i)+"百晓生";
                if(!has(character,name)){
                    unlock(character, name);
                }
            }
        }

        if(character.getsatscorevalue()>=1550 && character.gettoeflscorevalue()>=6.0 && !has(character,"标化双神")){
            unlock(character, "标化双神");
        }
        if(character.getResearchlist().size()>=1 && !has(character,"科研起步")){
            unlock(character, "科研起步");
        }
        if(character.getResearchlist().size()>=5 && !has(character,"科研大户")){
            unlock(character, "科研大户");
        }
        if(character.getSocialexp()>=100 && !has(character,"社交达人")){
            unlock(character, "社交达人");
        }
        if(character.getTeachercred()>=100 && !has(character,"教师之友")){
            unlock(character, "教师之友");
        }
        if(character.islotterywon() && !has(character,"狗运人生")){
            unlock(character, "狗运人生");
        }
        if(ivy(character) && !has(character,"藤校收割")){
            unlock(character, "藤校收割");
        }
        if(character.getNationality().equals("Chinese") && mitcaltech(character) && !has(character,"逆天而行")){
            unlock(character, "逆天而行");
        }
        if(character.getResearchprojects().size()>=3 && !has(character,"时间管理大师")){
            unlock(character, "时间管理大师");
        }
        if(gpa>=3.8 && character.getsatscorevalue()>=1550 && character.gettoeflscorevalue()>=6.0 && !has(character,"卷王")){
            unlock(character, "卷王");
        }
    }

    public static void checkEnd(player character){
        check(character);
        if(character.getApplylist().isEmpty() && character.getMoney()<=215 && !has(character,"全聚德")){
            unlock(character, "全聚德");
        }
        if(character.getApplylist().isEmpty() && character.getMoney()>215 && !has(character,"富二代")){
            unlock(character, "富二代");
        }
        if(character.ischeatcaught() && !has(character,"作弊被抓")){
            unlock(character, "作弊被抓");
        }
    }

    static void unlock(player character, String name){
        if(has(character, name)){
            return;
        }
        character.addAchievement(name);
        GameIO.print("解锁成就："+name);
    }

    static boolean has(player character, String name){
        return character.getAchievementlist().contains(name);
    }

    static boolean award(player character, String award){
        for(int i=0; i<character.getContestlist().size(); i++){
            if(character.getContestlist().get(i).endsWith("："+award)){
                return true;
            }
        }
        return false;
    }

    static boolean awardgold(player character){
        return award(character, "超金") || award(character, "金");
    }

    static boolean amcgold(player character){
        for(int i=0; i<character.getContestlist().size(); i++){
            String s=character.getContestlist().get(i);
            if((s.startsWith("AMC10（") || s.startsWith("AMC12（"))
                    && (s.endsWith("：金") || s.endsWith("：超金"))){
                return true;
            }
        }
        return false;
    }

    static boolean aime(player character){
        for(int i=0; i<character.getContestlist().size(); i++){
            if(character.getContestlist().get(i).startsWith("AIME（")){
                return true;
            }
        }
        return false;
    }

    static boolean ivy(player character){
        String[] ivies={"Harvard", "Yale", "Princeton", "Columbia", "UPenn", "Cornell", "Dartmouth"};
        for(int i=0; i<character.getApplylist().size(); i++){
            for(int j=0; j<ivies.length; j++){
                if(character.getApplylist().get(i).equals(ivies[j])){
                    return true;
                }
            }
        }
        return false;
    }

    static boolean mitcaltech(player character){
        for(int i=0; i<character.getApplylist().size(); i++){
            String s=character.getApplylist().get(i);
            if(s.equals("MIT") || s.equals("Caltech")){
                return true;
            }
        }
        return false;
    }
}
