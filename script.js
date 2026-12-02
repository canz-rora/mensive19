/* =========================================================
   ✏️ EDIT BAGIAN INI SAJA UNTUK PERSONALISASI
   ========================================================= */
const CONFIG = {
  namaPacar: "Sayang",          // nama / panggilan pacar kamu
  namaKamu: "Aku",              // nama kamu
  bulanKe: 1,                   // mensive ke berapa
  judul: "Happy Mensive!",      // judul di halaman 3
  pesan: [
    "Makasih ya udah jadi bagian paling indah di hari-hariku.",
    "Walau kadang aku nyebelin, kamu tetap sabar dan nggak pergi.",
    "Semoga kita terus bareng, makin dewasa, makin kompak.",
    "Aku sayang kamu, hari ini dan seterusnya. 💖"
  ],
  // Minigame
  targetHati: 12,               // skor yang harus dicapai
  waktuGame: 25                 // detik
};
/* ========================================================= */

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const bgm = $("bgm");

/* ---------- Pindah halaman ---------- */
function goto(n) {
  document.querySelectorAll(".page").forEach((p) => p.classList.add("hidden"));
  $("p" + n).classList.remove("hidden");
  window.scrollTo(0, 0);
  if (n === 3) startLetter();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-goto]");
  if (t) goto(Number(t.dataset.goto));
});

/* ---------- Musik + Splash ---------- */
$("startBtn").addEventListener("click", () => {
  $("splash").classList.add("hidden");
  $("muteBtn").classList.remove("hidden");
  bgm.volume = 0.7;
  bgm.play().catch(() => {});
  goto(1);
});
$("muteBtn").addEventListener("click", () => {
  if (bgm.paused) { bgm.play(); $("muteBtn").textContent = "🔊"; }
  else { bgm.pause(); $("muteBtn").textContent = "🔇"; }
});

/* ---------- Hati melayang di background ---------- */
const emojis = ["💖", "💗", "💕", "💘", "✨", "🌸"];
setInterval(() => {
  const h = document.createElement("span");
  h.className = "float-heart";
  h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  h.style.left = Math.random() * 100 + "vw";
  h.style.fontSize = 14 + Math.random() * 24 + "px";
  h.style.animationDuration = 6 + Math.random() * 6 + "s";
  $("bg-hearts").appendChild(h);
  setTimeout(() => h.remove(), 12000);
}, 500);

/* =========================================================
   HALAMAN 1 — PRANK
   Tombol "Nggak" kabur-kaburan, "Sayang" makin gede.
   Habis klik "Sayang" => fake loading error => PRANK!
   ========================================================= */
$("p1-q").textContent = `${CONFIG.namaPacar}, kamu sayang aku nggak?`;
const noBtn = $("noBtn"), yesBtn = $("yesBtn");
let noTries = 0, yesScale = 1;
const noTexts = [
  "Nggak", "Yakin?", "Beneran?", "Coba pikir lagi 🥺", "Jangan gitu dong",
  "Aku nangis nih 😭", "Tombolnya capek kejar-kejaran", "Pencet yang satunya aja 👉"
];

function dodge(e) {
  e.preventDefault();
  noTries++;
  noBtn.textContent = noTexts[Math.min(noTries, noTexts.length - 1)];
  yesScale = Math.min(yesScale + 0.18, 2.4);
  yesBtn.style.transform = `scale(${yesScale})`;
  noBtn.style.position = "fixed";
  const maxX = window.innerWidth - noBtn.offsetWidth - 10;
  const maxY = window.innerHeight - noBtn.offsetHeight - 10;
  noBtn.style.left = Math.max(10, Math.random() * maxX) + "px";
  noBtn.style.top = Math.max(10, Math.random() * maxY) + "px";
  $("p1-hint").textContent = noTries > 3 ? "Tombolnya licin, ya? 😝" : "";
}
noBtn.addEventListener("mouseenter", dodge);
noBtn.addEventListener("touchstart", dodge, { passive: false });
noBtn.addEventListener("click", dodge);

yesBtn.addEventListener("click", async () => {
  $("p1-btns").classList.add("hidden");
  noBtn.classList.add("hidden");
  $("p1-hint").classList.add("hidden");
  $("p1-title").textContent = "Oke, memproses jawaban kamu...";
  $("p1-q").classList.add("hidden");
  $("fake").classList.remove("hidden");

  const text = $("fake-text"), fill = $("bar-fill"), pct = $("fake-pct");
  for (let i = 0; i <= 99; i += 3) {
    fill.style.width = i + "%";
    pct.textContent = i + "%";
    if (i === 30) text.textContent = "Mengunduh seluruh rasa sayang...";
    if (i === 60) text.textContent = "Mengecek kadar bucin...";
    if (i === 90) text.textContent = "Hampir selesai...";
    await sleep(70);
  }
  fill.style.width = "99%"; pct.textContent = "99%";
  await sleep(900);
  fill.classList.add("err");
  text.textContent = "⚠️ ERROR 404: Kadar sayang terlalu besar, sistem meledak!";
  pct.textContent = "💥💥💥";
  document.body.style.animation = "none";
  await sleep(1800);
  $("fake").classList.add("hidden");
  $("p1-title").classList.add("hidden");
  $("prank-done").classList.remove("hidden");
  burst(80);
});

