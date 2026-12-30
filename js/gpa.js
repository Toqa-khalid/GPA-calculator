// Core GPA logic — pure functions, no DOM. Covered by tests/gpa.test.js.

// Grading scales used by most Saudi universities.
export const SCALES = {
  5: {
    max: 5,
    grades: [
      { letter: 'A+', points: 5.0, min: 95 },
      { letter: 'A', points: 4.75, min: 90 },
      { letter: 'B+', points: 4.5, min: 85 },
      { letter: 'B', points: 4.0, min: 80 },
      { letter: 'C+', points: 3.5, min: 75 },
      { letter: 'C', points: 3.0, min: 70 },
      { letter: 'D+', points: 2.5, min: 65 },
      { letter: 'D', points: 2.0, min: 60 },
      { letter: 'F', points: 1.0, min: 0 },
    ],
  },
  4: {
    max: 4,
    grades: [
      { letter: 'A+', points: 4.0, min: 95 },
      { letter: 'A', points: 3.75, min: 90 },
      { letter: 'B+', points: 3.5, min: 85 },
      { letter: 'B', points: 3.0, min: 80 },
      { letter: 'C+', points: 2.5, min: 75 },
      { letter: 'C', points: 2.0, min: 70 },
      { letter: 'D+', points: 1.5, min: 65 },
      { letter: 'D', points: 1.0, min: 60 },
      { letter: 'F', points: 0.0, min: 0 },
    ],
  },
};

export function getScale(scale) {
  const s = SCALES[scale];
  if (!s) throw new Error(`Unsupported scale: ${scale}`);
  return s;
}

export function gradePoints(letter, scale = 5) {
  const g = getScale(scale).grades.find((x) => x.letter === letter);
  if (!g) throw new Error(`Unknown grade: ${letter}`);
  return g.points;
}

// Convert a percentage mark (0–100) to a letter grade.
export function letterFromMark(mark) {
  if (typeof mark !== 'number' || Number.isNaN(mark) || mark < 0 || mark > 100) {
    throw new Error('Mark must be a number between 0 and 100');
  }
  return SCALES[5].grades.find((g) => mark >= g.min).letter;
}

const round2 = (n) => Math.round(n * 100) / 100;

// Ignore rows that are incomplete (no grade or no positive credit hours).
function validCourses(courses) {
  return courses.filter((c) => c && c.grade && Number(c.hours) > 0);
}

/**
 * Semester GPA.
 * @param {{grade: string, hours: number}[]} courses
 * @returns {{gpa: number, hours: number, points: number}}
 */
export function semesterGPA(courses, scale = 5) {
  const list = validCourses(courses);
  let hours = 0;
  let points = 0;
  for (const c of list) {
    const h = Number(c.hours);
    hours += h;
    points += gradePoints(c.grade, scale) * h;
  }
  return { gpa: hours ? round2(points / hours) : 0, hours, points: round2(points) };
}

/**
 * Cumulative GPA combining previous record with the current semester.
 * @param {{gpa: number, hours: number}} previous
 */
export function cumulativeGPA(courses, previous = { gpa: 0, hours: 0 }, scale = 5) {
  const max = getScale(scale).max;
  const isBlank = (v) => v === '' || v === null || v === undefined;
  // The previous record only counts when both the GPA and the hours are filled in.
  // Otherwise a blank GPA would be read as 0 and drag the cumulative GPA down.
  const usePrevious = !isBlank(previous.gpa) && !isBlank(previous.hours);
  const prevGpa = usePrevious ? Number(previous.gpa) : 0;
  const prevHours = usePrevious ? Number(previous.hours) : 0;
  if (Number.isNaN(prevGpa) || Number.isNaN(prevHours)) throw new Error('Previous record must be numeric');
  if (prevGpa < 0 || prevGpa > max) throw new Error(`Previous GPA must be between 0 and ${max}`);
  if (prevHours < 0) throw new Error('Previous hours cannot be negative');

  const sem = semesterGPA(courses, scale);
  const hours = prevHours + sem.hours;
  const points = prevGpa * prevHours + sem.points;
  return { gpa: hours ? round2(points / hours) : 0, hours };
}

// Academic standing label key (translated in the UI).
const STANDING = {
  5: [[4.5, 'excellent'], [3.75, 'veryGood'], [2.75, 'good'], [2.0, 'pass']],
  4: [[3.5, 'excellent'], [2.75, 'veryGood'], [1.75, 'good'], [1.0, 'pass']],
};

export function standing(gpa, scale = 5) {
  getScale(scale);
  const hit = STANDING[scale].find(([min]) => gpa >= min);
  return hit ? hit[1] : 'warning';
}
