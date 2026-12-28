export function assessReadiness(plan = [], results = [], findings = []) {
  const open = findings.filter(f => f.status !== 'Resolved on retest');
  const latest = new Map();
  for (const r of results) {
    if (r.testId && (!latest.has(r.testId) || String(r.date) >= String(latest.get(r.testId).date))) latest.set(r.testId, r);
  }
  const checks = plan.map(p => ({ ...p, status: latest.get(p.id)?.status || 'Not assessed' }));
  const assessed = checks.filter(c => ['Passed','Failed'].includes(c.status)).length;
  const coverage = { planned: checks.length, assessed, passed: checks.filter(c => c.status === 'Passed').length, failed: checks.filter(c => c.status === 'Failed').length, unassessed: checks.length - assessed };
  let readiness = 'Insufficient evidence', reason = 'Select a test plan and record outcomes for every planned check.';
  if (open.some(f => f.severity === 'Critical') || checks.some(c => c.critical && c.status === 'Failed')) {
    readiness = 'Not ready'; reason = 'A critical finding or critical test failure remains open.';
  } else if (open.some(f => f.severity === 'High') || coverage.failed) {
    readiness = 'Needs improvement'; reason = 'High-impact findings or failed checks remain.';
  } else if (checks.length && !coverage.unassessed && checks.some(c => c.critical)) {
    readiness = open.length ? 'Conditionally ready' : 'User-ready within assessed scope';
    reason = open.length ? 'Planned checks passed, with lower-impact findings still open.' : 'All planned checks passed and no open findings are recorded.';
  }
  return { readiness, reason, coverage, checks };
}
