package mysteriousgame.ui;

import java.util.function.BooleanSupplier;

/**
 * 显示/输入抽象层。
 *
 * <p>事件逻辑（mainline / research / specialevent / cheatevent / achievements 以及 main 的主循环）
 * 只通过 {@code main.print} / {@code main.input} 使用本接口，不直接接触 Swing、Scanner、System.out
 * 或任何文件存储。桌面 Swing、控制台以及以后的新 GUI 都实现这个接口。</p>
 *
 * <p>输出语义：{@link #print(String)} 表示“输出一行”（桌面实现会逐字显示并换行）；
 * {@link #println(String)} 表示“原样输出一行”；{@link #newline()} 输出空行。</p>
 */
public interface GameUI {

    /* ==================== 文本输出 ==================== */

    /** 输出一行文本并换行；桌面 Swing 实现会逐字显示，控制台实现直接输出。对应旧的 main.print。 */
    void print(String text);

    /** 原样输出一行文本。对应旧的 System.out.println。 */
    void println(String text);

    /** 输出一个空行。 */
    void newline();

    /** 一次性输出若干选项行（不做逐字显示）。 */
    void printOptions(String[] options);

    /* ==================== 输入 ==================== */

    /** 读取一行有效输入：过滤空行、把 y/n 归一为 Y/N、处理 skip 指令。 */
    String nextLine();

    /** 读取一个整数：非法输入会重新询问。 */
    int nextInt();

    /** 读取 [min, max] 区间内的整数：越界会重新询问。 */
    int nextInt(int min, int max);

    /* 语义更直观的别名，新代码可以使用；旧名 nextLine/nextInt 保留给现有事件逻辑。 */
    default String readLine() {
        return nextLine();
    }

    default int readInt() {
        return nextInt();
    }

    default int readInt(int min, int max) {
        return nextInt(min, max);
    }

    /**
     * 询问要跳过多少天并确认。
     *
     * @return 目标日期（yyyyMMdd）；0 表示取消
     */
    int nextSkipTarget(int basey, int basem, int based);

    /* ==================== skip 指令开关 ==================== */

    /** 只有进入游戏主循环后才把 "skip" 当成跳转指令（与旧 gameinput.enabled 等价）。 */
    void setSkipEnabled(boolean enabled);

    boolean isSkipEnabled();

    /* ==================== 手动存档回调 ==================== */

    /** 注册“手动存档”回调；提供保存按钮/菜单的 UI 在用户点击时调用 {@link #requestSave()}。 */
    void setSaveHandler(BooleanSupplier saveHandler);

    /** 触发一次手动存档；未注册回调或存档失败时返回 false。 */
    boolean requestSave();

    /* ==================== 生命周期 ==================== */

    /**
     * 创建并显示界面。
     *
     * @return false 表示当前环境无法启动该界面（例如无图形环境），调用方可以回退到控制台
     */
    default boolean start() {
        return true;
    }

    /** 停止界面释放资源（窗口是否销毁由具体实现决定）。 */
    default void stop() {
    }

    /** 释放输入资源；不要求关闭窗口。 */
    default void close() {
    }

    /** “skip N 天”确认后抛出的控制信号。UI 只携带目标日期，由 main.game 调用 skipsetdate。 */
    class SkipException extends RuntimeException {
        private static final long serialVersionUID = 1L;

        /** 目标日期 yyyyMMdd；0 表示没有目标。 */
        public final int targetDate;

        public SkipException() {
            this(0);
        }

        public SkipException(int targetDate) {
            super();
            this.targetDate = targetDate;
        }
    }
}
