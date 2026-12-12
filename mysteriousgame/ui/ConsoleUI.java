package mysteriousgame.ui;

import java.io.InputStream;
import java.io.PrintStream;
import java.util.Scanner;

/**
 * 控制台版 GameUI：用 Scanner 读取 System.in、用 PrintStream 输出到 System.out。
 *
 * <p>作为测试和脚本使用的默认实现。默认不逐字延迟（测试可以快速跑完，输出内容与旧版
 * 逐字打印完全一致）；需要旧控制台观感时可调用 {@link #typewriter(boolean)} 打开 25ms/字。</p>
 */
public class ConsoleUI extends AbstractGameUI {

    private final Scanner scanner;
    private final PrintStream out;

    public ConsoleUI() {
        this(new Scanner(System.in), System.out);
    }

    public ConsoleUI(Scanner scanner) {
        this(scanner, System.out);
    }

    public ConsoleUI(Scanner scanner, PrintStream out) {
        this.scanner = scanner;
        this.out = out;
    }

    public ConsoleUI(PrintStream out, InputStream in) {
        this(new Scanner(in), out);
    }

    /** 打开/关闭逐字打印延时；打开时为旧版桌面程序的 25ms/字。 */
    public ConsoleUI typewriter(boolean on) {
        this.charDelayMs = on ? 25 : 0;
        return this;
    }

    @Override
    protected String readRawLine() {
        return scanner.nextLine();
    }

    @Override
    protected void writeRaw(String text) {
        out.print(text);
    }

    @Override
    protected void writeNewline() {
        out.println();
    }

    @Override
    public void close() {
        scanner.close();
    }
}
