package mysteriousgame.core;

import java.io.File;
import java.io.FileInputStream;
import java.io.ObjectInputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

/**
 * 桌面文件存档后端：{@code %USERPROFILE%\.mysteriousgame\save.json}。
 *
 * <p>沿用旧版位置和文件名；同一目录下的旧版 {@code save.dat}（Java 序列化）仍可读取一次，
 * 读取成功后的下一次自动存档会写成新的 save.json。</p>
 */
public class FileGameStorage implements GameStorage {

    public static final String DIR_NAME = ".mysteriousgame";
    public static final String SAVE_NAME = "save.json";
    public static final String LEGACY_NAME = "save.dat";

    private static final int LEGACY_VERSION = 1;

    private final File file;
    private final File legacyFile;

    public FileGameStorage() {
        this(defaultFile());
    }

    public FileGameStorage(File file) {
        this.file = file;
        File parent = file.getParentFile();
        this.legacyFile = parent == null ? new File(LEGACY_NAME) : new File(parent, LEGACY_NAME);
    }

    /** 默认存档文件：{@code ~/.mysteriousgame/save.json}。 */
    public static File defaultFile() {
        File dir = new File(System.getProperty("user.home"), DIR_NAME);
        if (!dir.exists()) {
            dir.mkdirs();
        }
        return new File(dir, SAVE_NAME);
    }

    public File getFile() {
        return file;
    }

    public File getLegacyFile() {
        return legacyFile;
    }

    @Override
    public boolean exists() {
        return file != null && file.exists();
    }

    @Override
    public String read() {
        if (file == null || !file.exists()) {
            return null;
        }
        try {
            return Files.readString(file.toPath(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    public void write(String data) {
        try {
            File parent = file.getParentFile();
            if (parent != null && !parent.exists()) {
                parent.mkdirs();
            }
            Files.writeString(file.toPath(), data, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("无法写入存档文件: " + file, e);
        }
    }

    /** 兼容旧版 save.dat（Java 序列化）。读取失败返回 null，不抛异常。 */
    @Override
    public Object readLegacy() {
        if (legacyFile == null || !legacyFile.exists()) {
            return null;
        }
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(legacyFile))) {
            int version = ois.readInt();
            if (version != LEGACY_VERSION) {
                return null;
            }
            LegacySaveData data = new LegacySaveData();
            data.year = ois.readInt();
            data.month = ois.readInt();
            data.day = ois.readInt();
            data.grade = ois.readInt();
            data.semester = ois.readInt();
            data.player = ois.readObject();
            return data;
        } catch (Exception e) {
            return null;
        }
    }
}
