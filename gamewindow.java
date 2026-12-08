package mysteriousgame;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Font;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.io.IOException;
import java.io.OutputStream;
import java.io.PipedInputStream;
import java.io.PipedOutputStream;
import java.io.PrintStream;
import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.CharsetDecoder;
import java.nio.charset.CoderResult;
import java.nio.charset.StandardCharsets;
import javax.swing.BorderFactory;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;
import javax.swing.JTextField;
import javax.swing.SwingUtilities;

/*图形化控制台：文字仍逐字打印，点击文字区域可立即显示当前整行；输入在底部输入框*/
public class gamewindow {
    public static volatile boolean skipLine=false;
    private static JFrame frame;
    private static JTextArea area;
    private static JTextField field;
    private static PipedOutputStream pipeout;
    private static boolean started=false;

    public static void start(){
        if(started){
            SwingUtilities.invokeLater(() -> {
                area.setText("");
                field.requestFocusInWindow();
            });
            return;
        }
        PipedInputStream pipein;
        try{
            pipein=new PipedInputStream(65536);
            pipeout=new PipedOutputStream(pipein);
        }
        catch(IOException e){
            return;
        }
        try{
            SwingUtilities.invokeAndWait(() -> build());
        }
        catch(Exception e){
            return;
        }
        System.setOut(new PrintStream(new ConsoleOutputStream(), true, StandardCharsets.UTF_8));
        System.setErr(new PrintStream(new ConsoleOutputStream(), true, StandardCharsets.UTF_8));
        System.setIn(pipein);
        main.input=new gameinput();
        started=true;
    }

    private static void build(){
        frame=new JFrame("Mysterious Game");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setSize(980, 660);
        frame.setLocationRelativeTo(null);
        area=new JTextArea();
        area.setEditable(false);
        area.setLineWrap(true);
        area.setWrapStyleWord(true);
        area.setFont(new Font("Microsoft YaHei", Font.PLAIN, 16));
        area.setBackground(new Color(18,18,18));
        area.setForeground(new Color(235,235,235));
        area.setCaretColor(new Color(235,235,235));
        area.setFocusable(false);
        area.addMouseListener(new MouseAdapter(){
            public void mousePressed(MouseEvent e){
                skipLine=true;
                if(field!=null){
                    field.requestFocusInWindow();
                }
            }
        });
        JScrollPane sp=new JScrollPane(area);
        sp.setBorder(null);
        sp.getVerticalScrollBar().setUnitIncrement(24);
        JLabel hint=new JLabel("  点击上方文字区域：立即显示当前整行；在下方输入后按回车");
        hint.setOpaque(true);
        hint.setBackground(new Color(30,30,30));
        hint.setForeground(new Color(180,180,180));
        hint.setFont(new Font("Microsoft YaHei", Font.PLAIN, 13));
        field=new JTextField();
        field.setFont(new Font("Microsoft YaHei", Font.PLAIN, 16));
        field.setBackground(new Color(35,35,35));
        field.setForeground(Color.WHITE);
        field.setCaretColor(Color.WHITE);
        field.setBorder(BorderFactory.createEmptyBorder(8,10,8,10));
        field.addActionListener(e -> {
            String s=field.getText();
            field.setText("");
            appendEcho(s);
            try{
                pipeout.write((s+"\n").getBytes(StandardCharsets.UTF_8));
                pipeout.flush();
            }
            catch(Exception ex){
            }
            field.requestFocusInWindow();
        });
        JPanel bottom=new JPanel(new BorderLayout());
        bottom.setBackground(new Color(30,30,30));
        bottom.add(field, BorderLayout.CENTER);
        frame.add(hint, BorderLayout.NORTH);
        frame.add(sp, BorderLayout.CENTER);
        frame.add(bottom, BorderLayout.SOUTH);
        frame.setVisible(true);
        field.requestFocusInWindow();
    }

    private static void appendEcho(String s){
        SwingUtilities.invokeLater(() -> {
            area.append("> "+s+"\n");
            area.setCaretPosition(area.getDocument().getLength());
        });
    }

    static JFrame getFrame(){
        return frame;
    }

    static JTextField getField(){
        return field;
    }

    static JTextArea getArea(){
        return area;
    }

    static String getDisplayText(){
        return area==null ? "" : area.getText();
    }

    private static class ConsoleOutputStream extends OutputStream {
        private final ByteBuffer buf=ByteBuffer.allocate(8);
        private final CharsetDecoder dec=StandardCharsets.UTF_8.newDecoder();

        public synchronized void write(int b){
            buf.put((byte)b);
            buf.flip();
            CharBuffer cb=CharBuffer.allocate(8);
            CoderResult r=dec.decode(buf, cb, false);
            if(cb.position()>0){
                String s=new String(cb.array(), 0, cb.position());
                SwingUtilities.invokeLater(() -> {
                    if(area!=null){
                        area.append(s);
                        area.setCaretPosition(area.getDocument().getLength());
                    }
                });
            }
            buf.compact();
        }
    }
}
