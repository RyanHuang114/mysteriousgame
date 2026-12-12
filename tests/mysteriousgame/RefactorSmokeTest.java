package mysteriousgame;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Scanner;

import mysteriousgame.core.FileGameStorage;
import mysteriousgame.core.GameStorage;
import mysteriousgame.ui.AbstractGameUI;
import mysteriousgame.ui.ConsoleUI;
import mysteriousgame.ui.GameUI;

/**
 * 显示/存储抽象层的冒烟测试（不依赖 Swing 窗口，可在无图形环境运行）。
 *
 * <p>覆盖：</p>
 * <ol>
 *   <li>ConsoleUI / gameinput 的旧输入语义（空行过滤、YN 归一、数字重试、skip）；</li>
 *   <li>自定义 GameUI 实现可以接管输出与输入（事件逻辑不感知具体 UI）；</li>
 *   <li>GameUI 的“手动存档”回调 + main.manualsave()；</li>
 *   <li>GameStorage 抽象：完整状态（时钟 + player + 事件列表 + startskipdate）往返；</li>
 *   <li>文件后端 FileGameStorage 往返；</li>
 *   <li>旧版 version=2 save.json 的向后兼容读取。</li>
 * </ol>
 *
 * <p>运行：先按 README 构建，然后</p>
 * <pre>
 * javac -encoding UTF-8 -cp build -d %TEMP%\mg_smoke tests\mysteriousgame\RefactorSmokeTest.java
 * java -cp "build;%TEMP%\mg_smoke" mysteriousgame.RefactorSmokeTest %TEMP%\mg_smoke_home
 * </pre>
 */
public class RefactorSmokeTest {

    static int fail = 0;

    static void check(boolean b, String message) {
        if (b) {
            System.out.println("ok: " + message);
        } else {
            System.out.println("FAIL: " + message);
            fail++;
        }
    }

    /** 内存存储后端：用于在测试里验证存档逻辑与介质无关。 */
    static class MemoryStorage implements GameStorage {
        String data;
        Object legacy;

        public boolean exists() {
            return data != null;
        }

        public String read() {
            return data;
        }

        public void write(String text) {
            data = text;
        }

        public Object readLegacy() {
            return legacy;
        }
    }

    /** 自定义 UI：记录输出、按脚本提供输入，用来证明事件逻辑只依赖 GameUI。 */
    static class ScriptedUI extends AbstractGameUI {
        final StringBuilder out = new StringBuilder();
        final ArrayList<String> input = new ArrayList<String>();
        int pos = 0;

        protected String readRawLine() {
            return pos < input.size() ? input.get(pos++) : "";
        }

        protected void writeRaw(String text) {
            out.append(text);
        }

        protected void writeNewline() {
            out.append('\n');
        }
    }

    public static void main(String[] args) throws Exception {
        String home = args.length > 0 ? args[0] : System.getProperty("java.io.tmpdir");
        String previousHome = System.getProperty("user.home");
        System.setProperty("user.home", home);

        testConsoleInput();
        testCustomUI();
        testManualSaveHook();
        testCompleteStateRoundTrip();
        testFileBackend(home);
        testVersion2Compatibility();

        System.setProperty("user.home", previousHome);
        System.out.println(fail == 0 ? "ALL PASS" : ("FAILURES=" + fail));
        if (fail != 0) {
            System.exit(1);
        }
    }

