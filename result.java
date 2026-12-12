package mysteriousgame;

public class result {
    public static boolean isresult(player character){
        return(suicide(character)||suddendeath(character)||expel(character)||cheated(character)||cheatcaught(character)||apply(character));
    }
    public static String findresult(player character){
        if(suicide(character)){
            return "由于心情值过低，你患上了抑郁症，最终自杀了。";
        }
        else if(suddendeath(character)){
            return "由于生命值长期过低，你的身体终于支撑不住，你猝死了。";
        }
        else if(expel(character)){
            return "由于某些不可言说的原因，学校把你开除了";
        }
        else if(cheated(character)){
            return "由于你作弊次数过多，最终被人举报，再也无法进入任何大学了";
        }
        else if(cheatcaught(character)){
            return "你的作弊行为被抓了个正着，所有成绩作废，你被取消了考试资格。";
        }
        else if (apply(character)){
            String college="";
            for(int i=0; i<character.getApplylist().size(); i++){
                college+=" "+character.getApplylist(i);
            }
            return "恭喜你，申请大学成功了，你收到了以下大学的offer:"+college;
        }
        else if(character.getMoney()>215){
            return "虽然你什么大学都没申上，但是你是富二代，于是回家继承家业去了";
        }
        /*隐藏结局待添加 */    
        else{    
            return"你失败了！你什么大学都没申上！回家种地去吧！";
        }
    }
    public static boolean suicide(player character){
        if(character.getMood()<25 && character.getMooddebuff_time()>14 || character.getMood()<0){
            return true;
        }
        else{
            return false;
        }
    }
    public static boolean suddendeath(player character){
        return character.issuddendeath();
    }
    public static boolean expel(player character){
        if(character.getStudent_status()<25){
            return true;
        }
        else{
            return false;
        }
    }
    public static boolean cheated(player character){
        if(character.getIntegrity()<25){
            return true;
        }
        else{
            return false;
        }
    }
    public static boolean cheatcaught(player character){
        return character.ischeatcaught();
    }
    public static boolean apply(player character){
        if(!(character.getApplylist().isEmpty())){
            return true;
        }
        else{
            return false;
        }
    }
}
