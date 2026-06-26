const titleScreen = document.getElementById("titleScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

const titleImage = document.getElementById("titleImage");
const startBtn = document.getElementById("startBtn");
const backTitleBtn = document.getElementById("backTitleBtn");

const timeText = document.getElementById("timeText");
const scoreText = document.getElementById("scoreText");
const messageText = document.getElementById("messageText");
const playArea = document.getElementById("playArea");
const edamame = document.getElementById("edamame");
const goldText = document.getElementById("goldText");
const bgm = document.getElementById("bgm");

const resultImage = document.getElementById("resultImage");
const finalScore = document.getElementById("finalScore");

const resultButtons = document.getElementById("resultButtons");
const shareBtn = document.getElementById("shareBtn");
const registerBtn = document.getElementById("registerBtn");
const retryBtn = document.getElementById("retryBtn");
const homeBtn = document.getElementById("homeBtn");

const GAME_ID = "game37";
const GAME_TITLE = "無限えだまめ";
const HOME_URL = "https://afoolhippo.github.io/home/?skipTitle=1";

const SUPABASE_URL = "https://gmncxnybsovlallxgnkd.supabase.co";
const SUPABASE_ANON_KEY =
  "sb_publishable_ly3h5OhL8HDSHhYdmJq_Fw_9pG3mhla";

const kabaDb = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

const GAME_SECONDS = 10;
const GOLD_RATE = 0.05;
const NORMAL_POINT = 1;
const GOLD_POINT = 10;

let score = 0;
let timeLeft = GAME_SECONDS;
let playing = false;
let timerId = null;
let finishLock = false;
let scoreRegistered = false;
let lastRankTitle = "えだまめビギナー";

function showScreen(targetScreen) {
  [titleScreen, gameScreen, resultScreen].forEach((screen) => {
    screen.classList.remove("active");
  });

  targetScreen.classList.add("active");
}

function vibrate(ms) {
  if ("vibrate" in navigator) {
    navigator.vibrate(ms);
  }
}

function playBgm() {
  if (!bgm) return;

  bgm.currentTime = 0;
  bgm.play().catch(() => {});
}

function stopBgm() {
  if (!bgm) return;

  bgm.pause();
  bgm.currentTime = 0;
}

function resetGame() {
  score = 0;
  timeLeft = GAME_SECONDS;
  playing = false;
  finishLock = false;
  scoreRegistered = false;
  lastRankTitle = "えだまめビギナー";

  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }

  timeText.textContent = GAME_SECONDS;
  scoreText.textContent = "0";
  timeText.classList.remove("danger");

  messageText.textContent = "とにかくタップせよ！";

  resultButtons.classList.add("hidden");

  registerBtn.disabled = false;
  registerBtn.textContent = "記録を登録";

  document.querySelectorAll(".bean").forEach((bean) => {
    bean.remove();
  });

  edamame.classList.remove("tap");
}

function startGame() {
  resetGame();
  showScreen(gameScreen);

  playing = true;
  messageText.textContent = "とにかくタップせよ！";

  playBgm();

  timerId = setInterval(() => {
    timeLeft -= 1;
    timeText.textContent = timeLeft;

    if (timeLeft <= 3) {
      timeText.classList.add("danger");
    }

    if (timeLeft <= 0) {
      finishGame();
    }
  }, 1000);
}

function finishGame() {
  if (finishLock) return;

  finishLock = true;
  playing = false;

  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }

  stopBgm();

  timeText.textContent = "0";
  messageText.textContent = "おしまい！";

  vibrate(120);

  setTimeout(() => {
    showResult();
  }, 800);
}

function tapEdamame() {
  if (!playing) return;

  const isGold = Math.random() < GOLD_RATE;
  const point = isGold ? GOLD_POINT : NORMAL_POINT;

  score += point;
  scoreText.textContent = score;

  popEdamame();

  if (isGold) {
    vibrate(60);
    showGoldText();
    createBean(true);
  } else {
    vibrate(20);
    createBean(false);
  }
}

