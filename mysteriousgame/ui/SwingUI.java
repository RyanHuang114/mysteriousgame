package mysteriousgame.ui;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Font;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.io.OutputStream;
import java.io.PrintStream;
import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.CharsetDecoder;
import java.nio.charset.CoderResult;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.LinkedBlockingQueue;

import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;
import javax.swing.JTextField;
import javax.swing.SwingUtilities;
import javax.swing.Timer;

/**
 * 桌面 Swing 版 GameUI：复刻旧 gamewindow 的窗口、深色主题、逐字打印、点击立即显示整行、
 * 底部输入框与中文提示，并额外提供“保存”按钮（只改界面，不改变游戏内打印的任何文字）。
 */
public class SwingUI extends AbstractGameUI {

    /** 旧版逐字打印速度：25ms/字。 */
    public static final int CHAR_DELAY_MS = 25;

    private static final String SAVE_TEXT = "保存";
    private static final String SAVED_TEXT = "已保存";
    private static final String SAVE_FAIL_TEXT = "未保存";

    private final LinkedBlockingQueue<String> lines = new LinkedBlockingQueue<String>();
    private volatile boolean started = false;
    private volatile boolean skipTyping = false;

    private JFrame frame;
    private JTextArea area;
    private JTextField field;
    private JButton saveButton;

    public SwingUI() {
        /* 默认与旧版完全一致（25ms/字）；测试/无障碍场景可用 -Dmysteriousgame.ui.charDelayMs=0 关闭延时。 */
        charDelayMs = Integer.getInteger("mysteriousgame.ui.charDelayMs", CHAR_DELAY_MS).intValue();
        if (charDelayMs < 0) {
            charDelayMs = 0;
        }
    }

    /* ==================== 生命周期 ==================== */

    @Override
    public boolean start() {
        if (started) {
            reset();
            return true;
        }
        try {
            SwingUtilities.invokeAndWait(new Runnable() {
                public void run() {
                    build();
                }
            });
        } catch (Exception e) {
            return false;
        }
        try {
            PrintStream sink = new PrintStream(new AreaOutputStream(), true, StandardCharsets.UTF_8);
            System.setOut(sink);
            System.setErr(sink);
        } catch (Exception e) {
            /* 无法重定向时保留原来的输出流；游戏自身文字已直接写入文本区。 */
        }
        started = true;
        return true;
    }

    /** 旧 gamewindow.start() 的“已启动”分支行为：清空文本并聚焦输入框。 */
    public void reset() {
        if (!started) {
            return;
        }
        SwingUtilities.invokeLater(new Runnable() {
            public void run() {
                if (area != null) {
                    area.setText("");
                }
                if (field != null) {
                    field.requestFocusInWindow();
                }
            }
        });
    }

    public boolean isStarted() {
        return started;
    }

    @Override
    public void close() {
        /* 窗口由 EXIT_ON_CLOSE 负责关闭；游戏重开时窗口继续复用，与旧版一致。 */
    }

    /* ==================== 窗口构建（复刻旧 gamewindow） ==================== */

    private void build() {
        frame = new JFrame("Mysterious Game");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setSize(980, 660);
        frame.setLocationRelativeTo(null);
        area = new JTextArea();
        area.setEditable(false);
        area.setLineWrap(true);
        area.setWrapStyleWord(true);
        area.setFont(new Font("Microsoft YaHei", Font.PLAIN, 16));
        area.setBackground(new Color(18, 18, 18));
        area.setForeground(new Color(235, 235, 235));
        area.setCaretColor(new Color(235, 235, 235));
        area.setFocusable(false);
        area.addMouseListener(new MouseAdapter() {
            public void mousePressed(MouseEvent e) {
                skipTyping = true;
                mysteriousgame.gamewindow.skipLine = true;
                if (field != null) {
                    field.requestFocusInWindow();
                }
            }
        });
        JScrollPane sp = new JScrollPane(area);
        sp.setBorder(null);
        sp.getVerticalScrollBar().setUnitIncrement(24);
        JLabel hint = new JLabel("  点击上方文字区域：立即显示当前整行；在下方输入后按回车");
        hint.setOpaque(true);
        hint.setBackground(new Color(30, 30, 30));
        hint.setForeground(new Color(180, 180, 180));
        hint.setFont(new Font("Microsoft YaHei", Font.PLAIN, 13));
        field = new JTextField();
        field.setFont(new Font("Microsoft YaHei", Font.PLAIN, 16));
        field.setBackground(new Color(35, 35, 35));
        field.setForeground(Color.WHITE);
        field.setCaretColor(Color.WHITE);
        field.setBorder(BorderFactory.createEmptyBorder(8, 10, 8, 10));
        field.addActionListener(e -> submitLine());
        saveButton = new JButton(SAVE_TEXT);
        saveButton.setFont(new Font("Microsoft YaHei", Font.PLAIN, 14));
        saveButton.setBackground(new Color(45, 45, 45));
        saveButton.setForeground(new Color(235, 235, 235));
        saveButton.setFocusable(false);
        saveButton.setOpaque(true);
        saveButton.setBorder(BorderFactory.createEmptyBorder(8, 14, 8, 14));
        saveButton.addActionListener(e -> onSaveButton());
        JPanel bottom = new JPanel(new BorderLayout());
        bottom.setBackground(new Color(30, 30, 30));
        bottom.add(field, BorderLayout.CENTER);
        bottom.add(saveButton, BorderLayout.EAST);
        frame.add(hint, BorderLayout.NORTH);
        frame.add(sp, BorderLayout.CENTER);
        frame.add(bottom, BorderLayout.SOUTH);
        frame.setVisible(true);
        field.requestFocusInWindow();
    }

