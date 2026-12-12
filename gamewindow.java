package mysteriousgame;

import javax.swing.JFrame;
import javax.swing.JTextArea;
import javax.swing.JTextField;

import mysteriousgame.ui.SwingUI;

/**
 * 兼容层：旧代码/旧测试仍然可以调用 gamewindow.start() 和几个访问器。
 *
 * <p>真正的 Swing 实现在 {@link mysteriousgame.ui.SwingUI}；本类不再包含任何窗口或
 * System.out/System.in 重定向逻辑，只做转发。{@link #skipLine} 字段为旧测试保留，
 * 点击文字区域时 {@code SwingUI} 会同步置位。</p>
 */
public class gamewindow {

    /** 旧的“点击立即显示当前整行”标志；保留给旧测试与兼容代码。 */
    public static volatile boolean skipLine = false;

    private gamewindow() {
    }

    /** 旧入口：创建并显示桌面窗口（等价于 desktopLauncher.startDesktopUI()）。 */
    public static void start() {
        desktopLauncher.startDesktopUI();
    }

    private static SwingUI ui() {
        return main.getUI() instanceof SwingUI ? (SwingUI) main.getUI() : null;
    }

    static JFrame getFrame() {
        SwingUI ui = ui();
        return ui == null ? null : ui.getFrame();
    }

    static JTextField getField() {
        SwingUI ui = ui();
        return ui == null ? null : ui.getField();
    }

    static JTextArea getArea() {
        SwingUI ui = ui();
        return ui == null ? null : ui.getArea();
    }

    static String getDisplayText() {
        SwingUI ui = ui();
        return ui == null ? "" : ui.getDisplayText();
    }
}
