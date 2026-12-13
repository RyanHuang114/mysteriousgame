package mysteriousgame.core;

/**
 * CalendarMath：从 mainline / research 拆出的实现，行为与原文一致。
 */
public final class CalendarMath {

    private CalendarMath() {
    }


    /*日期工具：游戏日历固定2月28天，2025/9/1为星期一 */
    public static int datenum(int y, int m, int d){
        int[] mon={31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        int n=(y-2025)*365;
        for(int i=0; i<m-1; i++){
            n+=mon[i];
        }
        n+=d;
        return n;
    }


    public static int weekday(int y, int m, int d){
        return Math.floorMod(datenum(y,m,d)-datenum(2025,9,1), 7); /*0=星期一*/
    }


    public static String weekdayname(int w){
        String[] names={"星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"};
        return names[w];
    }


    public static int adddays(int y, int m, int d, int n){
        int[] mon={31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        while(n>0){
            d++;
            if(d>mon[m-1]){
                d=1;
                m++;
                if(m>12){
                    m=1;
                    y++;
                }
            }
            n--;
        }
        return y*10000+m*100+d;
    }


    public static int minusmonth(int y, int m, int d){
        if(m==1){
            y--;
            m=12;
        }
        else{
            m--;
        }
        return y*10000+m*100+d;
    }


    public static int dateyear(int date){
        return date/10000;
    }


    public static int datemonth(int date){
        return date/100%100;
    }


    public static int dateday(int date){
        return date%100;
    }



    public static int monthdays(int m){
        int[] days={31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        return days[m-1];
    }

}
