package mysteriousgame;
import mysteriousgame.core.GameSession;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import mysteriousgame.core.GameStorage;
import mysteriousgame.core.LegacySaveData;

/**
 * 存档：主格式是 JSON（~/.mysteriousgame/save.json），旧版 Java 序列化 save.dat 仍可读取一次。
 *
 * <p>存档逻辑只依赖 {@link GameStorage}，具体写到文件还是别的介质由平台在
 * {@code storage.set(...)} 里决定。完整可恢复状态包括：player 对象图、时钟
 * （year/month/day/grade/semester）、dailyeventlist、futureeventlist/futureeventtime、
 * startskipdate、loadedgame。</p>
 *
 * <p>版本：</p>
 * <ul>
 *   <li>3：当前版本，完整状态；</li>
 *   <li>2：旧版 JSON（只有日期 + player），仍可读取，缺少的列表按空列表处理；</li>
 *   <li>1：旧版 save.dat（Java 序列化），读取逻辑保留在文件后端里。</li>
 * </ul>
 *
 * <p>读档成功后会设置 {@code GameSession.loadedgame=true}（主循环据此保留存档日期），
 * 因此存档文件里的 loadedgame 值只用于记录/诊断，不直接还原。</p>
 *
 * <p>注意：读档后主循环从存档日期重新开始当天的完整流程（与旧版每日存档的语义一致）。
 * dailyeventlist 等列表会被持久化，但 main.game 当天仍会重新生成它们；
 * Math.random 的随机状态无法存档，因此重开同一天时随机事件会重新判定。</p>
 */
public class savegame {

    /** 当前 JSON 版本：完整状态。 */
    public static final int VERSION = 3;
    /** 旧版 JSON 版本：只有 clock + player。 */
    public static final int JSON_VERSION_2 = 2;
    /** 旧版 save.dat 版本。 */
    public static final int LEGACY_VERSION = 1;

    /** 显式指定的存储后端；为 null 时使用 {@link storage#get()}。 */
    private static volatile GameStorage storageOverride;

    private savegame() {
    }

    /** 指定本进程使用的存储后端（测试或未来前端用）。 */
    public static void setStorage(GameStorage backend) {
        storageOverride = backend;
    }

    /** 当前生效的存储后端。 */
    public static GameStorage getStorage() {
        GameStorage s = storageOverride;
        return s != null ? s : storage.get();
    }

    /* ==================== 保存 ==================== */

