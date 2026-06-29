(function () {
  const EXAM_SIZE = 50;
  const HISTORY_KEY = "xigai-quiz-history";
  const LOGIN_KEY = "xigai-quiz-student-id";
  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const ALLOWED_STUDENT_IDS = new Set([
    "2402141201055",
    "2402141201007",
    "2402141201024",
    "2402141201048",
  ]);
  const QUESTION_TEXT_OVERRIDES = {
    "历史唯物主义认为，是推动人类社会发展最活跃最具有革命性的因素……":
      "历史唯物主义认为，(  )是推动人类社会发展最活跃最具有革命性的因素……",
    "，是开启改革开放事业的思想前提，也是新时代全面深化改革开放的思想前提。":
      "(  )是开启改革开放事业的思想前提，也是新时代全面深化改革开放的思想前提。",
    "是基本经济制度的基础，决定分配方式和资源配置方式……":
      "(  )是基本经济制度的基础，决定分配方式和资源配置方式……",
    "是社会主义现代化强国的根基。":
      "(  )是社会主义现代化强国的根基。",
    "要推进以为核心的新型城镇化，加快农业转移人口市民化。":
      "要推进以(  )为核心的新型城镇化，加快农业转移人口市民化。",
    "要把作为根本标准，审视我们的各项改革开放措施，哪里不符合人民需要，哪里就需要调整……":
      "要把(  )作为根本标准，审视我们的各项改革开放措施，哪里不符合人民需要，哪里就需要调整……",
    "中国将坚持实施对外开放，坚持走中国式现代化道路，建设更高水平开放型经济新体制……":
      "中国将坚持实施对外开放，坚持走中国式现代化道路，建设(  )开放型经济新体制……",
    "人才强国战略，就是要牢固树立资源是第一资源的理念……":
      "人才强国战略，就是要牢固树立(  )资源是第一资源的理念……",
    "育人的根本在于。": "育人的根本在于(  )。",
    "是国家强盛之基、安全之要。": "(  )是国家强盛之基、安全之要。",
    "全过程人民民主是的统一。": "全过程人民民主是(  )的统一。",
    "，三者相互联系、内在统一，是法治中国建设的三大支柱。":
      "(  )三者相互联系、内在统一，是法治中国建设的三大支柱。",
    "举旗帜，就是要高举的旗帜，坚持不懈用习近平新时代中国特色社会主义思想武装全党、教育人民、推动工作……":
      "举旗帜，就是要高举(  )的旗帜，坚持不懈用习近平新时代中国特色社会主义思想武装全党、教育人民、推动工作……",
    "，消除绝对贫困，是全面建成小康社会的底线任务,是必须抓紧抓好的第一民生工程。":
      "(  )，消除绝对贫困，是全面建成小康社会的底线任务，是必须抓紧抓好的第一民生工程。",
    "，是当代中国文艺的崇高使命。": "(  )，是当代中国文艺的崇高使命。",
    "健全的生态环境保护体系。": "健全(  )的生态环境保护体系。",
    "总体国家安全观的关键是。": "总体国家安全观的关键是(  )。",
    "是国家安全的根本。": "(  )是国家安全的根本。",
    "维护意识形态安全，就是要毫不动摇坚持和巩固在意识形态领域的指导地位……":
      "维护意识形态安全，就是要毫不动摇坚持和巩固(  )在意识形态领域的指导地位……",
    "，是全面建设社会主义现代化国家的重要内容和重要保障。":
      "(  )，是全面建设社会主义现代化国家的重要内容和重要保障。",
    "，是治军带兵的铁律，也是建设强大军队的基本规律。":
      "(  )，是治军带兵的铁律，也是建设强大军队的基本规律。",
    "“一国两制”的根本宗旨是。": "“一国两制”的根本宗旨是(  )。",
    "走和平发展道路是由决定的。": "走和平发展道路是由(  )决定的。",
    "是党的根本性建设。": "(  )是党的根本性建设。",
    "，是党的政治建设的首要任务。": "(  )，是党的政治建设的首要任务。",
  };

  const loginView = document.getElementById("loginView");
  const appView = document.getElementById("appView");
  const loginForm = document.getElementById("loginForm");
  const studentIdInput = document.getElementById("studentIdInput");
  const loginMessage = document.getElementById("loginMessage");
  const studentBadge = document.getElementById("studentBadge");
  const app = document.getElementById("app");
  const modalRoot = document.getElementById("modalRoot");
  const progressText = document.getElementById("progressText");
  const bankCount = document.getElementById("bankCount");
  const examCount = document.getElementById("examCount");
  const liveScore = document.getElementById("liveScore");
  const answeredCount = document.getElementById("answeredCount");
  const listModeToggle = document.getElementById("listModeToggle");

  const state = {
    bank: Array.isArray(window.questionBank) ? window.questionBank : [],
    exam: [],
    answers: {},
    currentIndex: 0,
    listMode: false,
    studentId: "",
  };

  function shuffle(array) {
    const result = array.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function buildExamQuestion(question, index) {
    const originalOptions = Object.entries(question.options).map(([key, text]) => ({ key, text }));
    const shuffledOptions = shuffle(originalOptions).map((option, optionIndex) => ({
      label: LETTERS[optionIndex],
      originalKey: option.key,
      text: option.text,
      isCorrect: question.answer.includes(option.key),
    }));

    return {
      id: index + 1,
      sourceNumber: question.sourceNumber,
      type: question.type,
      question: question.question,
      answer: question.answer.slice(),
      options: shuffledOptions,
    };
  }

  function generateExam() {
    state.exam = shuffle(state.bank).slice(0, EXAM_SIZE).map(buildExamQuestion);
    state.answers = {};
    state.currentIndex = 0;
    render();
  }

  function showLogin() {
    loginView.classList.remove("hidden");
    appView.classList.add("hidden");
    loginMessage.textContent = "";
    studentIdInput.value = "";
    studentIdInput.focus();
  }

  function showApp() {
    loginView.classList.add("hidden");
    appView.classList.remove("hidden");
    studentBadge.textContent = `学号 ${state.studentId}`;
    if (!state.exam.length) {
      generateExam();
    } else {
      render();
    }
  }

  function restoreLogin() {
    const savedStudentId = sessionStorage.getItem(LOGIN_KEY);
    if (savedStudentId && ALLOWED_STUDENT_IDS.has(savedStudentId)) {
      state.studentId = savedStudentId;
      showApp();
      return;
    }
    showLogin();
  }

  function handleLogin(studentId) {
    if (!ALLOWED_STUDENT_IDS.has(studentId)) {
      loginMessage.textContent = "该学号无权限进入。";
      return;
    }
    state.studentId = studentId;
    sessionStorage.setItem(LOGIN_KEY, studentId);
    showApp();
  }

  function logout() {
    sessionStorage.removeItem(LOGIN_KEY);
    state.studentId = "";
    closeModal();
    showLogin();
  }

  function getSelectedSet(questionId) {
    return new Set(state.answers[questionId] || []);
  }

  function judge(question) {
    const selected = getSelectedSet(question.id);
    if (!selected.size) {
      return { state: "unanswered", message: "", isCorrect: false };
    }

    const correct = new Set(question.answer);
    const exactMatch =
      selected.size === correct.size &&
      [...selected].every((value) => correct.has(value));

    if (exactMatch) {
      return { state: "correct", message: "回答正确", isCorrect: true };
    }

    if (question.type === "multiple") {
      const allInside = [...selected].every((value) => correct.has(value));
      if (allInside && selected.size < correct.size) {
        return {
          state: "partial",
          message: "多选题还没选全，继续检查。",
          isCorrect: false,
        };
      }
    }

    return {
      state: "incorrect",
      message: `回答错误，正确答案：${formatDisplayedAnswer(question, question.answer)}`,
      isCorrect: false,
    };
  }

  function formatAnswer(answerKeys) {
    return answerKeys.slice().sort().join(",");
  }

  function formatDisplayedAnswer(question, answerKeys) {
    return question.options
      .filter((option) => answerKeys.includes(option.originalKey))
      .map((option) => option.label)
      .sort()
      .join(",");
  }

  function getDisplayQuestionText(question) {
    return ensureQuestionBlank(QUESTION_TEXT_OVERRIDES[question.question] || question.question);
  }

  function sanitizeOptionText(text) {
    return String(text).replace(/\s*《习近平新时代中国特色社会主义思想概论》[^ ]*$/u, "").trim();
  }

  function ensureQuestionBlank(text) {
    const normalized = String(text).trim();
    if (/[（(]\s*[）)]/.test(normalized) || /（\s*）/.test(normalized) || /（  ）/.test(normalized)) {
      return normalized;
    }

    const trailingPunctuationMatch = normalized.match(/^(.*?)([。！？；：…]+)$/u);
    if (trailingPunctuationMatch) {
      const [, body, punctuation] = trailingPunctuationMatch;
      return `${body}（  ）${punctuation}`;
    }

    return `${normalized}（  ）`;
  }

  function getLiveStats() {
    const answered = state.exam.filter((item) => getSelectedSet(item.id).size > 0).length;
    const score = state.exam.filter((item) => judge(item).isCorrect).length;
    return { answered, score };
  }

  function updateSummary() {
    bankCount.textContent = String(state.bank.length);
    examCount.textContent = String(state.exam.length);
    progressText.textContent = `${state.currentIndex + 1}/${state.exam.length}`;
    listModeToggle.checked = state.listMode;
    const stats = getLiveStats();
    liveScore.textContent = `${stats.score}/${state.exam.length}`;
    answeredCount.textContent = `${stats.answered}/${state.exam.length}`;
  }

  function render() {
    updateSummary();
    const questions = state.listMode
      ? state.exam
      : state.exam.length
        ? [state.exam[state.currentIndex]]
        : [];

    app.innerHTML = questions.map((question) => renderQuestion(question)).join("");
    updateNavState();
  }

  function renderQuestion(question) {
    const currentSelections = getSelectedSet(question.id);
    const verdict = judge(question);

    return `
      <article class="question-card" data-question-id="${question.id}">
        <div class="question-meta">
          <span class="pill">第 ${question.id} 题</span>
          <span class="pill ${question.type === "multiple" ? "multiple" : ""}">
            ${question.type === "single" ? "单选题" : "多选题"}
          </span>
        </div>
        <h3 class="question-title">${escapeHtml(getDisplayQuestionText(question))}</h3>
        <div class="options">
          ${question.options
            .map((option) => {
              const checked = currentSelections.has(option.originalKey);
              const stateClass =
                verdict.state === "correct" && option.isCorrect
                  ? "correct"
                  : verdict.state === "incorrect"
                    ? option.isCorrect
                      ? "correct"
                      : checked
                        ? "incorrect"
                        : ""
                    : "";
              return `
                <label class="option ${stateClass}">
                  <input
                    type="${question.type === "single" ? "radio" : "checkbox"}"
                    name="question-${question.id}"
                    value="${option.originalKey}"
                    ${checked ? "checked" : ""}
                  />
                  <span><strong>${option.label}.</strong> ${escapeHtml(sanitizeOptionText(option.text))}</span>
                </label>
              `;
            })
            .join("")}
        </div>
        ${
          verdict.message
            ? `<div class="feedback ${verdict.state}">${escapeHtml(verdict.message)}</div>`
            : ""
        }
      </article>
    `;
  }

  function refreshQuestionCard(questionId) {
    const question = state.exam.find((item) => item.id === questionId);
    const card = app.querySelector(`[data-question-id="${questionId}"]`);
    if (!question || !card) {
      return;
    }
    card.outerHTML = renderQuestion(question);
  }

  function updateNavState() {
    document.getElementById("prevBtn").disabled = state.currentIndex <= 0;
    document.getElementById("nextBtn").disabled = state.currentIndex >= state.exam.length - 1;
  }

  function openModal(title, contentHtml, extraActionsHtml = "") {
    modalRoot.innerHTML = `
      <div class="modal-mask">
        <div class="modal-card">
          <div class="modal-header">
            <h2>${escapeHtml(title)}</h2>
            <div>
              ${extraActionsHtml}
              <button id="closeModalBtn" class="ghost-btn">关闭</button>
            </div>
          </div>
          ${contentHtml}
        </div>
      </div>
    `;

    document.getElementById("closeModalBtn").addEventListener("click", closeModal);
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", () => {
        localStorage.removeItem(HISTORY_KEY);
        showHistory();
      });
    }
  }

  function closeModal() {
    modalRoot.innerHTML = "";
  }

  function saveHistory(record) {
    const current = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    current.unshift(record);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(current));
  }

  function showHistory() {
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    const html = history.length
      ? `<div class="history-list">
          ${history
            .map(
              (item, index) => `
                <div class="history-item">
                  <strong>${index + 1}. ${item.score}/${item.total}  正确率 ${item.percentage}%</strong>
                  <p>${escapeHtml(item.time)}</p>
                </div>
              `,
            )
            .join("")}
        </div>`
      : `<div class="empty">还没有历史成绩。</div>`;

    openModal("历史成绩", html, `<button id="clearHistoryBtn" class="ghost-btn">清空历史</button>`);
  }

  function submitExam() {
    const wrongQuestions = [];
    let score = 0;

    state.exam.forEach((question) => {
      const selected = [...getSelectedSet(question.id)].sort();
      const verdict = judge(question);
      if (verdict.isCorrect) {
        score += 1;
      } else {
        wrongQuestions.push({
          question: getDisplayQuestionText(question),
          userAnswer: selected.length ? formatDisplayedAnswer(question, selected) : "未作答",
          correctAnswer: formatDisplayedAnswer(question, question.answer),
        });
      }
    });

    const percentage = ((score / state.exam.length) * 100).toFixed(1);
    saveHistory({
      time: formatTime(new Date()),
      score,
      total: state.exam.length,
      percentage,
    });

    const wrongHtml = wrongQuestions.length
      ? `<div class="wrong-list">
          ${wrongQuestions
            .map(
              (item) => `
                <div class="wrong-item">
                  <h4>${escapeHtml(item.question)}</h4>
                  <p>你的答案：${escapeHtml(item.userAnswer)}</p>
                  <p>正确答案：${escapeHtml(item.correctAnswer)}</p>
                </div>
              `,
            )
            .join("")}
        </div>`
      : `<div class="empty">本次全部答对，继续保持。</div>`;

    const html = `
      <div class="score-banner">
        <div class="score-box">
          <span>本次得分</span>
          <strong>${score}/${state.exam.length}</strong>
        </div>
        <div class="score-box">
          <span>正确率</span>
          <strong>${percentage}%</strong>
        </div>
        <div class="score-box">
          <span>错题数量</span>
          <strong>${wrongQuestions.length}</strong>
        </div>
      </div>
      ${wrongHtml}
    `;

    openModal("交卷结果", html);
  }

  function formatTime(date) {
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  document.getElementById("reshuffleBtn").addEventListener("click", generateExam);
  document.getElementById("historyBtn").addEventListener("click", showHistory);
  document.getElementById("submitBtn").addEventListener("click", submitExam);
  document.getElementById("logoutBtn").addEventListener("click", logout);
  document.getElementById("prevBtn").addEventListener("click", () => {
    state.currentIndex = Math.max(0, state.currentIndex - 1);
    render();
  });
  document.getElementById("nextBtn").addEventListener("click", () => {
    state.currentIndex = Math.min(state.exam.length - 1, state.currentIndex + 1);
    render();
  });
  listModeToggle.addEventListener("change", (event) => {
    state.listMode = event.target.checked;
    render();
  });

  document.addEventListener("keydown", (event) => {
    if (state.listMode) return;
    if (event.key === "ArrowLeft") {
      state.currentIndex = Math.max(0, state.currentIndex - 1);
      render();
    }
    if (event.key === "ArrowRight") {
      state.currentIndex = Math.min(state.exam.length - 1, state.currentIndex + 1);
      render();
    }
  });

  app.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const card = input.closest("[data-question-id]");
    if (!card) {
      return;
    }

    const questionId = Number(card.getAttribute("data-question-id"));
    const question = state.exam.find((item) => item.id === questionId);
    if (!question) {
      return;
    }

    const selectedInputs = card.querySelectorAll("input:checked");
    const selectedKeys = [...selectedInputs].map((item) => item.value);
    state.answers[questionId] =
      question.type === "single" ? selectedKeys.slice(0, 1) : selectedKeys;

    refreshQuestionCard(questionId);
    updateSummary();
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    loginMessage.textContent = "";
    const studentId = studentIdInput.value.trim();
    handleLogin(studentId);
  });

  restoreLogin();
})();
