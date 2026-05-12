/* Quiz Application Logic */
const QuizApp = (() => {
  const questions = [
    {
      question: 'Which HTML tag is used to define the most important heading?',
      choices: ['<head>', '<h1>', '<title>', '<header>'],
      answer: 1,
      explanation: 'The <h1> tag defines the highest-level heading in HTML.',
    },
    {
      question: 'What CSS property is used to change text color?',
      choices: ['color', 'font-style', 'text-color', 'text-style'],
      answer: 0,
      explanation: 'The color property sets the color of text in CSS.',
    },
    {
      question: 'Which JavaScript method is used to select an element by ID?',
      choices: ['querySelectorAll()', 'getElementById()', 'getElementsByClassName()', 'createElement()'],
      answer: 1,
      explanation: 'getElementById() returns the element with the specified ID.',
    },
    {
      question: 'What does CSS stand for?',
      choices: ['Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style Systems', 'Colorful Style Scripts'],
      answer: 1,
      explanation: 'CSS stands for Cascading Style Sheets.',
    },
    {
      question: 'Which of the following is a JavaScript data type?',
      choices: ['String', 'HTML', 'Object', 'Both String and Object'],
      answer: 3,
      explanation: 'String and Object are both valid JavaScript data types.',
    },
  ];

  const state = {
    currentIndex: 0,
    score: 0,
    timer: null,
    timeLeft: 15,
    answered: false,
  };

  const elements = {
    questionNumber: document.getElementById('questionNumber'),
    questionText: document.getElementById('questionText'),
    optionsList: document.getElementById('optionsList'),
    feedback: document.getElementById('feedback'),
    nextButton: document.getElementById('nextButton'),
    score: document.getElementById('score'),
    progressBar: document.getElementById('progressBar'),
    timer: document.getElementById('timer'),
    resultPanel: document.getElementById('resultPanel'),
    finalScore: document.getElementById('finalScore'),
    resultText: document.getElementById('resultText'),
    restartButton: document.getElementById('restartButton'),
  };

  function init() {
    bindEvents();
    resetState();
    loadCurrentQuestion();
  }

  function bindEvents() {
    elements.nextButton.addEventListener('click', handleNextQuestion);
    elements.restartButton.addEventListener('click', resetQuiz);
  }

  function resetState() {
    state.currentIndex = 0;
    state.score = 0;
    state.timeLeft = 15;
    state.answered = false;
    elements.score.textContent = state.score;
    elements.feedback.textContent = '';
    elements.feedback.className = 'feedback';
    elements.resultPanel.classList.add('hidden');
    elements.nextButton.disabled = true;
  }

  function loadCurrentQuestion() {
    const currentQuestion = questions[state.currentIndex];
    elements.questionNumber.textContent = `Question ${state.currentIndex + 1} of ${questions.length}`;
    elements.questionText.textContent = currentQuestion.question;
    renderOptions(currentQuestion.choices);
    updateProgress();
    resetTimer();
    startTimer();
  }

  function renderOptions(choices) {
    elements.optionsList.innerHTML = '';

    choices.forEach((choice, index) => {
      const option = document.createElement('li');
      option.className = 'option-item';
      option.textContent = choice;
      option.dataset.index = index;
      option.tabIndex = 0;
      option.setAttribute('role', 'button');
      option.addEventListener('click', handleOptionSelect);
      option.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleOptionSelect(event);
        }
      });
      elements.optionsList.appendChild(option);
    });
  }

  function handleOptionSelect(event) {
    if (state.answered) return;

    const selected = event.currentTarget;
    const answerIndex = Number(selected.dataset.index);
    checkAnswer(answerIndex);
  }

  function checkAnswer(answerIndex) {
    const currentQuestion = questions[state.currentIndex];
    state.answered = true;
    stopTimer();
    elements.nextButton.disabled = false;

    const optionItems = document.querySelectorAll('.option-item');
    optionItems.forEach(item => {
      const index = Number(item.dataset.index);
      item.classList.add(index === currentQuestion.answer ? 'correct' : 'wrong');
      item.classList.toggle('selected', index === answerIndex);
      item.style.pointerEvents = 'none';
    });

    const isCorrect = answerIndex === currentQuestion.answer;

    if (isCorrect) {
      state.score += 1;
      elements.score.textContent = state.score;
      elements.feedback.textContent = `Correct! ${currentQuestion.explanation}`;
      elements.feedback.classList.add('positive');
    } else {
      elements.feedback.textContent = `Oops, the correct answer is "${currentQuestion.choices[currentQuestion.answer]}".`;
      elements.feedback.classList.add('negative');
    }
  }

  function handleNextQuestion() {
    if (!state.answered) return;

    state.currentIndex += 1;
    if (state.currentIndex >= questions.length) {
      displayResult();
      return;
    }

    state.answered = false;
    elements.nextButton.disabled = true;
    elements.feedback.textContent = '';
    elements.feedback.className = 'feedback';
    loadCurrentQuestion();
  }

  function updateProgress() {
    const progress = ((state.currentIndex + 1) / questions.length) * 100;
    elements.progressBar.style.width = `${progress}%`;
  }

  function startTimer() {
    state.timeLeft = 15;
    elements.timer.textContent = `${state.timeLeft}s`;

    state.timer = setInterval(() => {
      state.timeLeft -= 1;
      elements.timer.textContent = `${state.timeLeft}s`;

      if (state.timeLeft <= 0) {
        clearInterval(state.timer);
        handleTimeOut();
      }
    }, 1000);
  }

  function resetTimer() {
    stopTimer();
    elements.timer.textContent = '15s';
  }

  function stopTimer() {
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
  }

  function handleTimeOut() {
    if (state.answered) return;

    state.answered = true;
    elements.nextButton.disabled = false;
    elements.feedback.textContent = 'Time is up! Review the correct option and continue.';
    elements.feedback.classList.add('negative');

    const optionItems = document.querySelectorAll('.option-item');
    const currentQuestion = questions[state.currentIndex];

    optionItems.forEach(item => {
      const index = Number(item.dataset.index);
      item.classList.add(index === currentQuestion.answer ? 'correct' : 'wrong');
      item.style.pointerEvents = 'none';
    });
  }

  function displayResult() {
    stopTimer();
    elements.progressBar.style.width = '100%';
    elements.resultPanel.classList.remove('hidden');
    elements.finalScore.textContent = `${state.score} / ${questions.length}`;
    elements.resultText.textContent = getResultMessage();
  }

  function getResultMessage() {
    const ratio = state.score / questions.length;

    if (ratio === 1) {
      return 'Perfect score! Your front-end IQ is strong.';
    }
    if (ratio >= 0.7) {
      return 'Great job! You have solid web fundamentals.';
    }
    if (ratio >= 0.4) {
      return 'Nice effort! Review the wrong answers and try again.';
    }
    return 'Keep practicing! The next attempt will be better.';
  }

  function resetQuiz() {
    resetState();
    loadCurrentQuestion();
  }

  return { init };
})();

window.addEventListener('DOMContentLoaded', QuizApp.init);
