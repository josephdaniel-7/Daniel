import test from 'node:test';
import assert from 'node:assert/strict';
import { assessReadiness } from '../assessment.js';

const plan = [{ id: 'a', critical: true }, { id: 'b', critical: false }];
const result = (testId, status, date = '2026-01-01') => ({ testId, status, date });
test('empty and incomplete plans never claim readiness', () => {
  assert.equal(assessReadiness().readiness, 'Insufficient evidence');
  const a = assessReadiness(plan, [result('a', 'Passed'), result('b', 'Skipped')]);
  assert.equal(a.readiness, 'Insufficient evidence');
  assert.equal(a.coverage.unassessed, 1);
});
test('critical failures and open high findings prevent readiness', () => {
  assert.equal(assessReadiness(plan, [result('a', 'Failed')]).readiness, 'Not ready');
  assert.equal(assessReadiness(plan, [], [{ severity: 'Critical', status: 'New' }]).readiness, 'Not ready');
  assert.equal(assessReadiness(plan, [], [{ severity: 'High', status: 'Confirmed' }]).readiness, 'Needs improvement');
});
test('latest linked outcomes and resolved findings determine scoped readiness', () => {
  const results = [result('a', 'Failed'), result('a', 'Passed', '2026-01-02'), result('b', 'Passed')];
  assert.equal(assessReadiness(plan, results, [{ severity: 'High', status: 'Resolved on retest' }]).readiness, 'User-ready within assessed scope');
  assert.equal(assessReadiness(plan, results, [{ severity: 'Low', status: 'New' }]).readiness, 'Conditionally ready');
  assert.equal(assessReadiness([{ id: 'b' }], results).readiness, 'Insufficient evidence');
});
