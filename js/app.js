import { SCALES, semesterGPA, cumulativeGPA, standing } from './gpa.js';
import { STRINGS } from './i18n.js';

const STORAGE_KEY = 'gpa-calculator:v1';
const $ = (sel) => document.querySelector(sel);

const defaults = () => ({
  lang: 'ar',
  theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  scale: 5,
  courses: [
    { name: '', hours: 3, grade: '' },
    { name: '', hours: 3, grade: '' },
    { name: '', hours: 3, grade: '' },
  ],
  previous: { gpa: '', hours: '' },
});

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaults(), ...saved } : defaults();
  } catch {
    return defaults();
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — keep working in memory */
  }
}

const state = load();
const t = (key) => STRINGS[state.lang][key] ?? key;

// ---------- rendering ----------

function applyLanguage() {
  const s = STRINGS[state.lang];
  document.documentElement.lang = state.lang;
  document.documentElement.dir = s.dir;
  document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
    el.setAttribute('aria-label', el.title);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
}

function gradeOptions(selected) {
  const opts = [`<option value="">${t('choose')}</option>`];
  for (const g of SCALES[state.scale].grades) {
    opts.push(`<option value="${g.letter}" ${g.letter === selected ? 'selected' : ''}>${g.letter}</option>`);
  }
  return opts.join('');
}

function renderCourses() {
  const list = $('#courseList');
  const tpl = $('#courseTpl');
  list.replaceChildren();
  state.courses.forEach((c, i) => {
    const row = tpl.content.firstElementChild.cloneNode(true);
    row.dataset.index = i;
    const name = row.querySelector('.c-name');
    name.value = c.name;
    name.placeholder = t('coursePh');
    name.setAttribute('aria-label', t('course'));
    const hours = row.querySelector('.c-hours');
    hours.value = c.hours;
    hours.setAttribute('aria-label', t('hours'));
    const grade = row.querySelector('.c-grade');
    grade.innerHTML = gradeOptions(c.grade);
    grade.setAttribute('aria-label', t('grade'));
    const rm = row.querySelector('.remove-btn');
    rm.setAttribute('aria-label', t('remove'));
    rm.title = t('remove');
    list.append(row);
  });
}

function renderGradeTable() {
  const grades = SCALES[state.scale].grades;
  $('#gradeTableBody').innerHTML = grades
    .map((g, i) => {
      const upper = i === 0 ? 100 : grades[i - 1].min - 1;
      return `<tr><td><b>${g.letter}</b></td><td>${g.min}–${upper}</td><td>${g.points.toFixed(2)}</td></tr>`;
    })
    .join('');
}

function renderScale() {
  document.querySelectorAll('[data-scale]').forEach((b) => {
    const on = Number(b.dataset.scale) === state.scale;
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', on);
  });
  $('#prevGpa').max = state.scale;
}

function renderResults() {
  const sem = semesterGPA(state.courses, state.scale);
  let cum;
  let invalidPrev = false;
  try {
    cum = cumulativeGPA(state.courses, state.previous, state.scale);
  } catch {
    invalidPrev = true;
    cum = { gpa: sem.gpa, hours: sem.hours };
  }
  // Point out a half-filled previous record (one field filled, the other empty).
  const { gpa: pg, hours: ph } = state.previous;
  $('#prevGpa').classList.toggle('invalid', invalidPrev || (pg === '' && ph !== ''));
  $('#prevHours').classList.toggle('invalid', pg !== '' && ph === '');

  const max = SCALES[state.scale].max;
  $('#semValue').textContent = sem.gpa.toFixed(2);
  $('#cumValue').textContent = cum.gpa.toFixed(2);
  $('#cumMax').textContent = `/ ${max}`;
  $('#hoursValue').textContent = cum.hours;
  $('#gauge').style.setProperty('--p', cum.hours ? cum.gpa / max : 0);

  const badge = $('#standing');
  if (cum.hours) {
    const key = standing(cum.gpa, state.scale);
    badge.textContent = t(key);
    badge.dataset.level = key;
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }
}

function renderAll() {
  document.documentElement.dataset.theme = state.theme;
  applyLanguage();
  renderScale();
  renderCourses();
  renderGradeTable();
  $('#prevGpa').value = state.previous.gpa;
  $('#prevHours').value = state.previous.hours;
  if (state.previous.gpa !== '' || state.previous.hours !== '') $('#previousBox').open = true;
  renderResults();
}

// ---------- events ----------

$('#courseList').addEventListener('input', (e) => {
  const row = e.target.closest('.course-row');
  if (!row) return;
  const c = state.courses[row.dataset.index];
  if (e.target.matches('.c-name')) c.name = e.target.value;
  if (e.target.matches('.c-hours')) c.hours = e.target.value === '' ? '' : Number(e.target.value);
  if (e.target.matches('.c-grade')) c.grade = e.target.value;
  renderResults();
  save();
});

$('#courseList').addEventListener('click', (e) => {
  if (!e.target.matches('.remove-btn')) return;
  const i = Number(e.target.closest('.course-row').dataset.index);
  state.courses.splice(i, 1);
  if (!state.courses.length) state.courses.push({ name: '', hours: 3, grade: '' });
  renderCourses();
  renderResults();
  save();
});

$('#addBtn').addEventListener('click', () => {
  state.courses.push({ name: '', hours: 3, grade: '' });
  renderCourses();
  $('#courseList').lastElementChild.querySelector('.c-name').focus();
  save();
});

$('#resetBtn').addEventListener('click', () => {
  if (!confirm(t('confirmReset'))) return;
  state.courses = defaults().courses;
  state.previous = { gpa: '', hours: '' };
  renderAll();
  save();
});

document.querySelectorAll('[data-scale]').forEach((b) =>
  b.addEventListener('click', () => {
    const next = Number(b.dataset.scale);
    if (next === state.scale) return;
    state.scale = next;
    // Letter grades are shared across scales, so selections carry over.
    renderAll();
    save();
  })
);

for (const id of ['prevGpa', 'prevHours']) {
  $(`#${id}`).addEventListener('input', (e) => {
    state.previous[id === 'prevGpa' ? 'gpa' : 'hours'] = e.target.value;
    renderResults();
    save();
  });
}

$('#langBtn').addEventListener('click', () => {
  state.lang = state.lang === 'ar' ? 'en' : 'ar';
  renderAll();
  save();
});

$('#themeBtn').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = state.theme;
  save();
});

renderAll();
