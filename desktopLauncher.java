package mysteriousgame;

import mysteriousgame.ui.ConsoleUI;
import mysteriousgame.ui.GameUI;
import mysteriousgame.ui.SwingUI;

/**
 * 桌面入口：启动 SwingUI 后运行 core 的 main.runApp()。
 *
 * <p>旧的 {@code java -cp build mysteriousgame.main} 仍然等价（main.main 委托到本类），
 * 因此已经打包的 exe（入口类 mysteriousgame.main）无需修改即可继续工作；
 * 新打包也可以直接把入口设为 {@code mysteriousgame.desktopLauncher}。</p>
 */
public class desktopLauncher {

    private desktopLauncher() {
    }

    public static void main(String[] args) {
        launch(args);
    }

    public static void launch(String[] args) {
        startDesktopUI();
        main.runApp();
    }

    /**
     * 创建并显示 Swing 窗口并把它安装为 main.ui / main.input。
     * 已经启动时只清空文本、聚焦输入框（与旧 gamewindow.start() 的重开行为一致）。
     * 如果当前环境无法创建窗口，则回退到控制台 UI。
     */
    public static void startDesktopUI() {
        GameUI current = main.getUI();
        if (current instanceof SwingUI && ((SwingUI) current).isStarted()) {
            ((SwingUI) current).reset();
            return;
        }
        SwingUI ui = new SwingUI();
        main.installUI(ui);
        if (!ui.start()) {
            ConsoleUI console = new ConsoleUI();
            console.typewriter(true);
            main.installUI(console);
        }
    }
}
