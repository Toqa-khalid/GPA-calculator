import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  gradePoints,
  letterFromMark,
  semesterGPA,
  cumulativeGPA,
  standing,
} from '../js/gpa.js';

test('grade points on both scales', () => {
  assert.equal(gradePoints('A+', 5), 5);
  assert.equal(gradePoints('B+', 5), 4.5);
  assert.equal(gradePoints('F', 5), 1);
  assert.equal(gradePoints('A+', 4), 4);
  assert.equal(gradePoints('C', 4), 2);
  assert.equal(gradePoints('F', 4), 0);
  assert.throws(() => gradePoints('Z', 5));
  assert.throws(() => gradePoints('A', 10));
});

test('letter from percentage mark', () => {
  assert.equal(letterFromMark(100), 'A+');
  assert.equal(letterFromMark(95), 'A+');
  assert.equal(letterFromMark(94.9), 'A');
  assert.equal(letterFromMark(60), 'D');
  assert.equal(letterFromMark(59), 'F');
  assert.throws(() => letterFromMark(101));
  assert.throws(() => letterFromMark(-1));
});

test('semester GPA is credit-weighted', () => {
  const courses = [
    { grade: 'A+', hours: 3 }, // 15
    { grade: 'B', hours: 4 }, // 16
    { grade: 'C+', hours: 2 }, // 7
  ];
  const r = semesterGPA(courses, 5);
  assert.equal(r.hours, 9);
  assert.equal(r.gpa, 4.22); // 38 / 9
});

test('incomplete rows are ignored', () => {
  const r = semesterGPA([{ grade: 'A', hours: 3 }, { grade: '', hours: 3 }, { grade: 'B', hours: 0 }], 5);
  assert.equal(r.hours, 3);
  assert.equal(r.gpa, 4.75);
  assert.equal(semesterGPA([], 5).gpa, 0);
});

test('cumulative GPA merges previous record', () => {
  const r = cumulativeGPA([{ grade: 'A+', hours: 15 }], { gpa: 4, hours: 45 }, 5);
  assert.equal(r.hours, 60);
  assert.equal(r.gpa, 4.25); // (180 + 75) / 60
  assert.throws(() => cumulativeGPA([], { gpa: 4.5, hours: 10 }, 4));
});

test('an incomplete previous record is ignored instead of counted as 0', () => {
  const courses = [{ grade: 'A+', hours: 15 }];
  assert.deepEqual(cumulativeGPA(courses, { gpa: '', hours: '45' }, 5), { gpa: 5, hours: 15 });
  assert.deepEqual(cumulativeGPA(courses, { gpa: '4', hours: '' }, 5), { gpa: 5, hours: 15 });
  // a real GPA of 0 with hours still counts
  assert.deepEqual(cumulativeGPA(courses, { gpa: '0', hours: '15' }, 4), { gpa: 2, hours: 30 });
});

test('academic standing per scale', () => {
  assert.equal(standing(4.6, 5), 'excellent');
  assert.equal(standing(3.8, 5), 'veryGood');
  assert.equal(standing(1.9, 5), 'warning');
  assert.equal(standing(3.5, 4), 'excellent');
  assert.equal(standing(1.0, 4), 'pass');
});
