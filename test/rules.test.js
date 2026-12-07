'use strict';

// Rule tests. All objectives below are invented for these tests (fictional
// "Testing Fundamentals" workshop); none are taken from a real course.

const { test } = require('node:test');
const assert = require('node:assert/strict');

const compound = require('../src/rules/compound');
const vagueVerb = require('../src/rules/vagueVerb');
const verbLevelMismatch = require('../src/rules/verbLevelMismatch');
const trainerCentred = require('../src/rules/trainerCentred');
const contentCentred = require('../src/rules/contentCentred');
const granularity = require('../src/rules/granularity');
const aspirational = require('../src/rules/aspirational');
const activity = require('../src/rules/activityAsOutcome');
const { lintObjective, RULES } = require('../src/lint');

function expectStatus(rule, lo, expected) {
  const out = rule.check({ id: 'X', ...lo });
  assert.equal(out.status, expected, `${rule.id}: expected "${expected}" but got "${out.status}" (${out.message || '-'})`);
  return out;
}

// ---------- compound ----------
test('compound: "Understand and apply ..." → fail', () => {
  expectStatus(compound, { level: 'Understand', text: 'Understand and apply test doubles in general.' }, 'fail');
});

test('compound: "Identify and analyse ..." → fail', () => {
  expectStatus(compound, { level: 'Analyse', text: 'Identify and analyse flaky tests in a build pipeline.' }, 'fail');
});

test('compound: second verb far from the start → pass', () => {
  expectStatus(compound, {
    level: 'Analyse',
    text: 'Recognise common unit-testing anti-patterns (e.g., testing private methods, shared mutable fixtures, assertion-free tests) and propose corrective measures'
  }, 'pass');
});

test('compound: single-verb objective → pass', () => {
  expectStatus(compound, { level: 'Apply', text: 'Implement a parameterised unit test that covers the boundary values of a date-parsing function.' }, 'pass');
});

test('compound: "<verb> <word> and <verb>" at different levels → warn', () => {
  expectStatus(compound, { level: 'Evaluate', text: 'Name causes and evaluate fixes for flaky tests.' }, 'warn');
});

// ---------- vague-verb ----------
test('vague-verb: "Know ..." → fail', () => {
  expectStatus(vagueVerb, { level: 'Remember', text: 'Know the red-green-refactor cycle.' }, 'fail');
});

test('vague-verb: "Understand ..." → fail', () => {
  expectStatus(vagueVerb, { level: 'Understand', text: 'Understand the purpose of test doubles.' }, 'fail');
});

test('vague-verb: multi-word "Be familiar with ..." → fail', () => {
  expectStatus(vagueVerb, { level: 'Remember', text: "Be familiar with the test runner's command-line options." }, 'fail');
});

test('vague-verb: "Explain ..." → pass', () => {
  expectStatus(vagueVerb, { level: 'Understand', text: 'Explain the three steps of the red-green-refactor cycle.' }, 'pass');
});

// ---------- verb-level-mismatch ----------
test('mismatch: claims Analyse, verb is "List" → fail', () => {
  expectStatus(verbLevelMismatch, { level: 'Analyse', text: 'List the properties of a good unit test.' }, 'fail');
});

test('mismatch: claims Apply, verb "Implement" → pass', () => {
  expectStatus(verbLevelMismatch, { level: 'Apply', text: 'Implement a parameterised unit test for a date parser.' }, 'pass');
});

test('mismatch: claims Create, "Recognise ... and propose" → pass (highest verb matches; propose is Create)', () => {
  expectStatus(verbLevelMismatch, { level: 'Create', text: 'Recognise common unit-testing anti-patterns and propose corrective measures.' }, 'pass');
});

test('mismatch: unknown verb → pass (left to other rules)', () => {
  expectStatus(verbLevelMismatch, { level: 'Apply', text: 'Wrangle the legacy suite.' }, 'pass');
});

test('mismatch: one level apart → warn', () => {
  expectStatus(verbLevelMismatch, { level: 'Understand', text: 'Apply the arrange-act-assert pattern to an existing test.' }, 'warn');
});

test('mismatch: no level given → pass', () => {
  expectStatus(verbLevelMismatch, { text: 'List the properties of a good unit test.' }, 'pass');
});

