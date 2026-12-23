<div align="center">

# 🎓 GPA Calculator — حاسبة المعدل

**A bilingual (Arabic / English) GPA calculator built for Saudi university students.**
Supports both the **5.0** and **4.0** grading scales, calculates semester and cumulative GPA, and works fully offline in the browser.

[![Tests](https://github.com/Toqa-khalid/GPA-calculator/actions/workflows/test.yml/badge.svg)](https://github.com/Toqa-khalid/GPA-calculator/actions/workflows/test.yml)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-green)

**[🔗 Live Demo](https://toqa-khalid.github.io/GPA-calculator/)**

<img src="screenshots/desktop-ar.png" alt="GPA Calculator — Arabic interface" width="850" />

</div>

---

## ✨ Features

- **Two grading scales**: switch between the 5.0 and 4.0 systems used by Saudi universities. Your grades carry over when you switch.
- **Semester & cumulative GPA**: enter your previous GPA and earned hours to see your updated cumulative GPA right away.
- **Academic standing**: Excellent, Very Good, Good, Pass or Academic Warning, with thresholds for each scale.
- **Arabic & English**: full RTL/LTR support, switched with one click.
- **Light & dark mode**: follows your system setting by default.
- **Saves automatically**: courses are kept in `localStorage`, so nothing is lost on refresh and no data leaves your device.
- **Responsive**: built for phones, tablets and desktops.
- **Grade reference table**: shows the mark range and points for every letter grade.
- **Unit-tested core logic**: the GPA math lives in pure functions with tests that run on every push through GitHub Actions.

## 📸 Screenshots

| English · Dark mode · 4.0 scale | Mobile · Arabic |
|---|---|
| <img src="screenshots/desktop-en-dark.png" alt="English dark mode" width="560" /> | <img src="screenshots/mobile-ar.png" alt="Mobile view" width="220" /> |

## 🧮 How it works

The GPA is a **credit-weighted average** of grade points:

```
Semester GPA   = Σ (grade points × credit hours) / Σ credit hours
Cumulative GPA = (previous GPA × previous hours + semester points) / total hours
```

| Grade | Mark | 5.0 scale | 4.0 scale |
|:---:|:---:|:---:|:---:|
| A+ | 95–100 | 5.00 | 4.00 |
| A  | 90–94  | 4.75 | 3.75 |
| B+ | 85–89  | 4.50 | 3.50 |
| B  | 80–84  | 4.00 | 3.00 |
| C+ | 75–79  | 3.50 | 2.50 |
| C  | 70–74  | 3.00 | 2.00 |
| D+ | 65–69  | 2.50 | 1.50 |
| D  | 60–64  | 2.00 | 1.00 |
| F  | < 60   | 1.00 | 0.00 |

## 🗂️ Project structure

```
GPA-calculator/
├── index.html          # Markup and templates
├── css/style.css       # Theming (CSS variables), layout, RTL, dark mode
├── js/
│   ├── gpa.js          # Pure GPA logic (scales, weighting, standing)
│   ├── i18n.js         # Arabic / English strings
│   └── app.js          # UI state, rendering, events, localStorage
├── tests/gpa.test.js   # Unit tests (Node's built-in test runner)
└── .github/workflows/  # CI: runs the tests on every push
```

**Design decisions**
- **No framework, no build step.** The app is plain ES modules, so it loads instantly and runs on GitHub Pages as-is.
- **Logic is kept apart from the UI.** `gpa.js` never touches the DOM, which makes it easy to test and reuse, for example in a React or mobile version later.
- **One source of state.** All data lives in a single `state` object that is rendered to the DOM and saved to `localStorage`.

## 🚀 Run locally

```bash
git clone https://github.com/Toqa-khalid/GPA-calculator.git
cd GPA-calculator

# serve the folder (ES modules need http://, not file://)
npx serve .
# or: python3 -m http.server 8000

# run the tests (Node 18+)
npm test
```

## 🛣️ Roadmap

- [ ] "What GPA do I need?" target planner
- [ ] Track several semesters
- [ ] Export results as PDF
- [ ] Installable PWA

---

<div dir="rtl">

## 🇸🇦 بالعربي

حاسبة معدل لطلاب الجامعات السعودية تدعم **نظام 5 ونظام 4**. تحسب **المعدل الفصلي والتراكمي**، وتعرض **التقدير الأكاديمي** (ممتاز، جيد جداً، جيد، مقبول، إنذار).

- واجهة كاملة بالعربي والإنجليزي، ووضع فاتح وداكن.
- بياناتك محفوظة في متصفحك فقط، وما تنرسل لأي مكان.
- تشتغل على الجوال والكمبيوتر.
- المنطق الحسابي مفصول عن الواجهة، وعليه اختبارات تلقائية.

**[جرّبها مباشرة 🔗](https://toqa-khalid.github.io/GPA-calculator/)**

</div>

---

<div align="center">

Built by **[Toqa Khalid](https://github.com/Toqa-khalid)** · MIT License

</div>
