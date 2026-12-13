package mysteriousgame.core;

import java.util.ArrayList;

import mysteriousgame.player;

/**
 * 一局游戏的可变会话状态：时钟、事件队列、读档标记和当前玩家。
 * 原先是 {@code main} 的静态字段。
 */
public final class GameSession {

    private GameSession() {
    }

    public static int year;
    public static int month;
    public static int day;
    public static int grade;
    public static int semester;
    public static ArrayList<String> dailyeventlist = new ArrayList<String>();
    public static ArrayList<String> futureeventlist = new ArrayList<String>();
    public static ArrayList<Integer> futureeventtime = new ArrayList<Integer>();
    public static player currentplayer;
    public static boolean loadedgame = false;
    public static int startskipdate = 0;
}
