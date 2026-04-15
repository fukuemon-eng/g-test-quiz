document.addEventListener('DOMContentLoaded', () => {
  const loadingEl = document.getElementById('loading');
  const questionArea = document.getElementById('question-area');
  const explanationArea = document.getElementById('explanation-area');
  const scoreArea = document.getElementById('score-area');
  
  const questionText = document.getElementById('question-text');
  const optionsContainer = document.getElementById('options-container');
  const resultBadge = document.getElementById('result-badge');
  const explanationText = document.getElementById('explanation-text');
  const nextBtn = document.getElementById('next-btn');
  const restartBtn = document.getElementById('restart-btn');
  
  const progressBar = document.getElementById('progress-bar');
  const scoreText = document.getElementById('score-text');

  let questions = [];
  let currentQuestionIndex = 0;
  let score = 0;
  let answered = false;

  async function initQuiz() {
    try {
      // JSONファイルから問題を非同期で読み込む
      const response = await fetch('questions.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const allQuestions = await response.json();
      
      // ランダムに並び替えて、上位10問を抽出
      questions = allQuestions.sort(() => 0.5 - Math.random()).slice(0, 10);
      
      loadingEl.classList.add('hidden');
      
      if(questions && questions.length > 0) {
        showQuestion();
      } else {
        questionText.textContent = "問題データが見つかりませんでした。";
        questionArea.classList.remove('hidden');
      }
    } catch (error) {
      console.error("データの読み込みに失敗しました:", error);
      loadingEl.classList.add('hidden');
      questionText.textContent = "問題の読み込みに失敗しました。サーバーが立ち上がっているか確認してください。";
      questionArea.classList.remove('hidden');
    }
  }

  function showQuestion() {
    answered = false;
    const currentQuestion = questions[currentQuestionIndex];
    
    // プログレスバー更新
    const progress = (currentQuestionIndex / questions.length) * 100;
    progressBar.style.width = `${progress}%`;
    
    // UI初期化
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
    
    // 全ボタン無効化＆正解表示
    const buttons = optionsContainer.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
      btn.style.pointerEvents = 'none'; // クリック無効化
      if (idx === currentQuestion.answer) {
        btn.classList.add('correct');
      } else if (idx === selectedIndex) {
        btn.classList.add('wrong');
      }
    });
    
    // スコア加算
    if (isCorrect) score++;
    
    // 結果バッジ設定
    resultBadge.textContent = isCorrect ? '正解！' : '不正解...';
    resultBadge.className = `result-badge ${isCorrect ? 'correct' : 'wrong'}`;
    
    // 解説テキスト設定
    explanationText.textContent = currentQuestion.explanation;
    
    // 次へボタンのテキスト変更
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

  function restartQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    scoreArea.classList.add('hidden');
    showQuestion();
  }

  nextBtn.addEventListener('click', nextQuestion);
  restartBtn.addEventListener('click', restartQuiz);

  // 初期化開始
  initQuiz();
});
