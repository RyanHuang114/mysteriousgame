package mysteriousgame;
import mysteriousgame.core.GameIO;
import mysteriousgame.core.GameSession;

/* 买题作弊：考试前一天询问；竞赛立即扣钱/诚信，SAT/托福考试后两天判定是否被抓 */
public class cheatevent {

    public static void daily(player character){
        checkcaught(character);
        if(character.ischeatbanned()){
            return;
        }
        int tomorrow=mainline.adddays(GameSession.year, GameSession.month, GameSession.day, 1);

        for(int i=0; i<character.getContests().size(); i++){
            contest c=character.getContests().get(i);
            if(c.state.equals("registered") && c.examdate==tomorrow && !c.cheatbought){
                if(ask(character, "明天有"+c.name+"竞赛考试")){
                    buycontest(character, c);
                }
            }
        }

        if(character.getsatexam()==tomorrow && !character.issatcheatpurchased()){
            if(ask(character, "明天有SAT考试")){
                buysat(character);
            }
        }

        if(character.gettoeflexam()==tomorrow && !character.istoeflcheatpurchased()){
            if(ask(character, "明天有托福考试")){
                buytoefl(character);
            }
        }
    }

    static boolean ask(player character, String exam){
        GameIO.print(exam+"，是否要买题作弊？(Y/N)");
        String read=GameIO.getInput().nextLine();
        if(read.equals("Y")){
            return true;
        }
        GameIO.print("是否考虑以后作弊？(Y/N)");
        String read2=GameIO.getInput().nextLine();
        if(read2.equals("N")){
            character.setcheatbanned(true);
            GameIO.print("以后不再询问作弊。");
        }
        return false;
    }

    static void buycontest(player character, contest c){
        int diff=(int)c.difficulty;
        character.setMoney(character.getMoney()-diff);
        character.setCheatcount(character.getCheatcount()+1);
        int loss=diff+character.getCheatcount()*2;
        character.setIntegrity(character.getIntegrity()-loss);
        c.cheatbought=true;
        GameIO.print("你买了"+c.name+"的题：金钱-"+diff+"，学术诚信-"+loss+"。");
    }

    static void buysat(player character){
        int cost=5+(int)(Math.random()*6);
        character.setMoney(character.getMoney()-cost);
        character.setCheatcount(character.getCheatcount()+1);
        character.setsatcheatpurchased(true);
        int exam=character.getsatexam();
        character.setsatcheatday(mainline.adddays(mainline.dateyear(exam), mainline.datemonth(exam), mainline.dateday(exam), 2));
        GameIO.print("你买了SAT的题：金钱-"+cost+"。");
    }

    static void buytoefl(player character){
        int cost=5+(int)(Math.random()*6);
        character.setMoney(character.getMoney()-cost);
        character.setCheatcount(character.getCheatcount()+1);
        character.settoeflcheatpurchased(true);
        int exam=character.gettoeflexam();
        character.settoeflcheatday(mainline.adddays(mainline.dateyear(exam), mainline.datemonth(exam), mainline.dateday(exam), 2));
        GameIO.print("你买了托福的题：金钱-"+cost+"。");
    }

    static void checkcaught(player character){
        int today=GameSession.year*10000+GameSession.month*100+GameSession.day;

        if(character.getsatcheatday()!=0 && today==character.getsatcheatday()){
            if(Math.random()<1.0/30.0){
                character.setcheatcaught(true);
                GameIO.print("你的SAT作弊行为被发现了。");
            }
            else{
                character.setIntegrity(character.getIntegrity()-15);
                GameIO.print("你的SAT作弊没有被发现，但你的学术诚信-15。");
            }
            character.setsatcheatday(0);
        }

        if(character.gettoeflcheatday()!=0 && today==character.gettoeflcheatday()){
            if(Math.random()<1.0/30.0){
                character.setcheatcaught(true);
                GameIO.print("你的托福作弊行为被发现了。");
            }
            else{
                character.setIntegrity(character.getIntegrity()-15);
                GameIO.print("你的托福作弊没有被发现，但你的学术诚信-15。");
            }
            character.settoeflcheatday(0);
        }
    }
}
