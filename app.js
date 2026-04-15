document.addEventListener('DOMContentLoaded', () => {
  const loadingEl = document.getElementById('loading');
  const menuArea = document.getElementById('menu-area');
  const questionArea = document.getElementById('question-area');
  const explanationArea = document.getElementById('explanation-area');
  const scoreArea = document.getElementById('score-area');
  
  const questionText = document.getElementById('question-text');
  const optionsContainer = document.getElementById('options-container');
  const resultBadge = document.getElementById('result-badge');
  const explanationText = document.getElementById('explanation-text');
  const nextBtn = document.getElementById('next-btn');
  const restartBtn = document.getElementById('restart-btn');
  const startBtn = document.getElementById('start-btn');
  const resetProgBtn = document.getElementById('reset-prog-btn');
  
  const progressBar = document.getElementById('progress-bar');
  const scoreText = document.getElementById('score-text');
  const statsText = document.getElementById('stats-text');

  let allQuestions = [];
  let questions = [];
  let currentQuestionIndex = 0;
  let score = 0;
  let answered = false;
  let selectedCount = 10;

  // localStorageから正解済みのIDを読み込む
  function getSolvedIds() {
    const saved = localStorage.getItem('solvedQuestionIds');
    return saved ? JSON.parse(saved) : [];
  }

  // 正解済みIDを保存する
  function saveSolvedId(id) {
    const ids = getSolvedIds();
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem('solvedQuestionIds', JSON.stringify(ids));
    }
  }

  async function initQuiz() {
    try {
      const response = await fetch('questions.json');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      allQuestions = await response.json();
      
      loadingEl.classList.add('hidden');
      showMenu();
    } catch (error) {
      console.error("データの読み込みに失敗しました:", error);
      loadingEl.classList.add('hidden');
      questionText.textContent = "問題の読み込みに失敗しました。";
      questionArea.classList.remove('hidden');
    }
  }

  function showMenu() {
    // 画面切り替え
    questionArea.classList.add('hidden');
    explanationArea.classList.add('hidden');
    scoreArea.classList.add('hidden');
    menuArea.classList.remove('hidden');
    
    // プログレスバーリセット
    progressBar.style.width = '0%';

    // 統計情報の更新
    const solvedIds = getSolvedIds();
    statsText.textContent = `現在の進捗: ${allQuestions.length}問中 ${solvedIds.length}問正解済み`;
    
    // 出題数ボタンの初期選択
    document.querySelectorAll('.count-btn').forEach(btn => {
      if (parseInt(btn.dataset.count) === selectedCount) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function startQuiz() {
    const excludeSolved = document.getElementById('exclude-solved').checked;
    const solvedIds = getSolvedIds();
    
    // フィルタリング
    let pool = [...allQuestions];
    if (excludeSolved) {
      pool = pool.filter(q => !solvedIds.includes(q.id));
    }

    if (pool.length === 0) {
      alert("出題可能な問題がありません。学習状況をリセットするか、「除外」設定をオフにしてください。");
      return;
    }

    // ランダム化して指定数ピックアップ
    questions = pool.sort(() => 0.5 - Math.random()).slice(0, selectedCount);
    
    currentQuestionIndex = 0;
    score = 0;
    menuArea.classList.add('hidden');
    showQuestion();
  }

  function showQuestion() {
    answered = false;
    const currentQuestion = questions[currentQuestionIndex];
    
    const progress = (currentQuestionIndex / questions.length) * 100;
    progressBar.style.width = `${progress}%`;
    
    explanationArea.classList.add('hidden');
    optionsContainer.innerHTML = '';
    
    questionText.textContent = `Q${currentQuestionIndex + 1}. ${currentQuestion.question}`;
    
    currentQuestion.options.forEach((optionText, index) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = optionText;
      btn.onclick = () => handleAnswer(index, btn);
      optionsContainer.appendChild(btn);
    });
    
    questionArea.classList.remove('hidden');
  }

  function handleAnswer(selectedIndex, selectedBtn) {
    if (answered) return;
    answered = true;
    
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedIndex === currentQuestion.answer;
    
    const buttons = optionsContainer.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
      btn.style.pointerEvents = 'none';
      if (idx === currentQuestion.answer) {
        btn.classList.add('correct');
      } else if (idx === selectedIndex) {
        btn.classList.add('wrong');
      }
    });
    
    if (isCorrect) {
      score++;
      saveSolvedId(currentQuestion.id); // 正解したIDを保存
    }
    
    resultBadge.textContent = isCorrect ? '正解！' : '不正解...';
    resultBadge.className = `result-badge ${isCorrect ? 'correct' : 'wrong'}`;
    explanationText.textContent = currentQuestion.explanation;
    
    if (currentQuestionIndex >= questions.length - 1) {
      nextBtn.textContent = '結果を見る';
    } else {
      nextBtn.textContent = '次の問題へ';
    }
    
    explanationArea.classList.remove('hidden');
  }

  function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
      showQuestion();
    } else {
      showScore();
    }
  }

  function showScore() {
    questionArea.classList.add('hidden');
    explanationArea.classList.add('hidden');
    progressBar.style.width = '100%';
    scoreText.textContent = `${score}/${questions.length}`;
    scoreArea.classList.remove('hidden');
  }

  // イベントリスナーの登録
  nextBtn.addEventListener('click', nextQuestion);
  restartBtn.addEventListener('click', showMenu);
  startBtn.addEventListener('click', startQuiz);
  
  resetProgBtn.addEventListener('click', () => {
    if (confirm("これまでの学習記録（正解した問題の記録）をすべて消去しますか？")) {
      localStorage.removeItem('solvedQuestionIds');
      showMenu();
    }
  });

  // 出題数選択ボタンのイベント
  document.querySelectorAll('.count-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedCount = parseInt(btn.dataset.count);
      showMenu();
    });
  });

  initQuiz();
});