    /* 1. 旧输入语义 */
    static void testConsoleInput() {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        PrintStream out = new PrintStream(buf, true, StandardCharsets.UTF_8);
        ConsoleUI ui = new ConsoleUI(new Scanner("\n\nabc\n42\n"), out);
        ui.typewriter(false);
        check(ui.nextLine().equals("abc"), "ConsoleUI 过滤空行后返回 abc");
        check(ui.nextInt() == 42, "ConsoleUI 非法数字后重试得到 42");

        ConsoleUI yn = new ConsoleUI(new Scanner("y\nN\n"), out);
        check(yn.nextLine().equals("Y"), "ConsoleUI 小写 y 归一为 Y");
        check(yn.nextLine().equals("N"), "ConsoleUI 大写 N 保持 N");

        ConsoleUI range = new ConsoleUI(new Scanner("0\n99\n5\n"), out);
        check(range.nextInt(1, 10) == 5, "ConsoleUI 越界数字后重试");

        main.year = 2026;
        main.month = 9;
        main.day = 1;
        main.grade = 10;
        main.semester = 1;
        ConsoleUI skip = new ConsoleUI(new Scanner("skip\n10\nY\n"), new PrintStream(new ByteArrayOutputStream()));
        skip.setSkipEnabled(true);
        boolean threw = false;
        try {
            skip.nextLine();
        } catch (GameUI.SkipException e) {
            threw = true;
        }
        check(threw, "ConsoleUI skip 确认后抛出 SkipException");
        check(main.year == 2026 && main.month == 9 && main.day == 11, "ConsoleUI skip 10 天后日期正确");
        skip.setSkipEnabled(false);
    }

    /* 2. 事件逻辑只依赖 GameUI：自定义实现即可接管输出与输入 */
    static void testCustomUI() {
        ScriptedUI ui = new ScriptedUI();
        ui.input.add("Y");
        main.installUI(ui);
        main.print("line-one");
        main.println("line-two");
        main.newline();
        check(main.getUI() == ui, "installUI 替换当前 GameUI");
        check(main.input == ui, "main.input 与 main.ui 指向同一抽象对象");
        check(ui.out.toString().equals("line-one\nline-two\n\n"), "自定义 UI 收到相同顺序的文本输出");
        check(main.input.nextLine().equals("Y"), "自定义 UI 提供输入");
        check(main.manualsave() == false, "没有当前玩家时 manualsave 返回 false");
    }

    /* 3. 手动存档回调（桌面“保存”按钮走这条路径） */
    static void testManualSaveHook() {
        MemoryStorage memory = new MemoryStorage();
        savegame.setStorage(memory);
        try {
            player p = new player("ManualSaver");
            p.setMoney(123);
            main.year = 2027;
            main.month = 11;
            main.day = 20;
            main.grade = 11;
            main.semester = 1;
            main.dailyeventlist = new ArrayList<String>();
            main.dailyeventlist.add("上课");
            main.futureeventlist = new ArrayList<String>();
            main.futureeventlist.add("SAT(stupid american test)");
            main.futureeventtime = new ArrayList<Integer>();
            main.futureeventtime.add(20271201);
            main.startskipdate = 20250915;
            main.currentplayer = p;

            ScriptedUI ui = new ScriptedUI();
            main.installUI(ui);
            check(ui.requestSave(), "UI 的保存请求回调触发 manualsave 并成功");
            check(memory.data != null && memory.data.contains("\"version\": 3"), "手动存档写入 version=3");
            check(memory.data.contains("\"dailyeventlist\"") && memory.data.contains("\"futureeventtime\""),
                    "手动存档包含事件列表字段");
            check(memory.data.contains("\"startskipdate\": 20250915"), "手动存档包含 startskipdate");
            check(memory.data.contains("ManualSaver"), "手动存档包含当前玩家");
            /* 存档不消耗输入：保存后仍能读到下一个输入 */
            ui.input.add("N");
            check(main.input.nextLine().equals("N"), "手动存档后待输入内容未被消耗");
        } finally {
            savegame.setStorage(null);
        }
    }