test('mismatch: American spelling "Analyze" is accepted', () => {
  expectStatus(verbLevelMismatch, { level: 'Analyze', text: 'Differentiate relevant from irrelevant lines in the log of a failing test run.' }, 'pass');
});

// Anderson & Krathwohl: comparing (2.6) and classifying (2.3) are Understand.
test('mismatch: "Compare ..." claimed as Analyse → fail (comparing is Understand)', () => {
  expectStatus(verbLevelMismatch, { level: 'Analyse', text: 'Compare two strategies for isolating a test from the database.' }, 'fail');
});

test('mismatch: "Compare ..." claimed as Understand → pass', () => {
  expectStatus(verbLevelMismatch, { level: 'Understand', text: 'Compare two strategies for isolating a test from the database.' }, 'pass');
});

test('mismatch: dual-level verb "Distinguish" at Analyse without "given" → warn', () => {
  expectStatus(verbLevelMismatch, { level: 'Analyse', text: 'Distinguish unit tests, integration tests and end-to-end tests in a test suite.' }, 'warn');
});

test('mismatch: dual-level verb "Distinguish" at Analyse with "given" → pass', () => {
  expectStatus(verbLevelMismatch, {
    level: 'Analyse',
    text: 'Distinguish the failures caused by test order from real defects in a flaky build.',
    given: 'Logs of twenty failed CI runs, unsorted'
  }, 'pass');
});

test('mismatch: dual-level verb "Distinguish" at Understand → pass', () => {
  expectStatus(verbLevelMismatch, { level: 'Understand', text: 'Distinguish unit tests, integration tests and end-to-end tests.' }, 'pass');
});

// ---------- trainer-centred ----------
test('trainer-centred: "The trainer will ..." → fail', () => {
  expectStatus(trainerCentred, { level: 'Apply', text: 'The trainer will demonstrate test-driven development on a kata.' }, 'fail');
});

test('trainer-centred: "We will ..." → fail', () => {
  expectStatus(trainerCentred, { level: 'Understand', text: 'We will discuss when to use mocks.' }, 'fail');
});

test('trainer-centred: "This module covers ..." → fail', () => {
  expectStatus(trainerCentred, { level: 'Understand', text: 'This module covers test doubles.' }, 'fail');
});

test('trainer-centred: learner-centred objective → pass', () => {
  expectStatus(trainerCentred, { level: 'Apply', text: 'Demonstrate how to isolate a test from the system clock.' }, 'pass');
});

// ---------- content-centred ----------
test('content-centred: bare topic heading → warn', () => {
  expectStatus(contentCentred, { level: 'Understand', text: 'Test doubles and their purpose.' }, 'warn');
});

test('content-centred: objective with an action verb → pass', () => {
  expectStatus(contentCentred, { level: 'Apply', text: 'Demonstrate how to isolate a test from the system clock.' }, 'pass');
});

test('content-centred: empty text → fail', () => {
  expectStatus(contentCentred, { level: 'Apply', text: '' }, 'fail');
});

// ---------- granularity ----------
test('granularity: two words → warn', () => {
  expectStatus(granularity, { level: 'Apply', text: 'Master testing.' }, 'warn');
});

test('granularity: more than 35 words → warn', () => {
  const longText = 'Apply ' + 'testing practices in a large legacy codebase '.repeat(8) + 'effectively.';
  expectStatus(granularity, { level: 'Apply', text: longText }, 'warn');
});

test('granularity: about 15 words → pass', () => {
  expectStatus(granularity, { level: 'Apply', text: 'Implement a parameterised unit test that covers the boundary values of a date-parsing function.' }, 'pass');
});

// ---------- aspirational ----------
test('aspirational: "Inspire ..." → fail', () => {
  expectStatus(aspirational, { level: 'Apply', text: 'Inspire teammates to embrace test-first development.' }, 'fail');
});

test('aspirational: "Embody ..." → fail', () => {
  expectStatus(aspirational, { level: 'Apply', text: 'Embody a quality-first mindset in daily work.' }, 'fail');
});

