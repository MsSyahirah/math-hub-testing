const topics = [
  {
    id: "algebra",
    icon: "🔣",
    title: "Algebraic Expressions & Formulae",
    description: "Manipulation of equations and symbolic reasoning.",
    color: "#60a5fa",
    active: true,
    subtopics: [
      {
        id: "simplification",
        title: "Simplification of Linear Expressions",
        description: "Expand brackets and combine like terms.",
        active: true
      },
      {
        id: "factorisation",
        title: "Factorisation",
        description: "Finding common factors and rewriting expressions.",
        active: false
      },
      {
        id: "linear-equations",
        title: "Linear Equations",
        description: "Solving equations with one unknown.",
        active: false
      },
      {
        id: "quadratic-expressions",
        title: "Quadratic Expressions",
        description: "Expanding and simplifying quadratic terms.",
        active: false
      }
    ]
  },
  {
    id: "fractions",
    icon: "➗",
    title: "Fractions & Rational Expressions",
    description: "Quantitative reasoning and proportional thinking.",
    color: "#34d399",
    active: false,
    subtopics: []
  },
  {
    id: "graphs",
    icon: "📈",
    title: "Functions & Graphs",
    description: "Interpretation, application, and conceptual understanding.",
    color: "#a78bfa",
    active: false,
    subtopics: []
  }
];

const lessons = {
  simplification: {
    topicId: "algebra",
    title: "Simplification of Linear Expressions",
    flow: "Learning flow: Quick Watch → Learn Properly → Key Notes → Interactive Worksheet → Complete.",
    videos: {
      quick: {
        title: "⚡ Quick Watch",
        desc: "A short video to capture attention before learning.",
        embed: "https://www.youtube.com/embed/yuzEM48O1uM",
        open: "https://www.youtube.com/shorts/yuzEM48O1uM"
      },
      main: {
        title: "📺 Learn Properly",
        desc: "A clearer explanation before attempting the worksheet.",
        embed: "https://www.youtube.com/embed/JucSVDuV0mg",
        open: "https://www.youtube.com/watch?v=JucSVDuV0mg"
      }
    },
    notes: [
      "Expand brackets first.",
      "Multiply the number outside to every term inside the bracket.",
      "Combine like terms only after expanding."
    ],
    questions: [
      {
        question: "Expand: 3(x + 4)",
        placeholder: "Example: 3(x) + 3(4)",
        answer: "3x+12",
        hints: [
          "Multiply 3 with both x and 4.",
          "3 × x = 3x and 3 × 4 = 12.",
          "Guided hint: Write it as 3(x) + 3(4), then simplify."
        ]
      },
      {
        question: "Expand and simplify: 2(x + 3) + 4x",
        placeholder: "Step 1: expand. Step 2: combine like terms.",
        answer: "6x+6",
        hints: [
          "Expand 2(x + 3) first.",
          "2(x + 3) becomes 2x + 6.",
          "Guided hint: After expanding, combine 2x + 4x."
        ]
      },
      {
        question: "Simplify: 3(2x + 1) - 2(x - 1)",
        placeholder: "Expand both brackets, then combine like terms.",
        answer: "4x+5",
        hints: [
          "Expand both brackets separately.",
          "Be careful with the negative sign in -2(x - 1).",
          "Guided hint: You should get 6x + 3 - 2x + 2 before combining."
        ]
      }
    ]
  }
};

const totalMainTopics = topics.length;
let currentUser = localStorage.getItem("currentUser") || null;
let currentRole = localStorage.getItem("currentRole") || null;
let currentTopicId = null;
let currentLessonId = null;
let worksheetCompleted = {};
let attempts = {};

function getAllStudents() {
  return JSON.parse(localStorage.getItem("allStudents")) || [];
}

function saveAllStudents(students) {
  localStorage.setItem("allStudents", JSON.stringify(students));
}

function getStudentKey(email) {
  return "completedLessons_" + email;
}

function getAttemptKey(email) {
  return "attempts_" + email;
}

function getCompletedLessons() {
  if (!currentUser || currentRole !== "student") return [];
  return JSON.parse(localStorage.getItem(getStudentKey(currentUser))) || [];
}

function saveCompletedLessons(data) {
  if (!currentUser || currentRole !== "student") return;
  localStorage.setItem(getStudentKey(currentUser), JSON.stringify(data));
}