    /**
     * 保存完整可恢复状态。
     *
     * @return 是否写入成功（旧版签名是 void，调用方可以忽略返回值）
     */
    public static boolean save(player p) {
        try {
            LinkedHashMap<String, Object> root = new LinkedHashMap<String, Object>();
            root.put("version", VERSION);
            root.put("year", GameSession.year);
            root.put("month", GameSession.month);
            root.put("day", GameSession.day);
            root.put("grade", GameSession.grade);
            root.put("semester", GameSession.semester);
            root.put("loadedgame", GameSession.loadedgame);
            root.put("startskipdate", GameSession.startskipdate);
            root.put("dailyeventlist", copystrings(GameSession.dailyeventlist));
            root.put("futureeventlist", copystrings(GameSession.futureeventlist));
            root.put("futureeventtime", copyints(GameSession.futureeventtime));
            root.put("player", p);
            String json = savejson.toJson(root);
            getStorage().write(json);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /* ==================== 读取 ==================== */

    public static player load() {
        try {
            GameStorage s = getStorage();
            boolean exists = false;
            try {
                exists = s.exists();
            } catch (Exception e) {
                exists = false;
            }
            if (exists) {
                String json = s.read();
                if (json == null || json.length() == 0) {
                    return null;
                }
                return loadjson(json);
            }
            return loadlegacy(s);
        } catch (Exception e) {
            return null;
        }
    }

    private static player loadjson(String json) throws Exception {
        Object rootObj = savejson.parse(json);
        if (!(rootObj instanceof Map)) {
            return null;
        }
        Map<?, ?> root = (Map<?, ?>) rootObj;
        Object versionObj = root.get("version");
        if (!(versionObj instanceof Number)) {
            return null;
        }
        int version = ((Number) versionObj).intValue();
        if (version == VERSION) {
            applyfull(root);
        } else if (version == JSON_VERSION_2) {
            applyversion2(root);
        } else {
            return null;
        }
        Object pj = root.get("player");
        player p = (player) savejson.fromJson(pj, player.class);
        normalize(p);
        GameSession.loadedgame = true;
        return p;
    }

    /** 版本3：完整状态。 */
    private static void applyfull(Map<?, ?> root) {
        GameSession.year = intvalue(root, "year");
        GameSession.month = intvalue(root, "month");
        GameSession.day = intvalue(root, "day");
        GameSession.grade = intvalue(root, "grade");
        GameSession.semester = intvalue(root, "semester");
        GameSession.loadedgame = boolvalue(root.get("loadedgame"), false);
        GameSession.startskipdate = intvalue(root, "startskipdate", 0);
        GameSession.dailyeventlist = stringlist(root.get("dailyeventlist"));
        GameSession.futureeventlist = stringlist(root.get("futureeventlist"));
        GameSession.futureeventtime = intlist(root.get("futureeventtime"));
    }

    /** 版本2：旧版 JSON，只有 clock + player；其余静态状态保持调用前的值。 */
    private static void applyversion2(Map<?, ?> root) {
        GameSession.year = ((Number) root.get("year")).intValue();
        GameSession.month = ((Number) root.get("month")).intValue();
        GameSession.day = ((Number) root.get("day")).intValue();
        GameSession.grade = ((Number) root.get("grade")).intValue();
        GameSession.semester = ((Number) root.get("semester")).intValue();
    }

    /* ==================== 旧版 save.dat ==================== */

    private static player loadlegacy(GameStorage s) {
        try {
            Object obj = s.readLegacy();
            if (!(obj instanceof LegacySaveData)) {
                return null;
            }
            LegacySaveData data = (LegacySaveData) obj;
            GameSession.year = data.year;
            GameSession.month = data.month;
            GameSession.day = data.day;
            GameSession.grade = data.grade;
            GameSession.semester = data.semester;
            player p = (player) data.player;
            normalize(p);
            GameSession.loadedgame = true;
            return p;
        } catch (Exception e) {
            return null;
        }
    }

    /* ==================== JSON 字段工具 ==================== */

    private static ArrayList<String> copystrings(ArrayList<String> src) {
        return src == null ? new ArrayList<String>() : new ArrayList<String>(src);
    }

    private static ArrayList<Integer> copyints(ArrayList<Integer> src) {
        return src == null ? new ArrayList<Integer>() : new ArrayList<Integer>(src);
    }

    private static int intvalue(Map<?, ?> root, String key) {
        return ((Number) root.get(key)).intValue();
    }

    private static int intvalue(Map<?, ?> root, String key, int def) {
        Object v = root.get(key);
        return v instanceof Number ? ((Number) v).intValue() : def;
    }

    private static boolean boolvalue(Object v, boolean def) {
        return v instanceof Boolean ? ((Boolean) v).booleanValue() : def;
    }

    private static ArrayList<String> stringlist(Object v) {
        ArrayList<String> list = new ArrayList<String>();
        if (v instanceof List) {
            List<?> src = (List<?>) v;
            for (int i = 0; i < src.size(); i++) {
                Object item = src.get(i);
                if (item != null) {
                    list.add(item instanceof String ? (String) item : String.valueOf(item));
                }
            }
        }
        return list;
    }

    private static ArrayList<Integer> intlist(Object v) {
        ArrayList<Integer> list = new ArrayList<Integer>();
        if (v instanceof List) {
            List<?> src = (List<?>) v;
            for (int i = 0; i < src.size(); i++) {
                Object item = src.get(i);
                if (item instanceof Number) {
                    list.add(Integer.valueOf(((Number) item).intValue()));
                }
            }
        }
        return list;
    }

    /* ==================== 旧档字段迁移 ==================== */

    /* 旧存档补上10/11年级默认的历史、地理、政治课程，并补当前学年起始下标 */
    private static void normalizeCourses(player p) {
        if (GameSession.grade != 10 && GameSession.grade != 11) {
            return;
        }
        if (GameSession.grade == 11 && p.getGradecoursestart() == 0 && p.getsubjects().size() > 7) {
            p.setGradecoursestart(p.getsubjects().size() - 7);
        }
        if (!p.getsubjects().contains("历史")) {
            p.addsubject("历史");
        }
        if (!p.getsubjects().contains("地理")) {
            p.addsubject("地理");
        }
        if (GameSession.grade == 11 && !p.getsubjects().contains("政治")) {
            p.addsubject("政治");
        }
    }

    /* 旧存档里没有literaturecompleted/datacompleted字段；阶段大于0说明前一阶段已经完成 */
    private static void normalize(player p) {
        if (p == null) {
            return;
        }
        p.normalizeSubjects();
        normalizeCourses(p);
        for (int i = 0; i < p.getResearchprojects().size(); i++) {
            researchproject rp = p.getResearchprojects().get(i);
            if (rp.stage >= 1) {
                rp.literaturecompleted = true;
            }
            if (rp.stage >= 2) {
                rp.datacompleted = true;
            }
        }
    }
}