test('aspirational: "Demonstrate ..." → pass', () => {
  expectStatus(aspirational, { level: 'Apply', text: 'Demonstrate test-first development on a small coding kata.' }, 'pass');
});

// ---------- activity-as-outcome ----------
test('activity: "Participate in ..." → fail', () => {
  expectStatus(activity, { level: 'Apply', text: 'Participate in a mob-testing session.' }, 'fail');
});

test('activity: "Attend ..." → fail', () => {
  expectStatus(activity, { level: 'Apply', text: 'Attend a code review of a test suite.' }, 'fail');
});

test('activity: multi-word "Take part in ..." → fail', () => {
  expectStatus(activity, { level: 'Apply', text: 'Take part in a bug bash.' }, 'fail');
});

test('activity: "Facilitate ..." → pass', () => {
  expectStatus(activity, { level: 'Apply', text: 'Facilitate a test-review session that yields concrete improvements.' }, 'pass');
});

// ---------- aggregate ----------
test('lintObjective: runs all ten rules and reports the worst status', () => {
  const clean = lintObjective({ id: 'X', level: 'Apply', text: 'Implement a unit test for a date-parsing function using arrange-act-assert.' });
  assert.equal(RULES.length, 10);
  assert.equal(clean.results.length, 10);
  assert.equal(clean.worstStatus, 'pass');

  const warnOnly = lintObjective({ id: 'X', level: 'Understand', text: 'Test doubles and their purpose.' });
  assert.equal(warnOnly.worstStatus, 'warn');

  const failing = lintObjective({ id: 'X', level: 'Apply', text: 'Embrace test-first development.' });
  assert.equal(failing.worstStatus, 'fail');
  assert.deepEqual(failing.results.filter(r => r.status !== 'pass').map(r => r.ruleId).sort(), ['aspirational', 'granularity']);
});

// ---------- knowledge-claim ----------
const knowledgeClaim = require('../src/rules/knowledgeClaim');
const levelWithoutTask = require('../src/rules/levelWithoutTask');

test('knowledge-claim: "Explain why ..." with a full claim → warn', () => {
  expectStatus(knowledgeClaim, { level: 'Understand', text: 'Explain why slow test suites make teams skip running them before a commit.' }, 'warn');
});

test('knowledge-claim: "Explain the arrange-act-assert pattern" → pass', () => {
  expectStatus(knowledgeClaim, { level: 'Understand', text: 'Explain the arrange-act-assert pattern with an example of their own.' }, 'pass');
});

// ---------- level-without-task ----------
test('level-without-task: no task field → pass (older catalogs are not penalised)', () => {
  expectStatus(levelWithoutTask, { level: 'Evaluate', text: 'Judge a test suite.' }, 'pass');
});

test('level-without-task: Evaluate with task but no criteria → warn', () => {
  expectStatus(levelWithoutTask, { level: 'Evaluate', text: 'Judge the trustworthiness of a test suite.', task: 'Rate a suite', given: 'A test suite of 40 tests' }, 'warn');
});

test('level-without-task: Analyse with task and given → pass', () => {
  expectStatus(levelWithoutTask, { level: 'Analyse', text: 'Analyse why a test is flaky.', task: 'Find the cause', given: 'Logs of twenty runs' }, 'pass');
});

test('level-without-task: Create with task, given and criteria → pass', () => {
  expectStatus(levelWithoutTask, { level: 'Create', text: 'Design a test strategy.', task: 'Draft it', given: 'A service', criteria: ['fast feedback'] }, 'pass');
});

// ---------- waivers ----------
test('lintObjective: a waived finding is shown as waived and not counted', () => {
  const lo = {
    id: 'X', level: 'Apply',
    text: 'Implement a unit test for a date-parsing function that covers leap years, time zones, invalid input, empty strings and the boundaries of every month in the calendar year, including daylight saving changes, two-digit years, locale-specific formats and dates far in the past or the future',
    lintIgnore: [{ rule: 'granularity', reason: 'The list of cases is the point of this objective' }]
  };
  const out = lintObjective(lo);
  const g = out.results.find(r => r.ruleId === 'granularity');
  assert.equal(g.status, 'waived');
  assert.equal(g.originalStatus, 'warn');
  assert.equal(out.worstStatus, 'pass');
});
