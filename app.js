const exams = [
  {
    id: 'math',
    subject: 'Mathematics',
    title: 'Algebra & Numbers',
    duration: 10,
    status: 'available',
    icon: '∑',
    questions: [
      { prompt: 'Solve for x: 3x + 5 = 20', options: ['3', '5', '7', '15'], answer: 1 },
      { prompt: 'What is 15% of 200?', options: ['15', '20', '30', '35'], answer: 2 },
      { prompt: 'Which fraction is equal to 0.75?', options: ['1/4', '2/3', '3/4', '4/5'], answer: 2 }
    ]
  },
  {
    id: 'science',
    subject: 'Science',
    title: 'Living Systems',
    duration: 15,
    status: 'upcoming',
    timeLabel: 'Opens tomorrow',
    icon: '✳',
    questions: []
  },
  {
    id: 'english',
    subject: 'English',
    title: 'Reading Comprehension',
    duration: 20,
    status: 'completed',
    score: 82,
    icon: 'Aa',
    questions: []
  }
];

const examList = document.querySelector('#exam-list');
const dialog = document.querySelector('#exam-dialog');
const quizContent = document.querySelector('#quiz-content');
const timerElement = document.querySelector('#timer');
const progressElement = document.querySelector('#question-progress');
let activeExam = null;
let questionIndex = 0;
let selectedAnswers = [];
let secondsRemaining = 0;
let timerInterval = null;
let currentFilter = 'all';

function renderExams() {
  const visibleExams = exams.filter((exam) => currentFilter === 'all' || exam.status === currentFilter);
  if (!visibleExams.length) {
    examList.innerHTML = '<p class="empty-state">No exams in this category just yet. Check back soon.</p>';
    return;
  }

  examList.innerHTML = visibleExams.map((exam) => {
    const statusLabel = exam.status === 'available' ? 'Available' : exam.status === 'upcoming' ? 'Upcoming' : 'Completed';
    const meta = exam.status === 'upcoming'
      ? `<span>${exam.timeLabel}</span>`
      : `<span>◷ ${exam.duration} min</span><span>▤ ${exam.questions.length || 10} questions</span>`;
    const action = exam.status === 'available'
      ? `<button class="card-action" type="button" data-start="${exam.id}">Start exam →</button>`
      : exam.status === 'upcoming'
        ? '<button class="card-action" type="button" disabled>Not open yet</button>'
        : `<span class="exam-score">Score: ${exam.score}%</span>`;

    return `<article class="exam-card">
      <div class="exam-card-top"><span class="subject-icon ${exam.id}" aria-hidden="true">${exam.icon}</span><span class="status-pill ${exam.status}">${statusLabel}</span></div>
      <h3>${exam.title}</h3><p class="exam-subtitle">${exam.subject}</p>
      <div class="exam-meta">${meta}</div>
      <div class="exam-card-bottom">${exam.status === 'completed' ? action : `<span class="exam-score">${exam.status === 'available' ? 'Practice at your pace' : ''}</span>${action}`}</div>
    </article>`;
  }).join('');

  document.querySelector('#available-count').textContent = exams.filter((exam) => exam.status === 'available').length;
  document.querySelector('#upcoming-count').textContent = exams.filter((exam) => exam.status === 'upcoming').length;
  document.querySelector('#completed-count').textContent = exams.filter((exam) => exam.status === 'completed').length;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function renderQuestion() {
  const question = activeExam.questions[questionIndex];
  const total = activeExam.questions.length;
  progressElement.style.width = `${((questionIndex + 1) / total) * 100}%`;
  quizContent.innerHTML = `
    <p class="question-count">QUESTION ${questionIndex + 1} OF ${total}</p>
    <h3 class="question-text">${question.prompt}</h3>
    <div class="option-list" role="group" aria-label="Answer options">
      ${question.options.map((option, index) => `<button class="option-button" type="button" data-answer="${index}" aria-pressed="${selectedAnswers[questionIndex] === index}"><span class="option-letter">${String.fromCharCode(65 + index)}</span>${option}</button>`).join('')}
    </div>
    <div class="quiz-actions">
      <button class="button button-outline" id="previous-question" type="button" ${questionIndex === 0 ? 'disabled' : ''}>Previous</button>
      <button class="button button-primary" id="next-question" type="button" ${selectedAnswers[questionIndex] === undefined ? 'disabled' : ''}>${questionIndex === total - 1 ? 'Submit exam' : 'Next question'} <span aria-hidden="true">→</span></button>
    </div>`;
}

function startExam(examId) {
  activeExam = exams.find((exam) => exam.id === examId && exam.status === 'available');
  if (!activeExam) return;
  questionIndex = 0;
  selectedAnswers = Array(activeExam.questions.length);
  secondsRemaining = activeExam.duration * 60;
  document.querySelector('#dialog-subject').textContent = `${activeExam.subject.toUpperCase()} PRACTICE EXAM`;
  document.querySelector('#dialog-title').textContent = activeExam.title;
  timerElement.textContent = formatTime(secondsRemaining);
  renderQuestion();
  dialog.showModal();
  timerInterval = window.setInterval(() => {
    secondsRemaining -= 1;
    timerElement.textContent = formatTime(Math.max(secondsRemaining, 0));
    if (secondsRemaining <= 0) finishExam();
  }, 1000);
}

function finishExam() {
  if (!activeExam) return;
  window.clearInterval(timerInterval);
  const correctAnswers = activeExam.questions.reduce((total, question, index) => total + (selectedAnswers[index] === question.answer ? 1 : 0), 0);
  activeExam.score = Math.round((correctAnswers / activeExam.questions.length) * 100);
  activeExam.status = 'completed';
  progressElement.style.width = '100%';
  quizContent.innerHTML = `<div class="result-panel"><div class="result-icon" aria-hidden="true">✓</div><p class="eyebrow">EXAM COMPLETE</p><h3>Nice work!</h3><div class="result-score">${activeExam.score}%</div><p>You answered ${correctAnswers} of ${activeExam.questions.length} questions correctly.</p><button class="button button-primary" id="finish-button" type="button">Back to dashboard</button></div>`;
  renderExams();
}

examList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-start]');
  if (button) startExam(button.dataset.start);
});

document.querySelector('#hero-start').addEventListener('click', () => {
  const nextExam = exams.find((exam) => exam.status === 'available');
  if (nextExam) startExam(nextExam.id);
  else document.querySelector('#exams').scrollIntoView({ behavior: 'smooth' });
});

document.querySelectorAll('.filter-button').forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll('.filter-button').forEach((filter) => {
      const isSelected = filter === button;
      filter.classList.toggle('selected', isSelected);
      filter.setAttribute('aria-pressed', String(isSelected));
    });
    renderExams();
  });
});

quizContent.addEventListener('click', (event) => {
  const answerButton = event.target.closest('[data-answer]');
  if (answerButton) {
    selectedAnswers[questionIndex] = Number(answerButton.dataset.answer);
    renderQuestion();
    return;
  }
  if (event.target.closest('#previous-question')) {
    questionIndex -= 1;
    renderQuestion();
  } else if (event.target.closest('#next-question')) {
    if (questionIndex === activeExam.questions.length - 1) finishExam();
    else {
      questionIndex += 1;
      renderQuestion();
    }
  } else if (event.target.closest('#finish-button')) {
    dialog.close();
  }
});

document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  window.clearInterval(timerInterval);
  activeExam = null;
});
dialog.addEventListener('cancel', () => window.clearInterval(timerInterval));
document.querySelector('#today-label').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
renderExams();