/* =========================================================
   HALAMAN 2 — MINIGAME TANGKAP HATI
   ========================================================= */
$("target").textContent = CONFIG.targetHati;
let score = 0, timeLeft = CONFIG.waktuGame, spawner, ticker, playing = false;

function endGame(win) {
  playing = false;
  clearInterval(spawner); clearInterval(ticker);
  $("arena").innerHTML = "";
  $("game-end").classList.remove("hidden");
  $("startGame").classList.add("hidden");
  if (win) {
    $("end-title").textContent = `Yeay! Kamu dapet ${score} hati 🎉`;
    $("nextBtn").classList.remove("hidden");
    $("retryBtn").classList.add("hidden");
    burst(100);
  } else {
    $("end-title").textContent = `Skor ${score}. Kurang dikit lagi! 💪`;
    $("retryBtn").classList.remove("hidden");
    $("nextBtn").classList.add("hidden");
  }
}

function spawn() {
  if (!playing) return;
  const arena = $("arena");
  const el = document.createElement("span");
  const bad = Math.random() < 0.22;
  el.className = "faller";
  el.textContent = bad ? "💔" : "❤️";
  el.style.left = Math.random() * (arena.clientWidth - 50) + "px";
  el.style.animationDuration = 2.2 + Math.random() * 1.8 + "s";
  const hit = (e) => {
    e.preventDefault();
    if (!playing || el.classList.contains("pop")) return;
    score += bad ? -1 : 1;
    if (score < 0) score = 0;
    $("score").textContent = score;
    el.classList.add("pop");
    setTimeout(() => el.remove(), 300);
    if (score >= CONFIG.targetHati) endGame(true);
  };
  el.addEventListener("pointerdown", hit);
  el.addEventListener("animationend", () => el.remove());
  arena.appendChild(el);
}

function startGame() {
  score = 0; timeLeft = CONFIG.waktuGame; playing = true;
  $("score").textContent = 0; $("time").textContent = timeLeft;
  $("game-end").classList.add("hidden");
  $("startGame").classList.add("hidden");
  spawner = setInterval(spawn, 550);
  ticker = setInterval(() => {
    timeLeft--;
    $("time").textContent = timeLeft;
    if (timeLeft <= 0) endGame(score >= CONFIG.targetHati);
  }, 1000);
}
$("startGame").addEventListener("click", startGame);
$("retryBtn").addEventListener("click", startGame);

/* =========================================================
   HALAMAN 3 — UCAPAN (typing + confetti + hati)
   ========================================================= */
let letterRunning = false;
async function typeInto(el, text, speed = 55) {
  el.classList.add("cursor");
  el.textContent = "";
  for (const ch of text) { el.textContent += ch; await sleep(speed); }
  el.classList.remove("cursor");
}

async function startLetter() {
  if (letterRunning) return;
  letterRunning = true;
  $("p3-title").textContent = "";
  $("p3-text").innerHTML = "";
  $("p3-end").classList.add("hidden");
  burst(120);

  await typeInto($("p3-title"), `${CONFIG.judul} ${CONFIG.bulanKe} Bulan 💞`, 70);
  await sleep(500);
  const hi = document.createElement("p");
  hi.textContent = `Untuk ${CONFIG.namaPacar} tersayang,`;
  hi.style.fontWeight = "700";
  $("p3-text").appendChild(hi);
  await sleep(1200);

  for (const line of CONFIG.pesan) {
    const p = document.createElement("p");
    p.textContent = line;
    $("p3-text").appendChild(p);
    burst(25);
    await sleep(2600);
  }
  $("p3-sign").textContent = `Dari yang selalu sayang kamu, ${CONFIG.namaKamu} 💌`;
  $("p3-end").classList.remove("hidden");
  burst(150);
  letterRunning = false;
}
$("againBtn").addEventListener("click", () => { burst(200); });

/* ---------- Confetti / hujan hati (canvas) ---------- */
const cv = $("confetti"), ctx = cv.getContext("2d");
function resize() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener("resize", resize); resize();
let parts = [];
const sym = ["💖", "💗", "💕", "🎉", "✨", "🌸", "💘"];

function burst(n = 60) {
  for (let i = 0; i < n; i++) {
    parts.push({
      x: Math.random() * cv.width, y: -20 - Math.random() * 200,
      vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4,
      s: 16 + Math.random() * 20, r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.1, t: sym[Math.floor(Math.random() * sym.length)]
    });
  }
}
(function loop() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.y < cv.height + 40);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.r += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.font = p.s + "px serif";
    ctx.fillText(p.t, 0, 0);
    ctx.restore();
  }
  requestAnimationFrame(loop);
})();
