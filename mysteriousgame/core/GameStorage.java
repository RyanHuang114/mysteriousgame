package mysteriousgame.core;

/**
 * 存档存储抽象层。
 *
 * <p>savegame 的版本号、反射序列化、旧档迁移等“存档逻辑”只依赖本接口；
 * 具体的持久化介质（桌面文件、内存、以后的新后端）由实现类决定。
 * 桌面版使用 {@code mysteriousgame.storage.FileGameStorage}；测试可以使用内存实现。</p>
 *
 * <p>实现类不应抛出检查异常：读取失败返回 null，写入失败抛出运行时异常，
 * 由 savegame 统一捕获并转换为 false。</p>
 */
public interface GameStorage {

    /** 存档是否存在（只看主存档，不含旧版 save.dat）。 */
    boolean exists();

    /** 读取主存档文本；不存在或读取失败返回 null。 */
    String read();

    /** 覆盖写入主存档文本；失败时抛出 RuntimeException。 */
    void write(String data);

    /**
     * 读取旧版（Java 序列化 save.dat）存档。
     *
     * @return {@link LegacySaveData}；没有旧档或读取失败返回 null
     */
    default Object readLegacy() {
        return null;
    }
}
