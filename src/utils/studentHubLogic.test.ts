import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveInitialRoute,
  calculateAttendanceMetrics,
  calculateCGPA,
  calculateMarksNeeded,
} from './studentHubLogic';

test('resolveInitialRoute defaults to landing page on empty hash', () => {
  assert.deepEqual(resolveInitialRoute('', ''), { view: 'landing', pageId: 'home' });
  assert.deepEqual(resolveInitialRoute('#landing', ''), { view: 'landing', pageId: 'home' });
});

test('resolveInitialRoute preserves app dashboard and tool pages across refresh', () => {
  assert.deepEqual(resolveInitialRoute('#home', ''), { view: 'app', pageId: 'home' });
  assert.deepEqual(resolveInitialRoute('#attendance', ''), { view: 'app', pageId: 'attendance' });
  assert.deepEqual(resolveInitialRoute('#cgpa', ''), { view: 'app', pageId: 'cgpa' });
});

test('resolveInitialRoute resolves valid blog post slugs and falls back for unknown slugs', () => {
  assert.deepEqual(resolveInitialRoute('#blog/how-to-improve-study-productivity', ''), {
    view: 'app',
    pageId: 'blog',
    blogSlug: 'how-to-improve-study-productivity',
  });
  assert.deepEqual(resolveInitialRoute('#blog/how-to-calculate-cgpa', ''), {
    view: 'app',
    pageId: 'blog',
    blogSlug: 'how-to-calculate-cgpa',
  });
  assert.deepEqual(resolveInitialRoute('#blog/non-existent-post', ''), {
    view: 'app',
    pageId: 'blog',
  });
});

test('resolveInitialRoute honors autostart=1 query param', () => {
  assert.deepEqual(resolveInitialRoute('', '?autostart=1'), {
    view: 'app',
    pageId: 'home',
    shouldReplaceHash: '#home',
  });
  assert.deepEqual(resolveInitialRoute('#percentage', '?autostart=1'), {
    view: 'app',
    pageId: 'percentage',
    shouldReplaceHash: '#percentage',
  });
});

test('calculateAttendanceMetrics computes skip and attend counts accurately including 100% edge case', () => {
  const above = calculateAttendanceMetrics(50, 40, 75);
  assert.equal(above.currentPct, 80);
  assert.equal(above.isAboveTarget, true);
  assert.equal(above.classesCount, 3);

  const below = calculateAttendanceMetrics(40, 25, 75);
  assert.equal(below.isAboveTarget, false);
  assert.equal(below.classesCount, 20);

  const impossible = calculateAttendanceMetrics(10, 9, 100);
  assert.equal(impossible.impossible100, true);
});

test('calculateCGPA computes weighted GPA accurately', () => {
  const res = calculateCGPA([
    { credits: 3, gradePoint: 4.0 },
    { credits: 3, gradePoint: 3.0 },
  ]);
  assert.equal(res.totalCredits, 6);
  assert.equal(res.totalPoints, 21);
  assert.equal(res.cgpa, 3.5);
});

test('calculateMarksNeeded computes required remaining score accurately', () => {
  const res = calculateMarksNeeded(500, 220, 300, 70);
  assert.equal(res.targetMarks, 350);
  assert.equal(res.remaining, 200);
  assert.equal(res.needed, 130);
  assert.equal(res.reqPct, 65);
});
