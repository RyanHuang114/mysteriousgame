package mysteriousgame.core;

import mysteriousgame.ui.GameUI;

/**
 * 文本端口：输出、输入和延时都转给当前安装的 {@link GameUI}。
 * 事件逻辑使用本类，而不是直接调用 {@code main.print} / {@code main.input}。
 */
public final class GameIO {

    private static GameUI ui;

    private GameIO() {
    }

    public static void setUI(GameUI newUI) {
        ui = newUI;
    }

    public static GameUI getUI() {
        return ui;
    }

    /** 当前输入端口，与已安装的 GameUI 是同一个对象。 */
    public static GameUI getInput() {
        return ui;
    }

    public static void print(String text) {
        ui.print(text);
    }

    public static void println(String text) {
        ui.println(text);
    }

    public static void newline() {
        ui.newline();
    }

    public static void printOptions(String[] options) {
        ui.printOptions(options);
    }

    public static void delay(int ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    public static void delay() {
        delay(2500);
    }
}