function popEdamame() {
  edamame.classList.remove("tap");
  void edamame.offsetWidth;
  edamame.classList.add("tap");

  setTimeout(() => {
    edamame.classList.remove("tap");
  }, 70);
}

function createBean(isGold) {
  const bean = document.createElement("div");
  bean.className = "bean";
  bean.textContent = isGold ? "🟡✨️" : "🟢";

  const playRect = playArea.getBoundingClientRect();
  const edaRect = edamame.getBoundingClientRect();

  const startX = edaRect.left - playRect.left + edaRect.width * 0.34;
  const startY = edaRect.top - playRect.top + edaRect.height * 0.32;

  bean.style.left = `${startX}px`;
  bean.style.top = `${startY}px`;

  const flyX = -95 - Math.random() * 65;
  const flyY = -65 - Math.random() * 55;
  const rotate = -30 + Math.random() * 60;

  bean.style.setProperty("--fly-x", `${flyX}px`);
  bean.style.setProperty("--fly-y", `${flyY}px`);
  bean.style.setProperty("--bean-rotate", `${rotate}deg`);

  playArea.appendChild(bean);

  setTimeout(() => {
    bean.remove();
  }, 650);
}

function showGoldText() {
  goldText.classList.remove("show");
  void goldText.offsetWidth;
  goldText.classList.add("show");
}

function getRank(value) {
  if (value >= 300) {
    return {
      title: "えだまめレジェンド",
      image: "result_high.png"
    };
  }

  if (value >= 150) {
    return {
      title: "えだまめマスター",
      image: "result_mid.png"
    };
  }

  return {
    title: "えだまめビギナー",
    image: "result_low.png"
  };
}

function showResult() {
  const result = getRank(score);

  lastRankTitle = result.title;

  resultImage.src = result.image;
  resultImage.alt = result.title;
  finalScore.textContent = score;

  showScreen(resultScreen);
  showResultButtonsLater();
}

function showResultButtonsLater() {
  resultButtons.classList.add("hidden");

  setTimeout(() => {
    resultButtons.classList.remove("hidden");
  }, 1500);
}

function shareResult() {
  const text =
`🫛✨🫛✨🫛

枝豆を${score}粒プチプチ！

${lastRankTitle}

無料ブラウザゲーム
「無限えだまめ」

https://afoolhippo.github.io/game37/

#無限えだまめ
#カバゲーセン`;

  const shareUrl =
    "https://twitter.com/intent/tweet?text=" +
    encodeURIComponent(text);

  window.open(shareUrl, "_blank");
}

async function registerScore() {
  if (scoreRegistered) {
    alert("この記録は登録済みです");
    return;
  }

  const nickname = prompt(
    "ニックネームを入力してね",
    "匿名カバ"
  );

  if (!nickname) return;

  registerBtn.disabled = true;
  registerBtn.textContent = "登録中...";

  const { error } = await kabaDb
    .from("kaba_scores")
    .insert({
      game_id: GAME_ID,
      game_title: GAME_TITLE,
      nickname: nickname,
      rank_title: lastRankTitle,
      score: score
    });

  if (error) {
    console.error(error);
    registerBtn.disabled = false;
    registerBtn.textContent = "記録を登録";
    alert("登録に失敗しました");
    return;
  }

  scoreRegistered = true;
  registerBtn.textContent = "登録済み";
  alert("記録を登録しました！");
}

function backToTitle() {
  stopBgm();
  resetGame();
  showScreen(titleScreen);
}

function goHome() {
  stopBgm();
  window.location.href = HOME_URL;
}

titleImage.addEventListener("click", startGame);
startBtn.addEventListener("click", startGame);
backTitleBtn.addEventListener("click", backToTitle);

edamame.addEventListener("click", tapEdamame);

edamame.addEventListener(
  "touchstart",
  (event) => {
    event.preventDefault();
    tapEdamame();
  },
  { passive: false }
);

shareBtn.addEventListener("click", shareResult);
registerBtn.addEventListener("click", registerScore);
retryBtn.addEventListener("click", backToTitle);
homeBtn.addEventListener("click", goHome);

resetGame();
showScreen(titleScreen);