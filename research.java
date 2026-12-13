package mysteriousgame;

import java.util.ArrayList;

import mysteriousgame.systems.ResearchCatalog;
import mysteriousgame.systems.ResearchProgress;
import mysteriousgame.systems.ResearchSubmissionPipeline;

/**
 * 科研门面。实现在 ResearchCatalog / ResearchProgress / ResearchSubmissionPipeline。
 */
public class research {

    public static ArrayList<researchtopic> researchtopics = ResearchCatalog.researchtopics;

    public static void daily(player character) {
        ResearchProgress.daily(character);
    }

    public static void scan(player character) {
        ResearchProgress.scan(character);
    }

    public static void checkevents(player character) {
        ResearchSubmissionPipeline.checkevents(character);
    }

}
