// Retro Ball - Full Game Base (HTML5 Canvas)

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const teamMenu = document.getElementById("teamMenu");
const seasonMenu = document.getElementById("seasonMenu");

const playBtn = document.getElementById("playBtn");
const teamBtn = document.getElementById("teamBtn");
const seasonBtn = document.getElementById("seasonBtn");
const backToMenu1 = document.getElementById("backToMenu1");
const backToMenu2 = document.getElementById("backToMenu2");
const seasonStatsEl = document.getElementById("seasonStats");

let gameRunning = false;
let keys = {};
let seasonStats = { games: 0, wins: 0, losses: 0 };
let playerStats = { speed: 5, throwPower: 8 };

class Player {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.width = 15;
    this.height = 15;
    this.color = color;
    this.hasBall = true;
  }

  draw() {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  move() {
    if (keys["ArrowUp"]) this.y -= playerStats.speed;
    if (keys["ArrowDown"]) this.y += playerStats.speed;
    if (keys["ArrowLeft"]) this.x -= playerStats.speed;
    if (keys["ArrowRight"]) this.x += playerStats.speed;
    this.x = Math.max(0, Math.min(canvas.width - this.width, this.x));
    this.y = Math.max(0, Math.min(canvas.height - this.height, this.y));
  }
}

class Ball {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.active = false;
  }

  draw() {
    if (!this.active) return;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "brown";
    ctx.fill();
  }

  update() {
    if (this.active) {
      this.x += this.vx;
      this.y += this.vy;
      this.vx *= 0.98;
      this.vy *= 0.98;
    }
  }
}

class Defender {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speed = 3;
  }

  draw() {
    ctx.fillStyle = "red";
    ctx.fillRect(this.x, this.y, 15, 15);
  }

  update(target) {
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0) {
      this.x += (dx / dist) * this.speed;
      this.y += (dy / dist) * this.speed;
    }
  }
}

let player = new Player(100, 200, "yellow");
let defenders = [];
let ball = new Ball(player.x, player.y);
let score = 0;

function gameLoop() {
  if (!gameRunning) return;
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

function update() {
  player.move();
  ball.update();

  if (player.hasBall && keys[" "]) {
    ball.active = true;
    ball.x = player.x + 10;
    ball.y = player.y + 10;
    ball.vx = playerStats.throwPower;
    ball.vy = (Math.random() - 0.5) * 4;
    player.hasBall = false;
  }

  defenders.forEach((def) => {
    def.update(player);
    if (
      def.x < player.x + player.width &&
      def.x + 15 > player.x &&
      def.y < player.y + player.height &&
      def.y + 15 > player.y
    ) {
      endGame(false);
    }
  });

  if (player.x > canvas.width - 50) {
    endGame(true);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#116530";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#45a29e";
  ctx.fillRect(canvas.width - 50, 0, 5, canvas.height);

  player.draw();
  ball.draw();
  defenders.forEach((d) => d.draw());

  ctx.fillStyle = "#fff";
  ctx.font = "16px Courier";
  ctx.fillText("Score: " + score, 20, 20);
  ctx.fillText("Speed: " + playerStats.speed, 20, 40);
  ctx.fillText("Throw: " + playerStats.throwPower, 20, 60);
}

playBtn.onclick = () => {
  menu.style.display = "none";
  canvas.style.display = "block";
  startGame();
};

teamBtn.onclick = () => {
  menu.style.display = "none";
  teamMenu.classList.remove("hidden");
};

seasonBtn.onclick = () => {
  menu.style.display = "none";
  seasonMenu.classList.remove("hidden");
  seasonStatsEl.innerText = `Games: ${seasonStats.games}, Wins: ${seasonStats.wins}, Losses: ${seasonStats.losses}`;
};

backToMenu1.onclick = backToMenu2.onclick = () => {
  teamMenu.classList.add("hidden");
  seasonMenu.classList.add("hidden");
  menu.style.display = "flex";
};

document.getElementById("upgradeSpeed").onclick = () => {
  playerStats.speed++;
};

document.getElementById("upgradeThrow").onclick = () => {
  playerStats.throwPower++;
};

function startGame() {
  gameRunning = true;
  player = new Player(100, 200, "yellow");
  defenders = [new Defender(600, 100), new Defender(650, 300)];
  ball = new Ball(player.x, player.y);
  player.hasBall = true;
  score = 0;
  gameLoop();
}

function endGame(win) {
  gameRunning = false;
  seasonStats.games++;
  if (win) {
    score += 7;
    seasonStats.wins++;
    alert("🏆 Touchdown! You win!");
  } else {
    seasonStats.losses++;
    alert("💀 Tackled! You lost!");
  }
  canvas.style.display = "none";
  menu.style.display = "flex";
}

window.addEventListener("keydown", (e) => (keys[e.key] = true));
window.addEventListener("keyup", (e) => (keys[e.key] = false));
