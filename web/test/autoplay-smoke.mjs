/* Engine autoplay smoke test: play with a rule-based player for a while. */
import { runGame } from './harness.mjs';

const result = await runGame({
  mode: 'auto',
  maxAnswers: 120,
  seeds: { main: 987654321n, shuffle: 777777n, schedule: 424242n },
});

console.log('=== AUTO SMOKE RESULT ===');
console.log('answered:', result.answered);
console.log('error:', result.error ? result.error.message : '(none)');
if (result.error && result.error.lastLines) {
  console.log('--- last lines ---');
  for (const l of result.error.lastLines) console.log(l);
}
console.log('--- first 25 lines ---');
for (const l of result.lines.slice(0, 25)) console.log(l);
console.log('--- last 25 lines ---');
for (const l of result.lines.slice(-25)) console.log(l);
