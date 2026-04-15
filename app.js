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

  // モックデータ（ファイル読み込み時のエラーをなくすため、直接JavaScript内に埋め込んでいます）
  const questions = [
    {
      "id": 1,
      "question": "次のうち、機械学習に分類されないものはどれか？",
      "options": [
        "ア. 強化学習",
        "イ. 教師あり学習",
        "ウ. ヒューリスティック探索",
        "エ. 教師なし学習"
      ],
      "answer": 2,
      "explanation": "機械学習は大きく「教師あり学習」「教師なし学習」「強化学習」の3つに分類されます。ヒューリスティック探索は古典的なAIのアプローチ（探索木など）で用いられる手法であり、一般的に機械学習の手法には含めません。"
    },
    {
      "id": 2,
      "question": "「過学習（オーバーフィッティング）」を抑制するための手法として、最も不適切なものはどれか？",
      "options": [
        "ア. データクレンジングを行う",
        "イ. 学習データを増やす",
        "ウ. ドロップアウトを使用する",
        "エ. パラメータの数を増やす"
      ],
      "answer": 3,
      "explanation": "過学習を防ぐ主な方法は、学習データの増加、正則化（L1/L2正則化やドロップアウトなど）、およびモデルの複雑さ（パラメータ数）を減らすことです。モデルのパラメータ数を増やすと、逆に訓練データに過剰に適合しやすくなり、過学習の原因となります。"
    }
  ];

  let currentQuestionIndex = 0;
  let score = 0;
  let answered = false;

  function initQuiz() {
    loadingEl.classList.add('hidden');
    if(questions.length > 0) {
      showQuestion();
    } else {
      questionText.textContent = "問題データが見つかりませんでした。";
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
