package mysteriousgame;

import java.util.Scanner;

import mysteriousgame.ui.ConsoleUI;

/**
 * 兼容旧代码/旧测试的控制台输入类。
 *
 * <p>旧版 gameinput 里的输入校验、Y/N 归一、skip 指令与 SkipException 已全部上移到
 * {@link mysteriousgame.ui.AbstractGameUI}，本类只是保留旧类名和构造器：
 * {@code main.input = new gameinput(new Scanner("..."))} 仍然可用。
 * 新代码请面向 {@code mysteriousgame.ui.GameUI} 编程。</p>
 */
public class gameinput extends ConsoleUI {

    /** 与旧 gameinput.enabled 等价的开关（静态字段继承自 AbstractGameUI）。 */
    public gameinput() {
        super();
    }

    public gameinput(Scanner scanner) {
        super(scanner);
    }
}
