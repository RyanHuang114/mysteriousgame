package mysteriousgame;

import java.util.Scanner;

/*输入包装：过滤空输入、非法数字；skip改成“跳过N天+确认” */
public class gameinput {
    private Scanner scanner;
    /*只有进入游戏主循环后才把skip当成跳转指令*/
    public static boolean enabled = false;
    private boolean handlingSkip = false;

    public gameinput() {
        scanner = new Scanner(System.in);
    }

    public gameinput(Scanner scanner) {
        this.scanner = scanner;
    }

    public String nextLine() {
        while(true){
            String line = scanner.nextLine();
            if(enabled && !handlingSkip && line.trim().equals("skip")){
                int target = nextSkipTarget(main.year, main.month, main.day);
                if(target != 0){
                    mainline.skipsetdate(mainline.dateyear(target), mainline.datemonth(target), mainline.dateday(target));
                    throw new SkipException();
                }
                main.print("请继续输入刚才的内容。");
                continue;
            }
            if(line.trim().length() == 0){
                main.print("输入不能为空，请重新输入。");
                continue;
            }
            String t = line.trim();
            if(t.equalsIgnoreCase("y")){
                return "Y";
            }
            if(t.equalsIgnoreCase("n")){
                return "N";
            }
            return line;
        }
    }

    public int nextInt() {
        while(true){
            String line = scanner.nextLine();
            if(enabled && !handlingSkip && line.trim().equals("skip")){
                int target = nextSkipTarget(main.year, main.month, main.day);
                if(target != 0){
                    mainline.skipsetdate(mainline.dateyear(target), mainline.datemonth(target), mainline.dateday(target));
                    throw new SkipException();
                }
                main.print("请继续输入刚才的内容。");
                continue;
            }
            try{
                return Integer.parseInt(line.trim());
            }
            catch(Exception e){
                main.print("输入无效，请输入数字。");
            }
        }
    }

    public int nextInt(int min, int max) {
        while(true){
            int v = nextInt();
            if(v >= min && v <= max){
                return v;
            }
            main.print("输入无效，请输入 " + min + " 到 " + max + " 之间的数字。");
        }
    }

    /*询问要跳过多少天并确认；返回目标日期(yyyyMMdd)，0表示取消*/
    public int nextSkipTarget(int basey, int basem, int based) {
        handlingSkip = true;
        try{
            int days = -1;
            while(days < 0){
                main.print("要跳过多少天？（输入0取消）");
                String s = scanner.nextLine().trim();
                try{
                    days = Integer.parseInt(s);
                    if(days < 0){
                        main.print("天数不能为负数。");
                    }
                }
                catch(Exception e){
                    main.print("请输入整数天数。");
                }
            }
            if(days == 0){
                main.print("已取消跳过。");
                return 0;
            }
            int target = mainline.adddays(basey, basem, based, days);
            if(target > 20280601){
                target = 20280601;
            }
            int ty = mainline.dateyear(target);
            int tm = mainline.datemonth(target);
            int td = mainline.dateday(target);
            int academicstart = (tm >= 9) ? ty : ty - 1;
            int g = 10 + (academicstart - 2025);
            int sem = (tm >= 9 || tm == 1 || (tm == 2 && td < 15)) ? 1 : 2;
            main.print("将跳到 " + ty + "年" + tm + "月" + td + "日 " + mainline.weekdayname(mainline.weekday(ty, tm, td))
                    + "，" + g + "年级第" + sem + "学期。");
            main.print("跳过期间的事件不会结算，确认跳过？(Y/N)");
            while(true){
                String c = scanner.nextLine().trim();
                if(c.equalsIgnoreCase("Y")){
                    return target;
                }
                if(c.equalsIgnoreCase("N")){
                    main.print("已取消跳过。");
                    return 0;
                }
                main.print("请输入 Y 或 N。");
            }
        }
        finally{
            handlingSkip = false;
        }
    }

    public void close() {
        scanner.close();
    }

    public static class SkipException extends RuntimeException {
        private static final long serialVersionUID = 1L;
    }
}
