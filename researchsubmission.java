package mysteriousgame;

/* 科研投稿：丘成桐、ISEF 或期刊的独立时间线 */
public class researchsubmission implements java.io.Serializable {
    private static final long serialVersionUID = 1L;

    public String projectname="";
    public String subject="";
    public String type="";
    public String phase="";
    public int nextdate;
    public int finaldate;
    public boolean bribe_prelim;
    public boolean bribe_semi;
    public boolean bribe_final;
    public String journal="";
    public int jcr;
    public double impactfactor;
    public String award="";
    public int quality;
    public boolean done;

    public researchsubmission(){
    }

    public researchsubmission(String projectname, String subject, String type){
        this.projectname=projectname;
        this.subject=subject;
        this.type=type;
    }
}
