package mysteriousgame;

public class utils {
    public static double normal_clt(double mu, double var, int precision) {
        double acc = 0.0;
        for (int i = 0; i < precision; i++) {
            acc += Math.random();
        }
        // var(X) = E[(x - mu)^2] = E[(x - .5)^2] = 1 / |[0, 1)| * \int^1_0 (x - .5)^2 dx = 
        // X ~ U(0, 1)
        double sampleMean = 0.5;
        double sampleVar = 1.0 / 12.0;

        double z = (acc - precision * sampleMean)
                 / Math.sqrt(precision * sampleVar);

        return mu + Math.sqrt(var) * z;
    }
}