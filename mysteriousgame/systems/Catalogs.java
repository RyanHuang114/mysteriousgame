package mysteriousgame.systems;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import mysteriousgame.contest;
import mysteriousgame.core.DataFiles;
import mysteriousgame.researchtopic;

/**
 * 从 {@code data/*.json} 覆盖代码里的默认目录。解析失败或文件不存在时保留嵌入数据。
 */
public final class Catalogs {

    private Catalogs() {
    }

    public static boolean overlayColleges() {
        List<?> list = asList(DataFiles.readJson("colleges.json"));
        if (list == null) {
            return false;
        }
        String[] names = new String[list.size()];
        double[] diff = new double[list.size()];
        for (int i = 0; i < list.size(); i++) {
            Map<?, ?> map = asMap(list.get(i));
            if (map == null || !(map.get("name") instanceof String) || !(map.get("difficulty") instanceof Number)) {
                return false;
            }
            names[i] = (String) map.get("name");
            diff[i] = ((Number) map.get("difficulty")).doubleValue();
        }
        AdmissionsSystem.collegenames = names;
        AdmissionsSystem.collegedifficulty = diff;
        return true;
    }

    public static boolean overlayMajors() {
        List<?> list = asList(DataFiles.readJson("majors.json"));
        if (list == null) {
            return false;
        }
        String[] names = new String[list.size()];
        int[] diff = new int[list.size()];
        for (int i = 0; i < list.size(); i++) {
            Map<?, ?> map = asMap(list.get(i));
            if (map == null || !(map.get("name") instanceof String) || !(map.get("difficulty") instanceof Number)) {
                return false;
            }
            names[i] = (String) map.get("name");
            diff[i] = ((Number) map.get("difficulty")).intValue();
        }
        AdmissionsSystem.majornames = names;
        AdmissionsSystem.majordifficulties = diff;
        return true;
    }

    public static boolean overlayContests() {
        List<?> list = asList(DataFiles.readJson("contests.json"));
        if (list == null) {
            return false;
        }
        contest[] defs = new contest[list.size()];
        for (int i = 0; i < list.size(); i++) {
            Map<?, ?> map = asMap(list.get(i));
            if (map == null) {
                return false;
            }
            if (!(map.get("name") instanceof String) || !(map.get("subject") instanceof String)
                    || !(map.get("difficulty") instanceof Number) || !(map.get("month") instanceof Number)
                    || !(map.get("team") instanceof Boolean) || !(map.get("condition") instanceof String)) {
                return false;
            }
            Object param = map.get("conditionParam");
            if (param == null) {
                param = map.get("conditionparam");
            }
            if (param != null && !(param instanceof String)) {
                return false;
            }
            defs[i] = new contest(
                    (String) map.get("name"),
                    (String) map.get("subject"),
                    ((Number) map.get("difficulty")).doubleValue(),
                    ((Number) map.get("month")).intValue(),
                    ((Boolean) map.get("team")).booleanValue(),
                    (String) map.get("condition"),
                    param == null ? "" : (String) param);
        }
        ContestSystem.contestdefs = defs;
        return true;
    }

    public static boolean overlayResearchTopics(ArrayList<researchtopic> target) {
        List<?> list = asList(DataFiles.readJson("research_topics.json"));
        if (list == null || target == null) {
            return false;
        }
        ArrayList<researchtopic> loaded = new ArrayList<researchtopic>();
        for (int i = 0; i < list.size(); i++) {
            Map<?, ?> map = asMap(list.get(i));
            if (map == null) {
                return false;
            }
            if (!(map.get("subject") instanceof String) || !(map.get("name") instanceof String)
                    || !(map.get("difficulty") instanceof Number) || !(map.get("days") instanceof Number)
                    || !(map.get("reward") instanceof Number) || !(map.get("workload") instanceof Number)) {
                return false;
            }
            loaded.add(new researchtopic(
                    (String) map.get("subject"),
                    (String) map.get("name"),
                    ((Number) map.get("difficulty")).doubleValue(),
                    ((Number) map.get("days")).intValue(),
                    ((Number) map.get("reward")).doubleValue(),
                    ((Number) map.get("workload")).doubleValue()));
        }
        target.clear();
        target.addAll(loaded);
        return true;
    }

    private static List<?> asList(Object parsed) {
        if (!(parsed instanceof List)) {
            return null;
        }
        List<?> list = (List<?>) parsed;
        if (list.isEmpty()) {
            return null;
        }
        return list;
    }

    private static Map<?, ?> asMap(Object item) {
        if (item instanceof Map) {
            return (Map<?, ?>) item;
        }
        return null;
    }
}
