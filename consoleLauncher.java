package mysteriousgame;

import mysteriousgame.ui.ConsoleUI;

/**
 * 纯控制台入口（不创建 Swing 窗口）：用于测试、无图形环境和脚本。
 *
 * <p>默认保留旧版 25ms/字的逐字显示观感；加 {@code --fast} 参数可以不延时直接输出。</p>
 */
public class consoleLauncher {

    private consoleLauncher() {
    }

    public static void main(String[] args) {
        boolean fast = false;
        for (int i = 0; i < args.length; i++) {
            if (args[i].equals("--fast")) {
                fast = true;
            }
        }
        ConsoleUI ui = new ConsoleUI();
        ui.typewriter(!fast);
        main.installUI(ui);
        main.runApp();
    }
}
