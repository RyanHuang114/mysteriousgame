package mysteriousgame.ui;

import java.util.function.BooleanSupplier;

import mysteriousgame.main;
import mysteriousgame.mainline;

/**
 * GameUI 的公共实现：统一打字机输出、输入校验、skip 指令与手动存档回调。
 *
 * <p>子类只需要提供最底层的“读一行原始文本”和“写一段文字/写一个换行”三个方法。
 * 这样桌面 Swing、控制台以及以后的新 GUI 可以共享完全相同的输入语义，
 * 而事件逻辑只依赖 GameUI。</p>
 */
public abstract class AbstractGameUI implements GameUI {

    /** 与旧 gameinput.enabled 等价：只有进入主循环后才把 "skip" 当跳转指令。 */
    public static boolean enabled = false;

    /** 每个字符之间的延时（毫秒）；0 表示不逐字显示（控制台/测试）。 */
    protected int charDelayMs = 0;

    private boolean handlingSkip = false;
    private BooleanSupplier saveHandler;

    /* ==================== 输出 ==================== */

    @Override
    public void print(String text) {
        if (text == null) {
            text = "";
        }
        if (charDelayMs <= 0 && !supportsSkipTyping()) {
            writeRaw(text);
            writeNewline();
            return;
        }
        clearSkip();
        for (int i = 0; i < text.length(); i++) {
            writeRaw(String.valueOf(text.charAt(i)));
            if (consumeSkip()) {
                if (i + 1 < text.length()) {
                    writeRaw(text.substring(i + 1));
                }
                break;
            }
            if (charDelayMs > 0) {
                try {
                    Thread.sleep(charDelayMs);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
        }
        writeNewline();
    }

    @Override
    public void println(String text) {
        writeRaw(text == null ? "" : text);
        writeNewline();
    }

    @Override
    public void newline() {
        writeNewline();
    }

    @Override
    public void printOptions(String[] options) {
        if (options == null) {
            return;
        }
        for (int i = 0; i < options.length; i++) {
            println(options[i]);
        }
    }

    /* ==================== 输入 ==================== */

    @Override
    public String nextLine() {
        while (true) {
            String line = readRawLine();
            if (enabled && !handlingSkip && line.trim().equals("skip")) {
                int target = nextSkipTarget(main.year, main.month, main.day);
                if (target != 0) {
                    mainline.skipsetdate(mainline.dateyear(target), mainline.datemonth(target), mainline.dateday(target));
                    throw new SkipException();
                }
                print("请继续输入刚才的内容。");
                continue;
            }
            if (line.trim().length() == 0) {
                print("输入不能为空，请重新输入。");
                continue;
            }
            String t = line.trim();
            if (t.equalsIgnoreCase("y")) {
                return "Y";
            }
            if (t.equalsIgnoreCase("n")) {
                return "N";
            }
            return line;
        }
    }

    @Override
    public int nextInt() {
        while (true) {
            String line = readRawLine();
            if (enabled && !handlingSkip && line.trim().equals("skip")) {
                int target = nextSkipTarget(main.year, main.month, main.day);
                if (target != 0) {
                    mainline.skipsetdate(mainline.dateyear(target), mainline.datemonth(target), mainline.dateday(target));
                    throw new SkipException();
                }
                print("请继续输入刚才的内容。");
                continue;
            }
            try {
                return Integer.parseInt(line.trim());
            } catch (Exception e) {
                print("输入无效，请输入数字。");
            }
        }
    }

    @Override
    public int nextInt(int min, int max) {
        while (true) {
            int v = nextInt();
            if (v >= min && v <= max) {
                return v;
            }
            print("输入无效，请输入 " + min + " 到 " + max + " 之间的数字。");
        }
    }

    @Override
    public int nextSkipTarget(int basey, int basem, int based) {
        handlingSkip = true;
        try {
            int days = -1;
            while (days < 0) {
                print("要跳过多少天？（输入0取消）");
                String s = readRawLine().trim();
                try {
                    days = Integer.parseInt(s);
                    if (days < 0) {
                        print("天数不能为负数。");
                    }
                } catch (Exception e) {
                    print("请输入整数天数。");
                }
            }
            if (days == 0) {
                print("已取消跳过。");
                return 0;
            }
            int target = mainline.adddays(basey, basem, based, days);
            if (target > 20280601) {
                target = 20280601;
            }
            int ty = mainline.dateyear(target);
            int tm = mainline.datemonth(target);
            int td = mainline.dateday(target);
            int academicstart = (tm >= 9) ? ty : ty - 1;
            int g = 10 + (academicstart - 2025);
            int sem = (tm >= 9 || tm == 1 || (tm == 2 && td < 15)) ? 1 : 2;
            print("将跳到 " + ty + "年" + tm + "月" + td + "日 " + mainline.weekdayname(mainline.weekday(ty, tm, td))
                    + "，" + g + "年级第" + sem + "学期。");
            print("跳过期间的事件不会结算，确认跳过？(Y/N)");
            while (true) {
                String c = readRawLine().trim();
                if (c.equalsIgnoreCase("Y")) {
                    return target;
                }
                if (c.equalsIgnoreCase("N")) {
                    print("已取消跳过。");
                    return 0;
                }
                print("请输入 Y 或 N。");
            }
        } finally {
            handlingSkip = false;
        }
    }

    @Override
    public void setSkipEnabled(boolean value) {
        enabled = value;
    }

    @Override
    public boolean isSkipEnabled() {
        return enabled;
    }

    /* ==================== 手动存档 ==================== */

    @Override
    public void setSaveHandler(BooleanSupplier saveHandler) {
        this.saveHandler = saveHandler;
    }

    @Override
    public boolean requestSave() {
        BooleanSupplier handler = this.saveHandler;
        return handler != null && handler.getAsBoolean();
    }

    /* ==================== 子类钩子 ==================== */

    /** 读取一行原始文本（不做空行过滤/YN 归一/skip 处理）。 */
    protected abstract String readRawLine();

    /** 原样输出一段文本（不换行）。 */
    protected abstract void writeRaw(String text);

    /** 输出一个换行。 */
    protected abstract void writeNewline();

    /** 桌面实现返回 true，表示需要逐字打印并支持点击跳过；控制台默认 false。 */
    protected boolean supportsSkipTyping() {
        return false;
    }

    /** 开始新一行前清除“立即显示整行”的点击标记。 */
    protected void clearSkip() {
    }

    /** 当前字符之后是否要立刻显示整行；返回 true 时调用方输出剩余文本并结束本行。 */
    protected boolean consumeSkip() {
        return false;
    }
}