    private void submitLine() {
        String s = field.getText();
        field.setText("");
        appendEcho(s);
        lines.offer(s);
        field.requestFocusInWindow();
    }

    private void onSaveButton() {
        boolean ok = requestSave();
        if (saveButton == null) {
            return;
        }
        saveButton.setText(ok ? SAVED_TEXT : SAVE_FAIL_TEXT);
        Timer timer = new Timer(1500, e -> {
            if (saveButton != null) {
                saveButton.setText(SAVE_TEXT);
            }
        });
        timer.setRepeats(false);
        timer.start();
    }

    private void appendEcho(String s) {
        SwingUtilities.invokeLater(new Runnable() {
            public void run() {
                if (area != null) {
                    area.append("> " + s + "\n");
                    area.setCaretPosition(area.getDocument().getLength());
                }
            }
        });
    }

    /* ==================== 输出 ==================== */

    @Override
    protected void writeRaw(String text) {
        if (text == null || text.isEmpty()) {
            return;
        }
        SwingUtilities.invokeLater(new Runnable() {
            public void run() {
                if (area != null) {
                    area.append(text);
                    area.setCaretPosition(area.getDocument().getLength());
                }
            }
        });
    }

    @Override
    protected void writeNewline() {
        SwingUtilities.invokeLater(new Runnable() {
            public void run() {
                if (area != null) {
                    area.append("\n");
                    area.setCaretPosition(area.getDocument().getLength());
                }
            }
        });
    }

    /* ==================== 输入 ==================== */

    @Override
    protected String readRawLine() {
        try {
            return lines.take();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("输入等待被中断", e);
        }
    }

    /* ==================== 点击跳过打字 ==================== */

    @Override
    protected boolean supportsSkipTyping() {
        return true;
    }

    @Override
    protected void clearSkip() {
        skipTyping = false;
        mysteriousgame.gamewindow.skipLine = false;
    }

    @Override
    protected boolean consumeSkip() {
        return skipTyping;
    }

    /* ==================== 兼容旧测试的访问器 ==================== */

    public JFrame getFrame() {
        return frame;
    }

    public JTextField getField() {
        return field;
    }

    public JTextArea getArea() {
        return area;
    }

    public JButton getSaveButton() {
        return saveButton;
    }

    public String getDisplayText() {
        return area == null ? "" : area.getText();
    }

    /* ==================== System.out/err 重定向（复刻旧 gamewindow 行为） ==================== */

    private class AreaOutputStream extends OutputStream {
        private final ByteBuffer buf = ByteBuffer.allocate(8);
        private final CharsetDecoder dec = StandardCharsets.UTF_8.newDecoder();

        @Override
        public synchronized void write(int b) {
            buf.put((byte) b);
            buf.flip();
            CharBuffer cb = CharBuffer.allocate(8);
            CoderResult r = dec.decode(buf, cb, false);
            if (cb.position() > 0) {
                String s = new String(cb.array(), 0, cb.position());
                SwingUtilities.invokeLater(new Runnable() {
                    public void run() {
                        if (area != null) {
                            area.append(s);
                            area.setCaretPosition(area.getDocument().getLength());
                        }
                    }
                });
            }
            buf.compact();
        }
    }
}