function getTotalAttempts(email) {
  return Number(localStorage.getItem(getAttemptKey(email))) || 0;
}

function addAttempt() {
  if (!currentUser || currentRole !== "student") return;
  const total = getTotalAttempts(currentUser) + 1;
  localStorage.setItem(getAttemptKey(currentUser), total);
}

function normaliseAnswer(answer) {
  return answer.toLowerCase().replace(/\s+/g, "");
}

function hideAllPages() {
  [
    "loginPage",
    "progressPanel",
    "homePage",
    "subtopicPage",
    "lessonPage",
    "teacherPage"
  ].forEach(id => document.getElementById(id).classList.add("hidden"));
}

function loginUser() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (!email || !password) {
    alert("Please enter both email/username and password.");
    return;
  }

  currentUser = email;

  if (email.toLowerCase().includes("teacher")) {
    currentRole = "teacher";
    localStorage.setItem("currentUser", currentUser);
    localStorage.setItem("currentRole", currentRole);
    openTeacherDashboard();
    return;
  }

  currentRole = "student";
  localStorage.setItem("currentUser", currentUser);
  localStorage.setItem("currentRole", currentRole);

  const students = getAllStudents();
  if (!students.includes(email)) {
    students.push(email);
    saveAllStudents(students);
  }

  showStudentHome();
}

function logout() {
  currentUser = null;
  currentRole = null;
  localStorage.removeItem("currentUser");
  localStorage.removeItem("currentRole");
  hideAllPages();
  document.getElementById("loginPage").classList.remove("hidden");
}

