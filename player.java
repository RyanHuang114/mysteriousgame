package mysteriousgame;
import java.util.ArrayList;
import mysteriousgame.domain.AcademicsState;
import mysteriousgame.domain.AdmissionsState;
import mysteriousgame.domain.IntegrityState;
import mysteriousgame.domain.ResearchState;
import mysteriousgame.domain.VitalState;
public class player implements java.io.Serializable {
    private static final long serialVersionUID = 1L;
    public String getName() {
        return name;
    }
    private ArrayList <String> applylist=new ArrayList<String>();
    private ArrayList <String> subjectlist=new ArrayList<String>();
    public void addsubject(String s){
        subjectlist.add(s);
    }
    public ArrayList<String> getsubjects(){
        return subjectlist;
    }
    public String getsubjects(int idx){
        return subjectlist.get(idx);
    }
    public ArrayList<String> getApplylist() {
        return applylist;
    }
    public String getApplylist(int idx) {
        return applylist.get(idx);
    }
    
    public void addApplylist(String s) {
        applylist.add(s);
    }
    public int getEnergy() {
        return energy;
    }
    public void setEnergy(int energy) {
        this.energy = energy;
    }
    private int energy;
    private String name;
    public int getLive() {
        return live;
    }
    public void setLive(int live) {
        if(live>live_max){
            live=live_max;
        }
        this.live = live;
    }
    private int live;
    public int getLive_max() {
        return live_max;
    }
    public void setLive_max(int live_max) {
        this.live_max = live_max;
    }
    private int live_max;
    public int getMood() {
        return mood;
    }
    public void setMood(int mood) {
        if(mood>mood_max){
            mood=mood_max;
        }
        this.mood = mood;
    }
    private int mood;
    public int getMood_max() {
        return mood_max;
    }
    public void setMood_max(int mood_max) {
        this.mood_max = mood_max;
    }
    private int mood_max;
    public double getGPA() {
        return GPA;
    }
    public void setGPA(double gPA) {
        GPA = gPA;
    }
    private double GPA;
    public String getNationality() {
        return nationality;
    }
    public void setNationality(String nationality) {
        this.nationality = nationality;
    }
    private String nationality;
    public int getStudent_status() {
        return student_status;
    }
    public void setStudent_status(int student_status) {
        this.student_status = student_status;
    }
    private int student_status;
    public double getSubjectexp(int idx) {
        return subjectexp.get(idx);
    }
    public void setSubjectexp(int idx, double value) {
        subjectexp.set(idx, value);
    }
    public void addsubjectexp(double value){
        subjectexp.add(value);
        dailygain.add(0.0);
    }
    private ArrayList<Double> subjectexp=new ArrayList<Double>(); /*英语，数学，物理，化学，生物，历史，地理，政治，体育，语文，计算机，经济，其他 */
    /*每天各学科已经提升的熟练度，用于“每科每天最多提升4点”的上限；与subjectexp下标一一对应 */
    private ArrayList<Double> dailygain=new ArrayList<Double>();
    public double getDailygain(int idx) {
        return dailygain.get(idx);
    }
    public void setDailygain(int idx, double value) {
        dailygain.set(idx, value);
    }
    public void resetDailygain() {
        for(int i=0; i<dailygain.size(); i++){
            dailygain.set(i, 0.0);
        }
    }
    /*下标0~11为固定学科；无法归类的课程从下标12开始依次各占一槽 */
    /*无法归入固定学科的课程（如AP Psychology、AP Seminar），在subjectexp后面各占一槽：下标从12开始，按首次上课的先后排列 */
    private ArrayList<String> subjectexpname=new ArrayList<String>();
    public int getextrasubject(String course){
        for(int i=0; i<subjectexpname.size(); i++){
            if(subjectexpname.get(i).equals(course)){
                return 12+i;
            }
        }
        subjectexpname.add(course);
        subjectexp.add(25.0);
        dailygain.add(0.0);
        return subjectexp.size()-1;
    }
    public int getSubjectexpSize() {
        return subjectexp.size();
    }
    public int getResearchexp() {
        return researchexp;
    }
    public void setResearchexp(int researchexp) {
        this.researchexp = researchexp;
    }
    private int researchexp;
    public int getSocialexp() {
        return socialexp;
    }
    public void setSocialexp(int socialexp) {
        this.socialexp = socialexp;
    }
    private int socialexp;
    public int getTeachercred() {
        return teachercred;
    }
    public void setTeachercred(int teachercred) {
        this.teachercred = teachercred;
    }
    private int teachercred;
    public int getMoney() {
        return money;
    }
    public void setMoney(int money) {
        this.money = money;
    }
    private int money;
    public int getIntegrity() {
        return integrity;
    }
    public void setIntegrity(int integrity) {
        this.integrity = integrity;
    }
    private int integrity;
    /* 作弊记录 */
    private int cheatcount;
    public int getCheatcount() {
        return cheatcount;
    }
    public void setCheatcount(int cheatcount) {
        this.cheatcount = cheatcount;
    }
    private boolean cheatbanned;
    public boolean ischeatbanned() {
        return cheatbanned;
    }
    public void setcheatbanned(boolean cheatbanned) {
        this.cheatbanned = cheatbanned;
    }
    private boolean cheatcaught;
    public boolean ischeatcaught() {
        return cheatcaught;
    }
    public void setcheatcaught(boolean cheatcaught) {
        this.cheatcaught = cheatcaught;
    }
    private boolean satcheatpurchased;
    public boolean issatcheatpurchased() {
        return satcheatpurchased;
    }
    public void setsatcheatpurchased(boolean satcheatpurchased) {
        this.satcheatpurchased = satcheatpurchased;
    }
    private int satcheatday;
    public int getsatcheatday() {
        return satcheatday;
    }
    public void setsatcheatday(int satcheatday) {
        this.satcheatday = satcheatday;
    }
    private boolean toeflcheatpurchased;
    public boolean istoeflcheatpurchased() {
        return toeflcheatpurchased;
    }
    public void settoeflcheatpurchased(boolean toeflcheatpurchased) {
        this.toeflcheatpurchased = toeflcheatpurchased;
    }
    private int toeflcheatday;
    public int gettoeflcheatday() {
        return toeflcheatday;
    }
    public void settoeflcheatday(int toeflcheatday) {
        this.toeflcheatday = toeflcheatday;
    }
    private ArrayList<String> achievementlist;
    public ArrayList<String> getAchievementlist() {
        if(achievementlist == null){
            achievementlist = new ArrayList<String>();
        }
        return achievementlist;
    }
    public void addAchievement(String s) {
        getAchievementlist().add(s);
    }
    private boolean lotterywon;
    public boolean islotterywon() {
        return lotterywon;
    }
    public void setlotterywon(boolean lotterywon) {
        this.lotterywon = lotterywon;
    }
    public int getLuckiness() {
        return luckiness;
    }
    private int luckiness;
    private boolean liveisdebuff;
    public boolean islivedebuff(){
        return liveisdebuff;
    }
    public int getLivedebuff_time() {
        return livedebuff_time;
    }
    public void setLivedebuff_time(int livedebuff_time) {
        this.livedebuff_time = livedebuff_time;
    }
    private int livedebuff_time;
    public void add_livedebufftime(){
        this.livedebuff_time++;
    }
    private boolean moodisdebuff;
    public boolean ismooddebuff(){
        return moodisdebuff;
    }
    public int getMooddebuff_time() {
        return mooddebuff_time;
    }
    public void setMooddebuff_time(int mooddebuff_time) {
        this.mooddebuff_time = mooddebuff_time;
    }
    private int mooddebuff_time;
    public void add_mooddebufftime(){
        this.mooddebuff_time++;
    }
    /* 每日更新生命/心情debuff计时：<75 +1，<50 +2，>75 -1，最低为0 */
    public void updateDebuffTimers(){
        livedebuff_time=nextDebuffTime(live, livedebuff_time);
        mooddebuff_time=nextDebuffTime(mood, mooddebuff_time);
        liveisdebuff=live<75;
        moodisdebuff=mood<75;
    }
    private int nextDebuffTime(int value, int time){
        if(value<50){
            return time+2;
        }
        if(value<75){
            return time+1;
        }
        if(value>75){
            return Math.max(0, time-1);
        }
        return time;
    }
    /*体育课次数：每上5次体育课，生命值上限+2 */
    private int pecount;
    public int getPecount() {
        return pecount;
    }
    public void setPecount(int pecount) {
        this.pecount = pecount;
    }
    /*托福/SAT的报名与出分状态，日期用yyyyMMdd整数保存，0表示未报名 */
    private boolean toeflbanned;
    public boolean istoeflbanned() {
        return toeflbanned;
    }
    public void settoeflbanned(boolean toeflbanned) {
        this.toeflbanned = toeflbanned;
    }
    private int toeflexam;
    public int gettoeflexam() {
        return toeflexam;
    }
    public void settoeflexam(int toeflexam) {
        this.toeflexam = toeflexam;
    }
    private int toeflscoreday;
    public int gettoeflscoreday() {
        return toeflscoreday;
    }
    public void settoeflscoreday(int toeflscoreday) {
        this.toeflscoreday = toeflscoreday;
    }
    private boolean satbanned;
    public boolean issatbanned() {
        return satbanned;
    }
    public void setsatbanned(boolean satbanned) {
        this.satbanned = satbanned;
    }
    private int satexam;
    public int getsatexam() {
        return satexam;
    }
    public void setsatexam(int satexam) {
        this.satexam = satexam;
    }
    private int satscoreday;
    public int getsatscoreday() {
        return satscoreday;
    }
    public void setsatscoreday(int satscoreday) {
        this.satscoreday = satscoreday;
    }
    private double toeflscorevalue;
    public double gettoeflscorevalue() {
        return toeflscorevalue;
    }
    public void settoeflscorevalue(double toeflscorevalue) {
        this.toeflscorevalue = toeflscorevalue;
    }
    private int satscorevalue;
    public int getsatscorevalue() {
        return satscorevalue;
    }
    public void setsatscorevalue(int satscorevalue) {
        this.satscorevalue = satscorevalue;
    }
    /*学期GPA：下标 (grade-10)*2+(semester-1)，即10上、10下、11上、11下、12上、12下 */
    private double[] semestergpasum=new double[6];
    private int[] semestergpacount=new int[6];
    public void setSemesterGPA(int grade, int semester, double gpa) {
        int idx=(grade-10)*2+(semester-1);
        if(idx>=0 && idx<semestergpasum.length){
            semestergpasum[idx]=gpa;
            semestergpacount[idx]=1;
        }
    }
    /*期中、期末各记一次，学期GPA取平均 */
    public void addSemesterGPA(int grade, int semester, double gpa) {
        int idx=(grade-10)*2+(semester-1);
        if(idx>=0 && idx<semestergpasum.length){
            semestergpasum[idx]+=gpa;
            semestergpacount[idx]++;
        }
    }
    public double getSemesterGPA(int grade, int semester) {
        int idx=(grade-10)*2+(semester-1);
        if(idx>=0 && idx<semestergpasum.length && semestergpacount[idx]>0){
            return semestergpasum[idx]/semestergpacount[idx];
        }
        return 0.0;
    }
    public double getGradeGPA(int grade) {
        return (getSemesterGPA(grade,1)+getSemesterGPA(grade,2))/2.0;
    }
    public double getTotalGPA() {
        return getGradeGPA(10)*0.4+getGradeGPA(11)*0.6;
    }
    /*每日状态栏显示的GPA：最近一个已结束学期的GPA；没有则最近一次期中/期末，再没有则0 */
    private double lastsemestergpa;
    private double lastexamgpa;
    public double getLastsemestergpa() {
        if(lastsemestergpa!=0.0){
            return lastsemestergpa;
        }
        if(lastexamgpa!=0.0){
            return lastexamgpa;
        }
        return GPA;
    }
    public void setLastsemestergpa(double lastsemestergpa) {
        this.lastsemestergpa = lastsemestergpa;
    }
    public double getLastexamgpa() {
        return lastexamgpa;
    }
    public void setLastexamgpa(double lastexamgpa) {
        this.lastexamgpa = lastexamgpa;
    }
    /* 当前年级课程在subjectlist中的起始下标，用于课堂/考试只取本学年课程 */
    private int gradecoursestart;
    public int getGradecoursestart() {
        return gradecoursestart;
    }
    public void setGradecoursestart(int gradecoursestart) {
        this.gradecoursestart = gradecoursestart;
    }
    /* AP考试：本学年报名的AP科目、AP成绩、5月考试是否已跳过 */
    private ArrayList<String> apregistered;
    public ArrayList<String> getApregistered() {
        if(apregistered == null){
            apregistered = new ArrayList<String>();
        }
        return apregistered;
    }
    private ArrayList<String> apscores;
    public ArrayList<String> getApscores() {
        if(apscores == null){
            apscores = new ArrayList<String>();
        }
        return apscores;
    }
    private boolean apdone;
    public boolean isapdone() {
        return apdone;
    }
    public void setapdone(boolean apdone) {
        this.apdone = apdone;
    }
    /* 认真上课周：周一确认后，本周上课自动选择认真上课 */
    private boolean seriousweek;
    public boolean isSeriousweek() {
        return seriousweek;
    }
    public void setSeriousweek(boolean seriousweek) {
        this.seriousweek = seriousweek;
    }
    private int seriousweekend;
    public int getSeriousweekend() {
        return seriousweekend;
    }
    public void setSeriousweekend(int seriousweekend) {
        this.seriousweekend = seriousweekend;
    }
    /*活动列表 */
    private ArrayList<String> contestlist=new ArrayList<String>();
    private ArrayList<String> researchlist=new ArrayList<String>();
    private ArrayList<String> clublist=new ArrayList<String>();
    private ArrayList<String> otherlist=new ArrayList<String>();
    public ArrayList<String> getContestlist() {
        return contestlist;
    }
    public void addContest(String s) {
        contestlist.add(s);
    }
    private ArrayList<contest> contests;
    public ArrayList<contest> getContests() {
        if(contests == null){
            contests = mainline.makeContestSchedule();
        }
        return contests;
    }
    private ArrayList<classmate> classmates;
    public ArrayList<classmate> getClassmates() {
        if(classmates == null){
            classmates = classmate.makeClassmates();
        }
        return classmates;
    }
    private ArrayList<specialevent.schoolactivitystate> activitystates;
    public ArrayList<specialevent.schoolactivitystate> getActivitystates() {
        if(activitystates == null){
            activitystates = new ArrayList<specialevent.schoolactivitystate>();
        }
        return activitystates;
    }
    private ArrayList<researchproject> researchprojects;
    public ArrayList<researchproject> getResearchprojects() {
        if(researchprojects == null){
            researchprojects = new ArrayList<researchproject>();
        }
        return researchprojects;
    }
    private ArrayList<researchsubmission> researchsubmissions;
    public ArrayList<researchsubmission> getResearchsubmissions() {
        if(researchsubmissions == null){
            researchsubmissions = new ArrayList<researchsubmission>();
        }
        return researchsubmissions;
    }
    private ArrayList<String> pendingresearch;
    public ArrayList<String> getPendingresearch() {
        if(pendingresearch == null){
            pendingresearch = new ArrayList<String>();
        }
        return pendingresearch;
    }
    private ArrayList<String> researchexcluded;
    public ArrayList<String> getResearchexcluded() {
        if(researchexcluded == null){
            researchexcluded = new ArrayList<String>();
        }
        return researchexcluded;
    }
    private ArrayList<String> researchstarted;
    public ArrayList<String> getResearchstarted() {
        if(researchstarted == null){
            researchstarted = new ArrayList<String>();
        }
        return researchstarted;
    }
    private ArrayList<researchcooldown> researchcooldowns;
    public ArrayList<researchcooldown> getResearchcooldowns() {
        if(researchcooldowns == null){
            researchcooldowns = new ArrayList<researchcooldown>();
        }
        return researchcooldowns;
    }
    /* 把subjectexp下标映射回学科名；0~11固定，12以后是额外课程 */
    public String getSubjectname(int idx) {
        String[] fixed={"英语", "数学", "物理", "化学", "生物", "历史", "地理", "政治", "体育", "语文", "计算机", "经济"};
        if(idx>=0 && idx<12){
            return fixed[idx];
        }
        int e=idx-12;
        if(e>=0 && e<subjectexpname.size()){
            return subjectexpname.get(e);
        }
        return "其他";
    }

