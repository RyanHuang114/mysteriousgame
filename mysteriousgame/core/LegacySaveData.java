package mysteriousgame.core;

/** 旧版 save.dat（Java 序列化，版本1）的内容：时钟 + player 对象。 */
public class LegacySaveData {

    public int year;
    public int month;
    public int day;
    public int grade;
    public int semester;

    /** mysteriousgame.player 实例（用 Object 保存，避免 core 包反向依赖领域类）。 */
    public Object player;
}