function showStudentHome() {
  hideAllPages();
  document.getElementById("progressPanel").classList.remove("hidden");
  document.getElementById("homePage").classList.remove("hidden");
  document.getElementById("welcomeText").textContent = "Logged in as: " + currentUser;
  renderTopics();
  updateProgress();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showPage(pageId) {
  hideAllPages();
  document.getElementById("progressPanel").classList.remove("hidden");
  document.getElementById(pageId).classList.remove("hidden");
  document.getElementById("welcomeText").textContent = "Logged in as: " + currentUser;
  updateProgress();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderTopics() {
  const container = document.getElementById("topicContainer");
  container.innerHTML = "";

  const completedLessons = getCompletedLessons();

  topics.forEach((topic, index) => {
    const lessonIdsForTopic = Object.keys(lessons).filter(
      lessonId => lessons[lessonId].topicId === topic.id
    );

    const topicCompleted =
      lessonIdsForTopic.length > 0 &&
      lessonIdsForTopic.every(lessonId => completedLessons.includes(lessonId));

    const card = document.createElement("article");
    card.className = `card ${!topic.active ? "locked" : ""} ${index === 2 ? "wide" : ""}`;
    card.style.setProperty("--strip", topic.color);

    if (topicCompleted) card.classList.add("completed");

    card.innerHTML = `
      <div class="card-title">
        <div class="title-left">
          <span class="icon">${topic.icon}</span>
          <span class="title-text">${topic.title}</span>
        </div>
        <span class="tick" style="--percent:${topicCompleted ? "100%" : "0%"}">
          <span>${topicCompleted ? "✓" : ""}</span>
        </span>
      </div>
      <p>${topic.description}</p>
      ${
        topic.active
          ? `<button class="btn primary" onclick="openTopic('${topic.id}')">Start Topic</button>`
          : `<span class="badge">Coming Soon</span>`
      }
    `;

    container.appendChild(card);
  });
}

function openTopic(topicId) {
  currentTopicId = topicId;
  const topic = topics.find(t => t.id === topicId);

  document.getElementById("topicTitle").textContent = `${topic.icon} ${topic.title}`;
  document.getElementById("topicDescription").textContent = "Choose a subtopic below.";

  renderSubtopics(topic);
  showPage("subtopicPage");
}

function renderSubtopics(topic) {
  const container = document.getElementById("subtopicContainer");
  const completedLessons = getCompletedLessons();

  container.innerHTML = "";

  topic.subtopics.forEach(subtopic => {
    const completed = completedLessons.includes(subtopic.id);

    const card = document.createElement("article");
    card.className = `subcard ${!subtopic.active ? "locked" : ""}`;
    card.style.setProperty("--strip", "#fbbf24");

    if (completed) card.classList.add("completed");

    card.innerHTML = `
      <h3 class="card-title">
        <div class="title-left">
          <span class="title-text">${subtopic.title}</span>
        </div>
        <span class="tick" style="--percent:${completed ? "100%" : "0%"}">
          <span>${completed ? "✓" : ""}</span>
        </span>
      </h3>
      <p>${subtopic.description}</p>
      ${
        subtopic.active
          ? `<button class="btn primary" onclick="openLesson('${subtopic.id}')">Open Lesson</button>`
          : `<span class="badge">Coming Soon</span>`
      }
    `;

    container.appendChild(card);
  });
}

function openLesson(lessonId) {
  currentLessonId = lessonId;
  const lesson = lessons[lessonId];

  worksheetCompleted = {};
  attempts = {};

  lesson.questions.forEach((_, index) => {
    worksheetCompleted[index] = false;
    attempts[index] = 0;
  });

  document.getElementById("lessonTitle").textContent = lesson.title;
  document.getElementById("lessonFlow").textContent = lesson.flow;

  renderLessonContent(lesson);
  showPage("lessonPage");
  updateWorksheetUnlock();
}

function renderLessonContent(lesson) {
  const container = document.getElementById("lessonContent");
  const notesHTML = lesson.notes.map(note => `<li>${note}</li>`).join("");

  const questionsHTML = lesson.questions.map((item, index) => `
    <div class="question-card">
      <h4>Question ${index + 1}</h4>
      <p><strong>${item.question}</strong></p>
      <label>Working Space</label>
      <textarea id="working${index}" placeholder="${item.placeholder}"></textarea>
      <label>Final Answer</label>
      <input id="answer${index}" type="text" placeholder="Type final answer">
      <button class="btn primary" onclick="checkAnswer(${index})">Check Answer</button>
      <p class="feedback" id="feedback${index}"></p>
    </div>
  `).join("");

  container.innerHTML = `
    <div class="lesson-box">
      <h3>🎬 1. Watch</h3>
      <p class="muted">Start with a quick video, then watch the main explanation.</p>

      <div class="video-grid">
        <div class="video-card">
          <h4>${lesson.videos.quick.title}</h4>
          <p class="muted">${lesson.videos.quick.desc}</p>
          <div class="short-video-wrap">
            <iframe src="${lesson.videos.quick.embed}" title="Quick Video" allowfullscreen></iframe>
          </div>
          <a class="btn ghost" href="${lesson.videos.quick.open}" target="_blank">Open Quick Video</a>
        </div>

        <div class="video-card">
          <h4>${lesson.videos.main.title}</h4>
          <p class="muted">${lesson.videos.main.desc}</p>
          <div class="main-video-wrap">
            <iframe src="${lesson.videos.main.embed}" title="Main Video" allowfullscreen></iframe>
          </div>
          <a class="btn ghost" href="${lesson.videos.main.open}" target="_blank">Open Main Video</a>
        </div>
      </div>
    </div>

    <div class="lesson-box">
      <h3>📘 2. Key Notes</h3>
      <ul>${notesHTML}</ul>
    </div>

    <div class="lesson-box">
      <h3>✍ 3. Interactive Worksheet</h3>
      <p class="muted">Type your working before checking your answer. Hints will appear after wrong attempts.</p>
      ${questionsHTML}
    </div>

    <div class="lesson-box">
      <h3>🧠 4. Check Your Understanding</h3>
      <p class="muted">Complete all worksheet questions before marking this lesson as completed.</p>
      <button class="btn primary" id="completeLesson" disabled>Mark Lesson as Completed</button>
      <p class="hint" id="unlockMessage">Complete all questions to unlock this button.</p>
    </div>
  `;

  document.getElementById("completeLesson").addEventListener("click", completeCurrentLesson);
}

function checkAnswer(questionIndex) {
  const lesson = lessons[currentLessonId];
  const item = lesson.questions[questionIndex];

  const working = document.getElementById("working" + questionIndex).value.trim();
  const answer = document.getElementById("answer" + questionIndex).value.trim();
  const feedback = document.getElementById("feedback" + questionIndex);

  if (working.length < 5) {
    feedback.textContent = "Please show your working before checking your answer.";
    feedback.style.color = "#dc2626";
    return;
  }

  addAttempt();

  if (normaliseAnswer(answer) === normaliseAnswer(item.answer)) {
    feedback.textContent = "Correct! Good job showing your working.";
    feedback.style.color = "#15803d";
    worksheetCompleted[questionIndex] = true;
  } else {
    attempts[questionIndex]++;
    const hintIndex = Math.min(attempts[questionIndex] - 1, item.hints.length - 1);
    feedback.textContent = "Try again. " + item.hints[hintIndex];
    feedback.style.color = "#dc2626";
    worksheetCompleted[questionIndex] = false;
  }

  updateWorksheetUnlock();
}

function updateWorksheetUnlock() {
  const completeButton = document.getElementById("completeLesson");
  const unlockMessage = document.getElementById("unlockMessage");

  if (!completeButton || !unlockMessage) return;

  const allDone = Object.values(worksheetCompleted).every(value => value === true);

  if (allDone) {
    completeButton.disabled = false;
    unlockMessage.textContent = "All questions completed. You may now mark the lesson as completed.";
    unlockMessage.style.color = "#15803d";
  } else {
    completeButton.disabled = true;
    unlockMessage.textContent = "Complete all questions to unlock this button.";
    unlockMessage.style.color = "#6b7280";
  }
}

function completeCurrentLesson() {
  const completed = getCompletedLessons();

  if (!completed.includes(currentLessonId)) {
    completed.push(currentLessonId);
    saveCompletedLessons(completed);
  }

  updateProgress();
  renderTopics();

  const topic = topics.find(t => t.id === currentTopicId);
  if (topic) renderSubtopics(topic);

  alert("Lesson completed!");
}

function updateProgress() {
  const completedLessons = getCompletedLessons();

  const completedMainTopics = topics.filter(topic => {
    const lessonIdsForTopic = Object.keys(lessons).filter(
      lessonId => lessons[lessonId].topicId === topic.id
    );

    return (
      lessonIdsForTopic.length > 0 &&
      lessonIdsForTopic.every(lessonId => completedLessons.includes(lessonId))
    );
  }).length;

  const progress = Math.round((completedMainTopics / totalMainTopics) * 100);

  document.getElementById("progressFill").style.width = progress + "%";
  document.getElementById("progressText").textContent =
    completedMainTopics + " / " + totalMainTopics + " Main Topics Completed";
}

function openTeacherDashboard() {
  hideAllPages();
  document.getElementById("teacherPage").classList.remove("hidden");
  document.getElementById("teacherWelcome").textContent = "Logged in as: " + currentUser;
  renderTeacherTable();
}

function renderTeacherTable() {
  const table = document.getElementById("teacherTable");
  const students = getAllStudents();

  const demoStudents = students.length > 0 ? students : [
    "student1@school.edu.sg",
    "student2@school.edu.sg"
  ];

  table.innerHTML = "";

  demoStudents.forEach(email => {
    const completed = JSON.parse(localStorage.getItem(getStudentKey(email))) || [];
    const completedLesson = completed.includes("simplification")
      ? "Simplification of Linear Expressions"
      : "Not completed";

    const progress = completed.includes("simplification") ? "33%" : "0%";
    const status = completed.includes("simplification") ? "Completed" : "In Progress";
    const attempts = getTotalAttempts(email);

    table.innerHTML += `
      <tr>
        <td>${email}</td>
        <td>${progress}</td>
        <td>${completedLesson}</td>
        <td>${status}<br><span class="hint">Attempts: ${attempts}</span></td>
      </tr>
    `;
  });
}

document.getElementById("loginBtn").addEventListener("click", loginUser);
document.getElementById("logoutBtn").addEventListener("click", logout);
document.getElementById("teacherLogoutBtn").addEventListener("click", logout);
document.getElementById("backHome").addEventListener("click", showStudentHome);
document.getElementById("backSubtopics").addEventListener("click", () => {
  showPage("subtopicPage");
});

if (currentUser && currentRole === "teacher") {
  openTeacherDashboard();
} else if (currentUser && currentRole === "student") {
  showStudentHome();
} else {
  hideAllPages();
  document.getElementById("loginPage").classList.remove("hidden");
}