    /* 旧存档兼容：把原来的10门基础+额外课程迁移成12门基础+额外课程 */
    public void normalizeSubjects(){
        if(subjectexp == null){
            subjectexp = new ArrayList<Double>();
        }
        if(dailygain == null){
            dailygain = new ArrayList<Double>();
        }
        if(subjectexpname == null){
            subjectexpname = new ArrayList<String>();
        }
        while(subjectexp.size()<10){
            subjectexp.add(25.0);
        }
        while(dailygain.size()<subjectexp.size()){
            dailygain.add(0.0);
        }
        if(subjectexp.size()==12+subjectexpname.size()){
            return;
        }

        ArrayList<Double> oldexp=new ArrayList<Double>(subjectexp);
        ArrayList<Double> olddaily=new ArrayList<Double>(dailygain);
        ArrayList<String> oldnames=new ArrayList<String>(subjectexpname);

        ArrayList<Double> newexp=new ArrayList<Double>();
        ArrayList<Double> newdaily=new ArrayList<Double>();
        for(int i=0; i<10; i++){
            newexp.add(oldexp.get(i));
            newdaily.add(i<olddaily.size()?olddaily.get(i):0.0);
        }

        double computer=25.0;
        double economy=25.0;
        boolean computerset=false;
        boolean economyset=false;
        ArrayList<String> extranames=new ArrayList<String>();
        ArrayList<Double> extravals=new ArrayList<Double>();
        ArrayList<Double> extradays=new ArrayList<Double>();

        for(int i=10; i<oldexp.size(); i++){
            String name=(i-10<oldnames.size())?oldnames.get(i-10):"";
            double val=oldexp.get(i);
            double day=(i<olddaily.size())?olddaily.get(i):0.0;
            if(name.equals("AP CSA")){
                computer=val;
                computerset=true;
            }
            else if(name.equals("计算机")){
                if(!computerset){
                    computer=val;
                    computerset=true;
                }
            }
            else if(name.equals("AP Microeconomics") || name.equals("AP Macroeconomics")){
                if(!economyset || val>economy){
                    economy=val;
                }
                economyset=true;
            }
            else if(name.equals("经济")){
                if(!economyset){
                    economy=val;
                    economyset=true;
                }
            }
            else{
                extranames.add(name);
                extravals.add(val);
                extradays.add(day);
            }
        }

        newexp.add(computer);
        newdaily.add(0.0);
        newexp.add(economy);
        newdaily.add(0.0);
        for(int i=0; i<extranames.size(); i++){
            newexp.add(extravals.get(i));
            newdaily.add(extradays.get(i));
        }

        subjectexp=newexp;
        dailygain=newdaily;
        subjectexpname=extranames;
    }
    public ArrayList<String> getResearchlist() {
        return researchlist;
    }
    public void addResearch(String s) {
        researchlist.add(s);
    }
    public ArrayList<String> getClublist() {
        return clublist;
    }
    public void addClub(String s) {
        clublist.add(s);
    }
    public ArrayList<String> getOtherlist() {
        return otherlist;
    }
    public void addOther(String s) {
        otherlist.add(s);
    }
    /*申请季状态 */
    private boolean applied;
    public boolean isapplied() {
        return applied;
    }
    public void setapplied(boolean applied) {
        this.applied = applied;
    }
    private String major;
    public String getMajor() {
        return major;
    }
    public void setMajor(String major) {
        this.major = major;
    }
    private int majordifficulty;
    public int getMajordifficulty() {
        return majordifficulty;
    }
    public void setMajordifficulty(int majordifficulty) {
        this.majordifficulty = majordifficulty;
    }
    private ArrayList<College> colleges=new ArrayList<College>();
    public ArrayList<College> getColleges() {
        return colleges;
    }
    public void addCollege(College c) {
        colleges.add(c);
    }
    private int edresultday;
    public int getEdresultday() {
        return edresultday;
    }
    public void setEdresultday(int edresultday) {
        this.edresultday = edresultday;
    }
    private boolean rdphase;
    public boolean isrdphase() {
        return rdphase;
    }
    public void setrdphase(boolean rdphase) {
        this.rdphase = rdphase;
    }
    private boolean applydone;
    public boolean isapplydone() {
        return applydone;
    }
    public void setapplydone(boolean applydone) {
        this.applydone = applydone;
    }
    private boolean suddendeath;
    public boolean issuddendeath() {
        return suddendeath;
    }
    public void setsuddendeath(boolean suddendeath) {
        this.suddendeath = suddendeath;
    }
    public player(){
        this("");
    }
    public player(String name){
        this.name=name;
        int ran= (int)(Math.random()*3);
        if(ran==0){
            mood=110;
            mood_max=110;
        }
        else if(ran==1){
            mood=100;
            mood_max=100;
        }
        else{
            mood=130;
            mood_max=130;
        }
        ran= (int)(Math.random()*3);
        if(ran==0){
            live=110;
            live_max=110;
        }
        else if(ran==1){
            live=100;
            live_max=100;
        }
        else{
            live=130;
            live_max=130;
        }
        ran= (int)(Math.random()*3);
        if(ran==0){
            nationality="Green Card";
            money=220;
        }
        else if(ran==1){
            nationality="Chinese";
            money=200;;
        }
        else{
            nationality="American";
            money=250;
        }
        luckiness=(int)(Math.random()*101);
        GPA=0.0;
        student_status=100;
        
        for(int i=0; i<12; i++){
            subjectexp.add(25.0);
            dailygain.add(0.0);
        }
        researchexp=25;
        socialexp=25;
        teachercred=25;
        integrity=100;
        cheatcount=0;
        cheatbanned=false;
        cheatcaught=false;
        satcheatpurchased=false;
        satcheatday=0;
        toeflcheatpurchased=false;
        toeflcheatday=0;
        lotterywon=false;
        liveisdebuff=false;
        livedebuff_time=0;
        moodisdebuff=false;
        mooddebuff_time=0; 
        suddendeath=false;
        energy=10;
        pecount=0;
        toeflbanned=false;
        toeflexam=0;
        toeflscoreday=0;
        satbanned=false;
        satexam=0;
        satscoreday=0;
        toeflscorevalue=0.0;
        satscorevalue=0;
        applied=false;
        major="";
        majordifficulty=0;
        edresultday=0;
        rdphase=false;
        applydone=false;
        lastsemestergpa=0.0;
        lastexamgpa=0.0;
        gradecoursestart=0;
        apdone=false;
        
    }
    
    







    /* 子域视图：transient，savejson 不会写入，v3 平铺字段保持不变。 */
    private transient VitalState vitalState;
    private transient AcademicsState academicsState;
    private transient AdmissionsState admissionsState;
    private transient ResearchState researchView;
    private transient IntegrityState integrityState;

    public VitalState vitals() {
        if (vitalState == null) {
            vitalState = new VitalState(this);
        }
        return vitalState;
    }

    public AcademicsState academics() {
        if (academicsState == null) {
            academicsState = new AcademicsState(this);
        }
        return academicsState;
    }

    public AdmissionsState admissions() {
        if (admissionsState == null) {
            admissionsState = new AdmissionsState(this);
        }
        return admissionsState;
    }

    public ResearchState researchState() {
        if (researchView == null) {
            researchView = new ResearchState(this);
        }
        return researchView;
    }

    public IntegrityState integrity() {
        if (integrityState == null) {
            integrityState = new IntegrityState(this);
        }
        return integrityState;
    }
}
