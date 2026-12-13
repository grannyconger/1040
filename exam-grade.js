// exam-grade.js
// The exam's grade math, in one place (used by exam.js and the teacher's exam dashboard).
//   Each return: rubric points (out of 20) x 5 = a score out of 100.
//   Exam grade: the average of the two returns (each is 50%).
//   Retest grade: 70% of the retest's grade + 30% of the original grade, never above 80,
//   and never lower than the original grade.

const tidy = (n) => Math.round(n * 1000) / 1000;   // drop floating-point dust

export function scoreOf(points) { return points * 5; }

export function finalOf(a, b) { return tidy((a + b) / 2); }

export const RETEST_CAP = 80;

export function retestGrade(original, retestFinal) {
  const blended = Math.min(RETEST_CAP, tidy(0.7 * retestFinal + 0.3 * original));
  return Math.max(original, blended);
}

// One decimal, .5 rounds up, and "80" instead of "80.0"
export function fmt(n) {
  return String(Math.round(tidy(n) * 10 + 1e-9) / 10);
}
