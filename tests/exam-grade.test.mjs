import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreOf, finalOf, retestGrade, fmt } from "../exam-grade.js";

test("score out of 100 is rubric points times 5", () => {
  assert.equal(scoreOf(17), 85);
  assert.equal(scoreOf(20), 100);
  assert.equal(scoreOf(0), 0);
});
test("final is the average of the two returns, always rounded up to a whole number", () => {
  assert.equal(finalOf(85, 70), 78);
  assert.equal(finalOf(80, 70), 75);
  assert.equal(finalOf(100, 55), 78);
});
test("retest: 70% retest + 30% original, capped at 80, never lowers", () => {
  assert.equal(retestGrade(70, 90), 80);
  assert.equal(retestGrade(70, 80), 77);
  assert.equal(retestGrade(75, 60), 75);
  assert.equal(retestGrade(50, 100), 80);
  assert.equal(retestGrade(70, 78), 76);   // 75.6 rounds up
});
test("fmt: one decimal, .5 rounds up, no trailing .0", () => {
  assert.equal(fmt(77.5), "77.5");
  assert.equal(fmt(80), "80");
  assert.equal(fmt(76.65), "76.7");
  assert.equal(fmt(76.25), "76.3");
});
