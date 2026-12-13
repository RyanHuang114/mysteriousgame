package mysteriousgame.core;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

import mysteriousgame.savejson;

/**
 * 读取仓库 {@code data/} 下的 JSON。先看工作目录，再看 classpath。
 * 文件缺失或解析失败时返回 null，调用方使用代码里的默认数据。
 */
public final class DataFiles {

    private DataFiles() {
    }

    public static Object readJson(String filename) {
        String text = readText(filename);
        if (text == null || text.trim().length() == 0) {
            return null;
        }
        try {
            return savejson.parse(text);
        } catch (RuntimeException e) {
            return null;
        }
    }

    static String readText(String filename) {
        File dirFile = new File(System.getProperty("user.dir"), "data" + File.separator + filename);
        if (dirFile.isFile()) {
            try {
                return new String(Files.readAllBytes(dirFile.toPath()), StandardCharsets.UTF_8);
            } catch (Exception e) {
                return null;
            }
        }
        InputStream in = DataFiles.class.getResourceAsStream("/data/" + filename);
        if (in == null) {
            ClassLoader loader = DataFiles.class.getClassLoader();
            if (loader != null) {
                in = loader.getResourceAsStream("data/" + filename);
            }
        }
        if (in == null) {
            return null;
        }
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] tmp = new byte[4096];
            int n;
            while ((n = in.read(tmp)) >= 0) {
                bos.write(tmp, 0, n);
            }
            return new String(bos.toByteArray(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return null;
        } finally {
            try {
                in.close();
            } catch (Exception e) {
            }
        }
    }
}
