package mysteriousgame;

import java.util.ArrayList;
import java.util.Collections;

/*同学：姓名、性别、好感度、关系；好感度上限70，初始5 */
public class classmate implements java.io.Serializable {
    private static final long serialVersionUID = 1L;
    public static final int MAX_FAVORABILITY = 70;

    private String name;
    private String gender;
    private int favorability;
    private String relation = "";

    public classmate(){
        this("", "");
    }

    public classmate(String name, String gender){
        this.name = name;
        this.gender = gender;
        this.favorability = 5;
    }

    public String getName(){
        return name;
    }
    public String getGender(){
        return gender;
    }
    public int getFavorability(){
        return favorability;
    }
    public void setFavorability(int favorability){
        if(favorability > MAX_FAVORABILITY){
            favorability = MAX_FAVORABILITY;
        }
        this.favorability = favorability;
    }
    public String getRelation(){
        return relation;
    }
    public void setRelation(String relation){
        this.relation = relation;
    }

    /* 姓名池以后可以继续扩充；默认生成8个同学，姓名不重复、性别随机 */
    public static ArrayList<classmate> makeClassmates(){
        String[] poolNames={
            "求子春", "蒋睿", "真菌", "张亿元", "王超",
            "埃斯皮", "刘恬蔼", "千里眼", "竹子天", "李哥", "损刑智",
            "Soviet Superman", "洪蜻蜓"
        };
        ArrayList<String> pool=new ArrayList<String>();
        for(int i=0; i<poolNames.length; i++){
            pool.add(poolNames[i]);
        }
        Collections.shuffle(pool);
        ArrayList<classmate> list=new ArrayList<classmate>();
        int count=Math.min(8, pool.size());
        for(int i=0; i<count; i++){
            String gender=(Math.random()<0.5) ? "男" : "女";
            list.add(new classmate(pool.get(i), gender));
        }
        return list;
    }
}
