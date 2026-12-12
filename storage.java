package mysteriousgame;

import mysteriousgame.core.GameStorage;
import mysteriousgame.core.FileGameStorage;

/**
 * 平台存储定位器：savegame 通过它拿到当前的 GameStorage。
 *
 * <p>桌面版和现有测试默认使用文件后端（~/.mysteriousgame/save.json）；
 * 其他前端或测试可以在启动时用 {@link #set(GameStorage)} 换成自己的实现
 * （例如内存后端），存档逻辑本身不需要修改。</p>
 */
public final class storage {

    private static volatile GameStorage current;

    private storage() {
    }

    /** 当前存储后端；未设置时默认使用桌面文件后端。 */
    public static GameStorage get() {
        GameStorage s = current;
        if (s == null) {
            synchronized (storage.class) {
                if (current == null) {
                    current = new FileGameStorage();
                }
                s = current;
            }
        }
        return s;
    }

    /** 替换当前存储后端（应在游戏开始前调用）。 */
    public static void set(GameStorage backend) {
        current = backend;
    }

    /** 恢复默认文件后端。 */
    public static void resetDefault() {
        synchronized (storage.class) {
            current = null;
        }
    }
}