    /* 4. 完整状态往返 */
    static void testCompleteStateRoundTrip() {
        MemoryStorage memory = new MemoryStorage();
        savegame.setStorage(memory);
        try {
            player p = new player("Complete");
            p.setMoney(456);
            p.setLive(70);
            p.setMood(80);
            p.addsubject("AP Chemistry");
            p.getResearchlist().add("测试科研");
            main.year = 2028;
            main.month = 2;
            main.day = 15;
            main.grade = 12;
            main.semester = 2;
            main.loadedgame = false;
            main.dailyeventlist = new ArrayList<String>();
            main.dailyeventlist.add("上课");
            main.dailyeventlist.add("体育课");
            main.futureeventlist = new ArrayList<String>();
            main.futureeventlist.add("AP报名");
            main.futureeventtime = new ArrayList<Integer>();
            main.futureeventtime.add(20261201);
            main.startskipdate = 20260101;

            check(savegame.save(p), "完整状态保存成功");

            main.year = 2000;
            main.month = 1;
            main.day = 1;
            main.grade = 10;
            main.semester = 1;
            main.loadedgame = false;
            main.dailyeventlist = new ArrayList<String>();
            main.futureeventlist = new ArrayList<String>();
            main.futureeventtime = new ArrayList<Integer>();
            main.startskipdate = 0;

            player loaded = savegame.load();
            check(loaded != null, "完整状态读档返回玩家");
            check(loaded != null && loaded.getName().equals("Complete") && loaded.getMoney() == 456,
                    "完整状态读档保留玩家数值");
            check(main.year == 2028 && main.month == 2 && main.day == 15
                    && main.grade == 12 && main.semester == 2, "完整状态读档保留时钟");
            check(main.dailyeventlist.size() == 2 && main.dailyeventlist.get(1).equals("体育课"),
                    "完整状态读档保留 dailyeventlist");
            check(main.futureeventlist.size() == 1 && main.futureeventlist.get(0).equals("AP报名"),
                    "完整状态读档保留 futureeventlist");
            check(main.futureeventtime.size() == 1 && main.futureeventtime.get(0).intValue() == 20261201,
                    "完整状态读档保留 futureeventtime");
            check(main.startskipdate == 20260101, "完整状态读档保留 startskipdate");
            check(main.loadedgame, "读档后 loadedgame=true（主循环保留存档日期）");
        } finally {
            savegame.setStorage(null);
        }
    }

    /* 5. 文件后端 */
    static void testFileBackend(String home) throws Exception {
        File file = new File(new File(home, "filebackend"), "save.json");
        FileGameStorage backend = new FileGameStorage(file);
        savegame.setStorage(backend);
        try {
            player p = new player("FileBackend");
            p.setMoney(777);
            main.year = 2026;
            main.month = 5;
            main.day = 1;
            main.grade = 11;
            main.semester = 2;
            main.dailyeventlist = new ArrayList<String>();
            main.dailyeventlist.add("上课");
            check(savegame.save(p), "FileGameStorage 保存成功");
            check(file.exists(), "FileGameStorage 写出 save.json");
            String text = backend.read();
            check(text != null && text.contains("\"version\": 3"), "文件存档是 version=3 JSON");
            main.year = 2000;
            main.grade = 10;
            main.dailyeventlist = new ArrayList<String>();
            player loaded = savegame.load();
            check(loaded != null && loaded.getName().equals("FileBackend") && loaded.getMoney() == 777,
                    "FileGameStorage 读档保留玩家");
            check(main.year == 2026 && main.day == 1 && main.grade == 11, "FileGameStorage 读档保留时钟");
            check(main.dailyeventlist.size() == 1, "FileGameStorage 读档保留事件列表");
        } finally {
            savegame.setStorage(null);
        }
    }

    /* 6. version=2 旧档兼容 */
    static void testVersion2Compatibility() {
        MemoryStorage memory = new MemoryStorage();
        memory.data = "{\"version\": 2, \"year\": 2027, \"month\": 10, \"day\": 5,"
                + " \"grade\": 12, \"semester\": 1, \"player\": {\"name\": \"OldJson\"}}";
        savegame.setStorage(memory);
        try {
            main.loadedgame = false;
            main.startskipdate = 123;
            main.dailyeventlist = new ArrayList<String>();
            player p = savegame.load();
            check(p != null && p.getName().equals("OldJson"), "version=2 旧档可以读取 player");
            check(main.year == 2027 && main.month == 10 && main.day == 5
                    && main.grade == 12 && main.semester == 1, "version=2 旧档可以读取时钟");
            check(main.loadedgame, "version=2 读档后 loadedgame=true");
            check(main.startskipdate == 123, "version=2 没有的字段保持调用前的值");
        } finally {
            savegame.setStorage(null);
        }
    }
}
