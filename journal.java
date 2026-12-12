package mysteriousgame;

/* 期刊选项：名称、JCR分区（1=Q1，4=Q4）、Impact Factor */
public class journal implements java.io.Serializable {
    private static final long serialVersionUID = 1L;

    public String name;
    public int jcr;
    public double impactfactor;

    public journal(String name, int jcr, double impactfactor){
        this.name=name;
        this.jcr=jcr;
        this.impactfactor=impactfactor;
    }
}
