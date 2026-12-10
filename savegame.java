package mysteriousgame;

import java.io.File;
import java.io.FileInputStream;
import java.io.ObjectInputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.LinkedHashMap;
import java.util.Map;

/* 存档：新格式为JSON（save.json）；旧版Java序列化save.dat仍可读取一次，之后会写成JSON */
public class savegame {
    private static final int VERSION = 2;      /* JSON版本 */
    private static final int LEGACY_VERSION = 1; /* 旧Java序列化版本 */

    private static File file(){
        String home=System.getProperty("user.home");
        File dir=new File(home, ".mysteriousgame");
        if(!dir.exists()){
            dir.mkdirs();
        }
        return new File(dir, "save.json");
    }

    private static File legacyfile(){
        String home=System.getProperty("user.home");
        return new File(new File(home, ".mysteriousgame"), "save.dat");
    }

    public static void save(player p){
        try{
            LinkedHashMap<String,Object> root=new LinkedHashMap<String,Object>();
            root.put("version", VERSION);
            root.put("year", main.year);
            root.put("month", main.month);
            root.put("day", main.day);
            root.put("grade", main.grade);
            root.put("semester", main.semester);
            root.put("player", p);
            String json=savejson.toJson(root);
            Files.writeString(file().toPath(), json, StandardCharsets.UTF_8);
        }
        catch(Exception e){
        }
    }

    public static player load(){
        File f=file();
        if(f.exists()){
            try{
                String json=Files.readString(f.toPath(), StandardCharsets.UTF_8);
                Object rootObj=savejson.parse(json);
                Map<?,?> root=(Map<?,?>)rootObj;
                int version=((Number)root.get("version")).intValue();
                if(version!=VERSION){
                    return null;
                }
                main.year=((Number)root.get("year")).intValue();
                main.month=((Number)root.get("month")).intValue();
                main.day=((Number)root.get("day")).intValue();
                main.grade=((Number)root.get("grade")).intValue();
                main.semester=((Number)root.get("semester")).intValue();
                Object pj=root.get("player");
                player p=(player)savejson.fromJson(pj, player.class);
                normalize(p);
                main.loadedgame=true;
                return p;
            }
            catch(Exception e){
                return null;
            }
        }
        return loadlegacy();
    }

    /* 兼容旧save.dat（Java序列化） */
    private static player loadlegacy(){
        File f=legacyfile();
        if(!f.exists()){
            return null;
        }
        try(ObjectInputStream ois=new ObjectInputStream(new FileInputStream(f))){
            int version=ois.readInt();
            if(version!=LEGACY_VERSION){
                return null;
            }
            main.year=ois.readInt();
            main.month=ois.readInt();
            main.day=ois.readInt();
            main.grade=ois.readInt();
            main.semester=ois.readInt();
            player p=(player)ois.readObject();
            normalize(p);
            main.loadedgame=true;
            return p;
        }
        catch(Exception e){
            return null;
        }
    }

    /* 旧存档补上10/11年级默认的历史、地理、政治课程，并补当前学年起始下标 */
    private static void normalizeCourses(player p){
        if(main.grade!=10 && main.grade!=11){
            return;
        }
        if(main.grade==11 && p.getGradecoursestart()==0 && p.getsubjects().size()>7){
            p.setGradecoursestart(p.getsubjects().size()-7);
        }
        if(!p.getsubjects().contains("历史")){
            p.addsubject("历史");
        }
        if(!p.getsubjects().contains("地理")){
            p.addsubject("地理");
        }
        if(main.grade==11 && !p.getsubjects().contains("政治")){
            p.addsubject("政治");
        }
    }

    /* 旧存档里没有literaturecompleted/datacompleted字段；阶段大于0说明前一阶段已经完成 */
    private static void normalize(player p){
        if(p==null){
            return;
        }
        p.normalizeSubjects();
        normalizeCourses(p);
        for(int i=0; i<p.getResearchprojects().size(); i++){
            researchproject rp=p.getResearchprojects().get(i);
            if(rp.stage>=1){
                rp.literaturecompleted=true;
            }
            if(rp.stage>=2){
                rp.datacompleted=true;
            }
        }
    }
}
