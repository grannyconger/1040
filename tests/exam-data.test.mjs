// Checks the exam profiles and roster against the exam day design.
// Run: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

function load(file) {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL("../" + file, import.meta.url), "utf8") +
    ";this.EXAM_CLIENTS=typeof EXAM_CLIENTS!=='undefined'?EXAM_CLIENTS:undefined;" +
    "this.RETEST_CLIENTS=typeof RETEST_CLIENTS!=='undefined'?RETEST_CLIENTS:undefined;" +
    "this.ROSTER=typeof ROSTER!=='undefined'?ROSTER:undefined;" +
    "this.CLIENTS=typeof CLIENTS!=='undefined'?CLIENTS:undefined;", ctx);
  return ctx;
}

const { EXAM_CLIENTS, RETEST_CLIENTS } = load("exam-clients.js");
const ROSTER = JSON.parse(JSON.stringify(load("roster.js").ROSTER));
const { CLIENTS } = load("clients.js");
const PAIRS = EXAM_CLIENTS.concat([RETEST_CLIENTS]);
const ALL = PAIRS.flat();

const round2 = (n) => Math.round(n * 100) / 100;
function taxFor(t) {
  if (t <= 0) return 0;
  const mid = Math.floor(t / 50) * 50 + 25;
  const tax = mid <= 12400 ? mid * 0.10 : 1240 + (mid - 12400) * 0.12;
  return Math.round(tax);
}

test("24 exam pairs and one retest pair", () => {
  assert.equal(EXAM_CLIENTS.length, 24);
  EXAM_CLIENTS.forEach((p) => assert.equal(p.length, 2));
  assert.equal(RETEST_CLIENTS.length, 2);
});

test("return 1 has no apartment, return 2 has one", () => {
  PAIRS.forEach(([a, b]) => {
    assert.equal(a.apt, "");
    assert.ok(b.apt && b.apt.trim().length > 0);
  });
});

test("every return: no 401(k), W-2 math right, Box 4 > Box 2, wages in band", () => {
  ALL.forEach((c) => {
    const who = c.first + " " + c.last;
    assert.equal(c.box12, null, who);
    assert.equal(c.box1, c.box3, who);
    assert.equal(c.box5, c.box3, who);
    assert.equal(c.box4, round2(c.box3 * 0.062), who);
    assert.equal(c.box6, round2(c.box5 * 0.0145), who);
    assert.equal(c.line24, taxFor(c.box1 - 16100), who);
    assert.ok(c.box4 > c.box2, who + " box4 > box2");
    assert.ok(c.box1 >= 26000 && c.box1 <= 42000, who + " wages in band");
    assert.notEqual(c.box2, c.line24, who + " no zero refund");
    assert.equal(c.state, "SC");
    assert.match(c.zip, /^\d{5}$/);
    assert.match(c.ssn, /^\d{3}-XX-XXXX$/);
    assert.match(c.first, /^[A-Z][a-z]+ [A-Z]$/, who + " first name + middle initial");
  });
});

test("every pair: one dependent, one refund and one owe", () => {
  PAIRS.forEach(([a, b]) => {
    assert.equal([a, b].filter((c) => c.dependent).length, 1, a.last + "/" + b.last);
    assert.equal([a, b].filter((c) => c.box2 > c.line24).length, 1, a.last + "/" + b.last);
  });
});

test("dependents are believable: under 19 or a full-time student under 24", () => {
  ALL.filter((c) => c.dependent).forEach((c) => {
    assert.ok(c.age < 19 || (c.age < 24 && /student/i.test(c.story)), c.first + " " + c.last);
  });
});

test("dependent comes first in some pairs and second in others", () => {
  const firsts = EXAM_CLIENTS.filter(([a]) => a.dependent).length;
  assert.ok(firsts > 4 && firsts < 20, "dependent first in " + firsts + " of 24");
});

test("names and SSNs are unique across all exam returns and practice", () => {
  const names = ALL.concat(CLIENTS).map((c) => c.first.split(" ")[0] + " " + c.last);
  assert.equal(new Set(names).size, names.length);
  const lasts = ALL.concat(CLIENTS).map((c) => c.last);
  assert.equal(new Set(lasts).size, lasts.length);
  const ssns = ALL.concat(CLIENTS).map((c) => c.ssn);
  assert.equal(new Set(ssns).size, ssns.length);
});

test("roster: 48 students plus pitcrew, versions 1 to 24 in each class", () => {
  assert.equal(Object.keys(ROSTER).length, 49);
  assert.deepEqual(ROSTER["pitcrew@greermiddlecollege.org"], { period: "Test", version: 1 });
  for (const period of ["2B", "4B"]) {
    const v = Object.values(ROSTER).filter((r) => r.period === period).map((r) => r.version).sort((a, b) => a - b);
    assert.deepEqual(v, Array.from({ length: 24 }, (_, i) => i + 1));
  }
  Object.keys(ROSTER).forEach((e) => assert.equal(e, e.toLowerCase()));
  assert.deepEqual(ROSTER["connor.aldridge@greermiddlecollege.org"], { period: "2B", version: 1 });
  assert.deepEqual(ROSTER["hazel.weatherford@greermiddlecollege.org"], { period: "4B", version: 24 });
});
