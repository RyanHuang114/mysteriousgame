package mysteriousgame.core;

import mysteriousgame.player;

/**
 * SoftField：固定权重的多因子软激活（“情景场”）。
 * 不是训练网络；在期望大致贴近原常数的前提下，给增量/概率/分数一点场势调制。
 * activation≈0.5 时 modulateDelta(base)≈base（系数 0.75+0.5*a）。
 */
public final class SoftField {

    public static final class StatusSnapshot {
        public int year;
        public int month;
        public int day;
        public String weekday = "";
        public int grade;
        public int semester;
        public int live;
        public int liveMax;
        public int mood;
        public int moodMax;
        public double gpa;
        public String nationality = "";
        public int money;
        public int energy;
        public double tension;
        public String tensionLabel = "";
    }

    private static double lastActivation = 0.5;
    private static String lastProfile = "daily";

    private SoftField() {
    }

    private static double[] weights(String profile) {
        /* live, mood, luck, social, teacher, integrity, energy + bias as [7] unused in array; bias separate */
        if ("lunch".equals(profile)) {
            return new double[] { 0.35, 0.9, 0.35, 0.15, 0.05, 0.1, 0.3, -0.1 };
        }
        if ("lottery".equals(profile)) {
            return new double[] { 0.1, 0.35, 1.25, 0.05, 0.05, 0.15, 0.1, -0.35 };
        }
        if ("inspiration".equals(profile)) {
            return new double[] { 0.2, 0.55, 0.45, 0.1, 0.2, 0.25, 0.35, -0.2 };
        }
        if ("contest".equals(profile)) {
            return new double[] { 0.25, 0.35, 0.55, 0.35, 0.3, 0.2, 0.2, -0.05 };
        }
        if ("lesson".equals(profile)) {
            return new double[] { 0.45, 0.5, 0.15, 0.1, 0.35, 0.25, 0.55, -0.1 };
        }
        if ("trigger".equals(profile)) {
            return new double[] { 0.3, 0.55, 0.4, 0.45, 0.15, 0.15, 0.2, -0.25 };
        }
        /* daily */
        return new double[] { 0.55, 0.7, 0.25, 0.2, 0.15, 0.2, 0.25, -0.15 };
    }

    private static double clamp01(double x) {
        if (x < 0) {
            return 0;
        }
        if (x > 1) {
            return 1;
        }
        return x;
    }

    private static double sigmoid(double z) {
        if (z > 20) {
            return 1;
        }
        if (z < -20) {
            return 0;
        }
        return 1.0 / (1.0 + Math.exp(-z));
    }

    private static double[] features(player character) {
        double liveMax = Math.max(1, character.getLive_max());
        double moodMax = Math.max(1, character.getMood_max());
        return new double[] {
            clamp01(character.getLive() / liveMax),
            clamp01(character.getMood() / moodMax),
            clamp01(character.getLuckiness() / 100.0),
            clamp01(character.getSocialexp() / 100.0),
            clamp01((character.getTeachercred() + 50) / 150.0),
            clamp01(character.getIntegrity() / 100.0),
            clamp01((character.getEnergy() + 3) / 12.0)
        };
    }

    public static double activation(player character, String profileName) {
        String profile = profileName == null ? "daily" : profileName;
        double[] w = weights(profile);
        double[] f = features(character);
        double z = w[7];
        for (int i = 0; i < 7; i++) {
            z += w[i] * f[i];
        }
        double a = sigmoid(z);
        lastActivation = a;
        lastProfile = profile;
        return a;
    }

    /** 恒等：玩法数值保持原常数；SoftField 只给 HUD 用。 */
    public static int modulateDelta(int base, player character, String profileName) {
        return base;
    }

    public static double modulateProb(double p, player character, String profileName) {
        return p;
    }

    public static double modulateScore(double score, player character, String profileName) {
        return score;
    }

    public static double lastActivation() {
        return lastActivation;
    }

    public static String lastProfile() {
        return lastProfile;
    }

    public static String tensionLabel(double a) {
        if (a < 0.28) {
            return "沉滞";
        }
        if (a < 0.42) {
            return "平缓";
        }
        if (a < 0.58) {
            return "躁动";
        }
        if (a < 0.72) {
            return "紧绷";
        }
        return "沸腾";
    }

    public static StatusSnapshot snapshotForStatus(player character, int year, int month, int day,
            String weekday, int grade, int semester) {
        double a = activation(character, "daily");
        StatusSnapshot s = new StatusSnapshot();
        s.year = year;
        s.month = month;
        s.day = day;
        s.weekday = weekday == null ? "" : weekday;
        s.grade = grade;
        s.semester = semester;
        s.live = character.getLive();
        s.liveMax = character.getLive_max();
        s.mood = character.getMood();
        s.moodMax = character.getMood_max();
        s.gpa = character.getLastsemestergpa();
        s.nationality = character.getNationality();
        s.money = character.getMoney();
        s.energy = character.getEnergy();
        s.tension = a;
        s.tensionLabel = tensionLabel(a);
        return s;
    }
}
