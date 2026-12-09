package mysteriousgame;

/* 同学会问的问题：带学科属性、题目和答案 */
public class question {
    public String subject;
    public String question;
    public String answer;

    public question(String subject, String question, String answer){
        this.subject = subject;
        this.question = question;
        this.answer = answer;
    }
}
