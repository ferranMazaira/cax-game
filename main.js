const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const panel = document.getElementById("panel");
const hud = document.getElementById("hud");
const livesEl = document.getElementById("lives");
const bossHpEl = document.getElementById("bossHp");
const keyStateEl = document.getElementById("keyState");
const hintEl = document.getElementById("hint");

const laietaImg = new Image();
laietaImg.src = "./assets/laieta.webp";

const characters = [
  { id: "personatge-1", name: "Carles", trait: "El mes rapid", image: "./assets/characters/personatge-1.jpeg" },
  { id: "personatge-2", name: "Xavi", trait: "El mes agil", image: "./assets/characters/personatge-2.jpeg" },
  { id: "personatge-3", name: "Alba", trait: "La mes forta", image: "./assets/characters/personatge-3.jpeg" }
].map((character) => {
  const imageEl = new Image();
  imageEl.src = character.image;
  return { ...character, imageEl };
});

const keys = new Set();
let lastTime = performance.now();
let state = "story";
let titleStartedAt = 0;
let selectedCharacter = null;
let balls = [];
let cars = [];
let dogs = [];
let dogBullets = [];
let lastDogShotAt = 0;
let spawnTimer = 0;
let gameMessage = "";
let messageTimer = 0;
let dogKills = 0;
let hasPotion = false;
let hasFlag = false;
let robotProjectiles = [];
let forestClues = [];
let forestShadows = [];
let caveRocks = [];
let crystal = { x: 0, y: 0, picked: false };
let labTerminals = [];
let labLasers = [];
let mountainRelics = [];
let mountainBoulders = [];
let castleSwitches = [];
let castleGuards = [];
let swampLilies = [];
let swampBubbles = [];
let metroCards = [];
let metroTrains = [];
let potionDoorOpens = 0;

const player = {
  x: 150,
  y: 520,
  w: 38,
  h: 58,
  speed: 270,
  lives: 5,
  invulnerable: 0,
  hasKey: false
};

const boss = {
  x: 720,
  y: 520,
  w: 96,
  h: 120,
  hp: 12,
  maxHp: 12,
  alive: true,
  dir: 1
};

const robot = {
  x: 850,
  y: 520,
  w: 80,
  h: 120,
  hp: 24,
  maxHp: 24,
  alive: true
};

const keyItem = { x: 0, y: 0, visible: false, picked: false };
const potion = { x: 0, y: 0, visible: false, picked: false };
const flag = { x: 0, y: 0, picked: false };
const rocket = { x: 0, y: 0, w: 70, h: 130 };
const door = { x: 0, y: 0, w: 70, h: 120, open: false };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  door.x = window.innerWidth - 110;
  door.y = window.innerHeight - 178;
  rocket.x = window.innerWidth - 130;
  rocket.y = window.innerHeight - 165;
}

window.addEventListener("resize", resize);
resize();

function showStory() {
  state = "story";
  hud.hidden = true;
  overlay.classList.remove("hidden");
  panel.innerHTML = `
    <h1>El rescat de Bimba</h1>
    <p>La Bimba, un caniche toy petitona, ha desaparegut. Algu l'ha raptat i ha deixat un rastre de pistes per tota la ciutat.</p>
    <p>La primera pista porta a la pista de padel del Laieta. Per arribar fins a la Bimba hauras d'obrir portes, creuar carrers, trobar una pocio magica, escapar d'un bosc ple d'obstacles, passar una cova, activar un laboratori, pujar una muntanya, entrar al castell del segrestador, travessar un panta toxic, baixar al metro secret i arribar fins a la Lluna.</p>
    <div class="actions">
      <button id="startSelect">Escollir personatge</button>
    </div>
  `;
  document.getElementById("startSelect").addEventListener("click", showCharacterSelect);
}

function showCharacterSelect() {
  state = "select";
  const characterButtons = characters
    .map(
      (character) => `
        <button class="character" data-character="${character.id}">
          <img src="${character.image}" alt="${character.name}" />
          <strong>${character.name}</strong>
          <span>${character.trait}</span>
        </button>
      `
    )
    .join("");
  panel.innerHTML = `
    <h2>Escull personatge</h2>
    <p>Tria qui comenca la missio. Despres podrem canviar els noms quan m'enviis els tres personatges definitius.</p>
    <div class="characters">
      ${characterButtons}
    </div>
  `;
  for (const button of panel.querySelectorAll(".character")) {
    button.addEventListener("click", () => startTimedTitle("laietaTitle", "LAIETA", button.dataset.character));
  }
}

function startTimedTitle(nextState, title, character = selectedCharacter) {
  selectedCharacter = character;
  state = nextState;
  titleStartedAt = performance.now();
  overlay.classList.add("hidden");
  hud.hidden = true;
  if (nextState === "laietaTitle") resetLaieta();
  if (nextState === "outsideTitle") resetOutside();
  if (nextState === "houseTitle") resetHouse();
  if (nextState === "dogTitle") resetDogPark();
  if (nextState === "forestTitle") resetForest();
  if (nextState === "caveTitle") resetCave();
  if (nextState === "labTitle") resetLab();
  if (nextState === "mountainTitle") resetMountain();
  if (nextState === "castleTitle") resetCastle();
  if (nextState === "swampTitle") resetSwamp();
  if (nextState === "metroTitle") resetMetro();
  if (nextState === "moonTitle") resetMoon();
  stateTitle.text = title;
}

const stateTitle = { text: "" };

function showOverlay(title, body, button, action) {
  hud.hidden = true;
  overlay.classList.remove("hidden");
  panel.innerHTML = `
    <h2>${title}</h2>
    <p>${body}</p>
    <div class="actions">
      <button id="continueButton">${button}</button>
    </div>
  `;
  document.getElementById("continueButton").addEventListener("click", action);
}

function resetPlayer(x = 130, y = window.innerHeight - 72) {
  player.x = x;
  player.y = y;
  player.invulnerable = 1.2;
}

function resetLaieta() {
  const courtTop = window.innerHeight * 0.66 + 18;
  resetPlayer(120, Math.min(window.innerHeight - 70, courtTop + 115));
  player.lives = 5;
  player.hasKey = false;
  boss.x = window.innerWidth * 0.72;
  boss.y = Math.min(window.innerHeight - 72, courtTop + 118);
  boss.maxHp = 16;
  boss.hp = boss.maxHp;
  boss.alive = true;
  boss.dir = 1;
  keyItem.visible = false;
  keyItem.picked = false;
  door.open = false;
  balls = [];
  spawnTimer = 1.6;
  updateHud("Laieta", "Esquiva pilotes. Apropa't a Laieta i prem D per pegar.");
}

function resetOutside() {
  resetPlayer(80, window.innerHeight - 95);
  player.hasKey = false;
  keyItem.visible = false;
  keyItem.picked = false;
  cars = makeCars();
  updateHud("Carrer", "Creua el carrer sense que t'atropellin els cotxes.");
}

function resetHouse() {
  resetPlayer(90, window.innerHeight - 88);
  player.hasKey = false;
  hasPotion = false;
  const potionDoor = houseDoors().find((houseDoor) => houseDoor.id === "potion");
  potion.x = potionDoor.x + potionDoor.w / 2;
  potion.y = potionDoor.y + 64;
  potion.visible = false;
  potion.picked = false;
  potionDoorOpens = 0;
  updateHud("Casa", "La pocio esta protegida. Obre 3 portes correctes amb D.");
}

function resetDogPark() {
  resetPlayer(110, window.innerHeight - 90);
  dogs = [];
  dogBullets = [];
  dogKills = 0;
  lastDogShotAt = 0;
  spawnTimer = 0.8;
  updateHud("Gossos 0/10", "Parc de gossos: dispara amb D. La pistola recarrega 1 segon.");
}

function resetForest() {
  resetPlayer(90, window.innerHeight - 95);
  forestClues = [
    { x: window.innerWidth * 0.2, y: window.innerHeight * 0.42, picked: false },
    { x: window.innerWidth * 0.55, y: window.innerHeight * 0.7, picked: false },
    { x: window.innerWidth * 0.82, y: window.innerHeight * 0.36, picked: false },
    { x: window.innerWidth * 0.36, y: window.innerHeight * 0.78, picked: false },
    { x: window.innerWidth * 0.7, y: window.innerHeight * 0.28, picked: false }
  ];
  forestShadows = [
    { x: window.innerWidth * 0.35, y: window.innerHeight * 0.58, r: 26, vx: 110, vy: 70 },
    { x: window.innerWidth * 0.68, y: window.innerHeight * 0.5, r: 30, vx: -130, vy: 85 },
    { x: window.innerWidth * 0.48, y: window.innerHeight * 0.38, r: 22, vx: 150, vy: -95 },
    { x: window.innerWidth * 0.78, y: window.innerHeight * 0.72, r: 25, vx: -115, vy: -120 }
  ];
  updateHud("Pistes 0/5", "Bosc de pistes: agafa 5 pistes amb D i evita ombres, troncs i espines.");
}

function resetCave() {
  resetPlayer(90, window.innerHeight - 92);
  caveRocks = [];
  crystal.x = window.innerWidth - 120;
  crystal.y = window.innerHeight - 105;
  crystal.picked = false;
  spawnTimer = 0.45;
  updateHud("Cristall", "Cova secreta: esquiva roques i agafa el cristall amb D.");
}

function resetLab() {
  resetPlayer(80, window.innerHeight - 90);
  labTerminals = [
    { x: window.innerWidth * 0.22, y: window.innerHeight * 0.32, active: false },
    { x: window.innerWidth * 0.52, y: window.innerHeight * 0.68, active: false },
    { x: window.innerWidth * 0.8, y: window.innerHeight * 0.36, active: false },
    { x: window.innerWidth * 0.34, y: window.innerHeight * 0.77, active: false },
    { x: window.innerWidth * 0.68, y: window.innerHeight * 0.24, active: false }
  ];
  labLasers = [
    { x: window.innerWidth * 0.35, y: 130, w: 18, h: window.innerHeight - 210, vx: 120 },
    { x: window.innerWidth * 0.65, y: 130, w: 18, h: window.innerHeight - 210, vx: -150 },
    { x: window.innerWidth * 0.5, y: 170, w: 18, h: window.innerHeight - 260, vx: 180 }
  ];
  updateHud("Terminals 0/5", "Laboratori: activa 5 terminals amb D sense tocar els lasers.");
}

function resetMountain() {
  resetPlayer(80, window.innerHeight - 92);
  mountainRelics = [
    { x: window.innerWidth * 0.18, y: window.innerHeight * 0.42, picked: false },
    { x: window.innerWidth * 0.38, y: window.innerHeight * 0.64, picked: false },
    { x: window.innerWidth * 0.58, y: window.innerHeight * 0.38, picked: false },
    { x: window.innerWidth * 0.78, y: window.innerHeight * 0.7, picked: false }
  ];
  mountainBoulders = [];
  spawnTimer = 0.55;
  updateHud("Reliquies 0/4", "Muntanya del Vent: agafa 4 reliquies i esquiva pedres.");
}

function resetCastle() {
  resetPlayer(80, window.innerHeight - 90);
  castleSwitches = [
    { x: window.innerWidth * 0.2, y: window.innerHeight * 0.28, active: false },
    { x: window.innerWidth * 0.48, y: window.innerHeight * 0.72, active: false },
    { x: window.innerWidth * 0.78, y: window.innerHeight * 0.32, active: false },
    { x: window.innerWidth * 0.7, y: window.innerHeight * 0.76, active: false }
  ];
  castleGuards = [
    { x: window.innerWidth * 0.36, y: window.innerHeight * 0.5, r: 24, vx: 120, vy: 90 },
    { x: window.innerWidth * 0.62, y: window.innerHeight * 0.48, r: 24, vx: -135, vy: 110 }
  ];
  updateHud("Palancas 0/4", "Castell: activa 4 palancas amb D i evita els guardians.");
}

function resetSwamp() {
  resetPlayer(80, window.innerHeight - 92);
  swampLilies = [
    { x: window.innerWidth * 0.18, y: window.innerHeight * 0.42, picked: false },
    { x: window.innerWidth * 0.42, y: window.innerHeight * 0.72, picked: false },
    { x: window.innerWidth * 0.66, y: window.innerHeight * 0.38, picked: false },
    { x: window.innerWidth * 0.84, y: window.innerHeight * 0.68, picked: false }
  ];
  swampBubbles = [
    { x: window.innerWidth * 0.28, y: window.innerHeight * 0.55, r: 22, vx: 125, vy: 70 },
    { x: window.innerWidth * 0.58, y: window.innerHeight * 0.52, r: 26, vx: -150, vy: 80 },
    { x: window.innerWidth * 0.76, y: window.innerHeight * 0.36, r: 20, vx: 95, vy: 120 }
  ];
  updateHud("Nenufars 0/4", "Panta toxic: agafa 4 nenufars amb D i evita bombolles.");
}

function resetMetro() {
  resetPlayer(80, window.innerHeight - 92);
  metroCards = [
    { x: window.innerWidth * 0.2, y: window.innerHeight * 0.3, picked: false },
    { x: window.innerWidth * 0.48, y: window.innerHeight * 0.63, picked: false },
    { x: window.innerWidth * 0.76, y: window.innerHeight * 0.38, picked: false }
  ];
  metroTrains = [
    { x: -240, y: window.innerHeight * 0.46, w: 240, h: 48, vx: 360 },
    { x: window.innerWidth + 120, y: window.innerHeight * 0.68, w: 260, h: 48, vx: -420 }
  ];
  updateHud("Bitllets 0/3", "Metro secret: agafa 3 bitllets amb D i esquiva trens.");
}

function resetMoon() {
  resetPlayer(120, window.innerHeight - 95);
  hasFlag = false;
  robot.x = window.innerWidth - 230;
  robot.y = window.innerHeight - 88;
  robot.hp = robot.maxHp;
  robot.alive = true;
  flag.x = 170;
  flag.y = window.innerHeight - 135;
  flag.picked = false;
  robotProjectiles = [];
  spawnTimer = 1.1;
  updateHud("Robot", "Agafa la bandera dels EEUU amb D i ataca el robot des de mes lluny.");
}

function updateHud(enemyText = bossHpEl.textContent, hint = hintEl.textContent) {
  livesEl.textContent = player.lives;
  bossHpEl.textContent = enemyText;
  keyStateEl.textContent = player.hasKey ? "Si" : "No";
  hintEl.textContent = hint;
}

function currentCharacter() {
  return characters.find((character) => character.id === selectedCharacter) || characters[0];
}

function drawSceneTitle(title, subtitle = "") {
  ctx.fillStyle = "rgba(5, 12, 10, 0.55)";
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.fillStyle = "#ffe86f";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${Math.max(58, window.innerWidth * 0.1)}px Trebuchet MS, Arial`;
  ctx.fillText(title, window.innerWidth / 2, window.innerHeight / 2);
  if (subtitle) {
    ctx.font = "800 20px Trebuchet MS, Arial";
    ctx.fillStyle = "#f7fbf7";
    ctx.fillText(subtitle, window.innerWidth / 2, window.innerHeight / 2 + 80);
  }
}

function drawPadelCourt() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const groundY = h * 0.66;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#7cc8e8");
  gradient.addColorStop(0.42, "#d8f1ff");
  gradient.addColorStop(0.43, "#23413a");
  gradient.addColorStop(1, "#2d6f63");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
  ctx.lineWidth = 4;
  ctx.strokeRect(w * 0.08, groundY + 18, w * 0.84, h * 0.26);
  ctx.beginPath();
  ctx.moveTo(w * 0.5, groundY + 18);
  ctx.lineTo(w * 0.5, groundY + h * 0.26 + 18);
  ctx.moveTo(w * 0.08, groundY + h * 0.13 + 18);
  ctx.lineTo(w * 0.92, groundY + h * 0.13 + 18);
  ctx.stroke();
  ctx.fillStyle = "rgba(13, 24, 22, 0.38)";
  ctx.fillRect(0, groundY - 18, w, 36);
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, groundY - 18);
    ctx.lineTo(x + 28, groundY + 18);
    ctx.stroke();
  }
}

function drawPark() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#91cfe4";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#4d9f67";
  ctx.fillRect(0, h * 0.52, w, h * 0.48);
  ctx.fillStyle = "#2d704b";
  for (let x = 40; x < w; x += 160) {
    ctx.fillRect(x, h * 0.48, 18, 70);
    ctx.beginPath();
    ctx.arc(x + 9, h * 0.45, 42, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRoad() {
  drawPark();
  const h = window.innerHeight;
  ctx.fillStyle = "#33383f";
  ctx.fillRect(0, h * 0.18, window.innerWidth, h * 0.66);
  ctx.strokeStyle = "#ffe86f";
  ctx.setLineDash([32, 28]);
  ctx.lineWidth = 5;
  for (let y = h * 0.27; y <= h * 0.75; y += h * 0.096) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(window.innerWidth, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = "#f1ead7";
  ctx.fillRect(0, h * 0.12, window.innerWidth, 22);
  ctx.fillRect(0, h * 0.86, window.innerWidth, 22);
}

function drawHouse() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#8fc7d9";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#e0c89f";
  ctx.fillRect(80, 90, w - 160, h - 145);
  ctx.strokeStyle = "#6b4331";
  ctx.lineWidth = 8;
  ctx.strokeRect(80, 90, w - 160, h - 145);
  ctx.fillStyle = "#b5865c";
  const doors = houseDoors();
  for (const d of doors) {
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = "#ffe86f";
    ctx.beginPath();
    ctx.arc(d.x + d.w - 14, d.y + d.h / 2, 5, 0, Math.PI * 2);
    ctx.fill();
    if (d.id === "potion" && !potion.picked) {
      drawPotion(d.x + d.w / 2, d.y + 64);
    }
    ctx.fillStyle = "#b5865c";
  }
}

function drawDogPark() {
  drawPark();
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillRect(0, window.innerHeight * 0.5, window.innerWidth, 18);
  for (let x = 0; x < window.innerWidth; x += 32) {
    ctx.fillStyle = "#d8c49a";
    ctx.fillRect(x, window.innerHeight * 0.5 - 36, 8, 54);
  }
}

function drawMoon() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#070914";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#f7fbf7";
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 97) % w;
    const y = (i * 53) % (h * 0.68);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = "#b8b8b8";
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
  ctx.fillStyle = "rgba(60,60,70,0.35)";
  for (let x = 80; x < w; x += 210) {
    ctx.beginPath();
    ctx.ellipse(x, h * 0.82, 42, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawForest() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#0e3329";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#1f724d";
  ctx.fillRect(0, h * 0.48, w, h * 0.52);
  for (let x = 30; x < w; x += 95) {
    ctx.fillStyle = "#3a2718";
    ctx.fillRect(x, h * 0.3, 16, h * 0.34);
    ctx.fillStyle = "#17583d";
    ctx.beginPath();
    ctx.arc(x + 8, h * 0.28, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const clue of forestClues) {
    if (clue.picked) continue;
    ctx.fillStyle = "#ffe86f";
    ctx.beginPath();
    ctx.moveTo(clue.x, clue.y - 18);
    ctx.lineTo(clue.x + 17, clue.y + 14);
    ctx.lineTo(clue.x - 17, clue.y + 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#6b4331";
  for (const obstacle of forestObstacles()) {
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
  }
  ctx.fillStyle = "#ff5d73";
  for (const thorn of forestThorns()) {
    ctx.beginPath();
    ctx.moveTo(thorn.x, thorn.y + thorn.h);
    ctx.lineTo(thorn.x + thorn.w / 2, thorn.y);
    ctx.lineTo(thorn.x + thorn.w, thorn.y + thorn.h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "rgba(5, 12, 10, 0.68)";
  for (const shadow of forestShadows) {
    ctx.beginPath();
    ctx.arc(shadow.x, shadow.y, shadow.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSwamp() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#18372f";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#285d52";
  ctx.fillRect(0, h * 0.28, w, h * 0.72);
  ctx.fillStyle = "#1d493f";
  for (let x = 0; x < w; x += 140) {
    ctx.beginPath();
    ctx.ellipse(x + 60, h * 0.55, 70, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const lily of swampLilies) {
    if (lily.picked) continue;
    ctx.fillStyle = "#91f0d6";
    ctx.beginPath();
    ctx.ellipse(lily.x, lily.y, 24, 13, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe86f";
    ctx.beginPath();
    ctx.arc(lily.x + 5, lily.y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(176, 115, 255, 0.72)";
  for (const bubble of swampBubbles) {
    ctx.beginPath();
    ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMetro() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#151a22";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#2c333d";
  ctx.fillRect(0, h * 0.32, w, h * 0.52);
  ctx.fillStyle = "#10141a";
  ctx.fillRect(0, h * 0.44, w, 18);
  ctx.fillRect(0, h * 0.66, w, 18);
  ctx.fillStyle = "#f7fbf7";
  for (let x = 0; x < w; x += 42) {
    ctx.fillRect(x, h * 0.44, 24, 4);
    ctx.fillRect(x, h * 0.66, 24, 4);
  }
  for (const card of metroCards) {
    if (card.picked) continue;
    ctx.fillStyle = "#ffe86f";
    ctx.fillRect(card.x - 18, card.y - 12, 36, 24);
    ctx.fillStyle = "#10201c";
    ctx.fillRect(card.x - 10, card.y - 4, 20, 4);
  }
  for (const train of metroTrains) {
    ctx.fillStyle = "#ff5d73";
    ctx.fillRect(train.x, train.y, train.w, train.h);
    ctx.fillStyle = "#f7fbf7";
    for (let x = train.x + 18; x < train.x + train.w - 20; x += 44) {
      ctx.fillRect(x, train.y + 10, 28, 16);
    }
  }
}

function drawCave() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#171821";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#2c2d3a";
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.fillStyle = "#3b3c4b";
  for (let x = 0; x < w; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 60, 95);
    ctx.lineTo(x + 120, 0);
    ctx.fill();
  }
  ctx.fillStyle = "#91f0d6";
  ctx.beginPath();
  ctx.moveTo(crystal.x, crystal.y - 36);
  ctx.lineTo(crystal.x + 22, crystal.y - 4);
  ctx.lineTo(crystal.x, crystal.y + 28);
  ctx.lineTo(crystal.x - 22, crystal.y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8f919d";
  for (const rock of caveRocks) {
    ctx.beginPath();
    ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLab() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#14232a";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#243947";
  ctx.fillRect(0, h * 0.58, w, h * 0.42);
  ctx.strokeStyle = "rgba(145,240,214,0.28)";
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, h * 0.58);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (const terminal of labTerminals) {
    ctx.fillStyle = terminal.active ? "#91f0d6" : "#ffe86f";
    ctx.fillRect(terminal.x - 28, terminal.y - 38, 56, 76);
    ctx.fillStyle = "#10201c";
    ctx.fillRect(terminal.x - 18, terminal.y - 24, 36, 24);
  }
  ctx.fillStyle = "rgba(255, 93, 115, 0.78)";
  for (const laser of labLasers) {
    ctx.fillRect(laser.x, laser.y, laser.w, laser.h);
  }
}

function drawMountain() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#8fc7d9";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#6b7f72";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(w * 0.22, h * 0.36);
  ctx.lineTo(w * 0.42, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#59655e";
  ctx.beginPath();
  ctx.moveTo(w * 0.28, h);
  ctx.lineTo(w * 0.56, h * 0.24);
  ctx.lineTo(w * 0.9, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#4d9f67";
  ctx.fillRect(0, h * 0.7, w, h * 0.3);
  for (const relic of mountainRelics) {
    if (relic.picked) continue;
    ctx.fillStyle = "#ffe86f";
    ctx.beginPath();
    ctx.arc(relic.x, relic.y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#10201c";
    ctx.fillRect(relic.x - 4, relic.y - 12, 8, 24);
  }
  ctx.fillStyle = "#4b4d57";
  for (const boulder of mountainBoulders) {
    ctx.beginPath();
    ctx.arc(boulder.x, boulder.y, boulder.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCastle() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.fillStyle = "#27313d";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#626b78";
  ctx.fillRect(70, 110, w - 140, h - 160);
  ctx.fillStyle = "#515966";
  for (let x = 85; x < w - 120; x += 92) {
    ctx.fillRect(x, 80, 50, 45);
  }
  ctx.strokeStyle = "#303743";
  ctx.lineWidth = 5;
  for (let x = 90; x < w - 90; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 110);
    ctx.lineTo(x, h - 50);
    ctx.stroke();
  }
  for (const lever of castleSwitches) {
    ctx.fillStyle = lever.active ? "#91f0d6" : "#ffe86f";
    ctx.fillRect(lever.x - 18, lever.y - 26, 36, 52);
    ctx.fillStyle = "#6b4331";
    ctx.fillRect(lever.x - 4, lever.y - 46, 8, 34);
  }
  ctx.fillStyle = "rgba(255, 93, 115, 0.82)";
  for (const guard of castleGuards) {
    ctx.beginPath();
    ctx.arc(guard.x, guard.y, guard.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#10201c";
    ctx.fillRect(guard.x - 8, guard.y - 4, 16, 8);
    ctx.fillStyle = "rgba(255, 93, 115, 0.82)";
  }
}

function drawPlayer() {
  ctx.save();
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 16) % 2 === 0) ctx.globalAlpha = 0.45;
  const character = currentCharacter();
  if (character?.imageEl.complete && character.imageEl.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(player.x - 25, player.y - player.h - 4, 50, 50, 8);
    ctx.clip();
    ctx.drawImage(character.imageEl, player.x - 25, player.y - player.h - 4, 50, 50);
    ctx.restore();
    ctx.fillStyle = hasPotion ? "#b073ff" : "#ffe86f";
    ctx.fillRect(player.x - 19, player.y - 15, 38, 15);
  } else {
    ctx.fillStyle = hasPotion ? "#b073ff" : "#ffe86f";
    ctx.fillRect(player.x - player.w / 2, player.y - player.h, player.w, player.h);
    ctx.fillStyle = "#10201c";
    ctx.fillRect(player.x - 9, player.y - player.h + 14, 18, 8);
  }
  if (state === "dog") {
    ctx.fillStyle = "#20252b";
    ctx.fillRect(player.x + 16, player.y - 35, 28, 8);
    ctx.fillRect(player.x + 36, player.y - 32, 12, 4);
  }
  ctx.fillStyle = "#91f0d6";
  ctx.fillRect(player.x - 22, player.y - 10, 44, 10);
  if (hasFlag) drawFlag(player.x + 14, player.y - 82, 0.75);
  ctx.restore();
}

function drawBoss() {
  if (!boss.alive) return;
  if (laietaImg.complete && laietaImg.naturalWidth > 0) {
    ctx.drawImage(laietaImg, boss.x - boss.w / 2, boss.y - boss.h, boss.w, boss.h);
  } else {
    ctx.fillStyle = "#f7fbf7";
    ctx.fillRect(boss.x - boss.w / 2, boss.y - boss.h, boss.w, boss.h);
  }
  drawBar(boss.x, boss.y - boss.h - 22, 130, boss.hp / boss.maxHp);
}

function drawRobot() {
  if (!robot.alive) return;
  ctx.fillStyle = "#a9b3c7";
  ctx.fillRect(robot.x - robot.w / 2, robot.y - robot.h, robot.w, robot.h);
  ctx.fillStyle = "#243047";
  ctx.fillRect(robot.x - 25, robot.y - robot.h + 24, 50, 22);
  ctx.fillStyle = "#ff5d73";
  ctx.fillRect(robot.x - 17, robot.y - robot.h + 30, 10, 8);
  ctx.fillRect(robot.x + 7, robot.y - robot.h + 30, 10, 8);
  drawBar(robot.x, robot.y - robot.h - 22, 130, robot.hp / robot.maxHp);
}

function drawBar(x, y, w, ratio) {
  ctx.fillStyle = "rgba(13, 24, 22, 0.85)";
  ctx.fillRect(x - w / 2, y, w, 12);
  ctx.fillStyle = "#ff5d73";
  ctx.fillRect(x - w / 2, y, w * Math.max(0, ratio), 12);
}

function drawBalls() {
  for (const ball of balls) {
    ctx.fillStyle = "#d8ff4d";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ball.x + 1, ball.y, ball.r * 0.65, -1.1, 1.1);
    ctx.stroke();
  }
}

function drawDoorAndKey() {
  ctx.fillStyle = door.open ? "#91f0d6" : "#6b4331";
  ctx.fillRect(door.x, door.y, door.w, door.h);
  ctx.fillStyle = "#ffe86f";
  ctx.beginPath();
  ctx.arc(door.x + door.w - 18, door.y + door.h / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  if (keyItem.visible && !keyItem.picked) drawKey(keyItem.x, keyItem.y);
}

function drawKey(x, y) {
  ctx.fillStyle = "#ffe86f";
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 10, y - 3, 34, 6);
  ctx.fillRect(x + 34, y - 3, 6, 16);
}

function drawPotion(x, y) {
  ctx.fillStyle = "#b073ff";
  ctx.fillRect(x - 12, y - 28, 24, 42);
  ctx.fillStyle = "#91f0d6";
  ctx.fillRect(x - 8, y - 40, 16, 12);
}

function drawFlag(x, y, scale = 1) {
  ctx.strokeStyle = "#f7fbf7";
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 72 * scale);
  ctx.stroke();
  ctx.fillStyle = "#f7fbf7";
  ctx.fillRect(x, y, 54 * scale, 32 * scale);
  ctx.fillStyle = "#ff5d73";
  for (let i = 0; i < 4; i += 1) ctx.fillRect(x, y + i * 8 * scale, 54 * scale, 4 * scale);
  ctx.fillStyle = "#3156a3";
  ctx.fillRect(x, y, 22 * scale, 18 * scale);
}

function drawDogs() {
  for (const dog of dogs) {
    ctx.fillStyle = "#8a5a3c";
    ctx.fillRect(dog.x - 18, dog.y - 24, 36, 22);
    ctx.fillRect(dog.x + 8, dog.y - 38, 22, 22);
    ctx.fillStyle = "#2b1810";
    ctx.fillRect(dog.x + 23, dog.y - 31, 6, 5);
  }
}

function drawDogBullets() {
  ctx.fillStyle = "#ffe86f";
  for (const bullet of dogBullets) {
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRocket() {
  ctx.fillStyle = "#f7fbf7";
  ctx.fillRect(rocket.x + 18, rocket.y + 28, 34, 82);
  ctx.fillStyle = "#ff5d73";
  ctx.beginPath();
  ctx.moveTo(rocket.x + 35, rocket.y);
  ctx.lineTo(rocket.x + 60, rocket.y + 32);
  ctx.lineTo(rocket.x + 10, rocket.y + 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7cc8e8";
  ctx.beginPath();
  ctx.arc(rocket.x + 35, rocket.y + 56, 12, 0, Math.PI * 2);
  ctx.fill();
}

function drawMessage() {
  if (messageTimer <= 0) return;
  ctx.fillStyle = "rgba(13, 24, 22, 0.82)";
  ctx.fillRect(window.innerWidth / 2 - 250, 76, 500, 46);
  ctx.fillStyle = "#ffe86f";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "800 18px Trebuchet MS, Arial";
  ctx.fillText(gameMessage, window.innerWidth / 2, 99);
}

function drawLaieta() {
  drawPadelCourt();
  drawDoorAndKey();
  drawBoss();
  drawBalls();
  drawPlayer();
  drawMessage();
}

function drawOutside() {
  drawRoad();
  for (const car of cars) {
    ctx.fillStyle = car.color;
    ctx.fillRect(car.x, car.y, car.w, car.h);
    ctx.fillStyle = "#f7fbf7";
    ctx.fillRect(car.x + 12, car.y + 8, 28, 14);
    ctx.fillRect(car.x + car.w - 42, car.y + 8, 28, 14);
  }
  if (keyItem.visible && !keyItem.picked) drawKey(keyItem.x, keyItem.y);
  drawPlayer();
  drawMessage();
}

function drawHousePhase() {
  drawHouse();
  drawPlayer();
  drawMessage();
}

function drawDogPhase() {
  drawDogPark();
  drawRocket();
  drawDogs();
  drawDogBullets();
  drawPlayer();
  drawMessage();
}

function drawForestPhase() {
  drawForest();
  drawPlayer();
  drawMessage();
}

function drawCavePhase() {
  drawCave();
  drawPlayer();
  drawMessage();
}

function drawLabPhase() {
  drawLab();
  drawPlayer();
  drawMessage();
}

function drawMountainPhase() {
  drawMountain();
  drawPlayer();
  drawMessage();
}

function drawCastlePhase() {
  drawCastle();
  drawPlayer();
  drawMessage();
}

function drawSwampPhase() {
  drawSwamp();
  drawPlayer();
  drawMessage();
}

function drawMetroPhase() {
  drawMetro();
  drawPlayer();
  drawMessage();
}

function drawMoonPhase() {
  drawMoon();
  if (!flag.picked) drawFlag(flag.x, flag.y);
  drawRobot();
  for (const shot of robotProjectiles) {
    ctx.fillStyle = "#ff5d73";
    ctx.beginPath();
    ctx.arc(shot.x, shot.y, shot.r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPlayer();
  drawMessage();
}

function makeCars() {
  const h = window.innerHeight;
  return [
    { x: 40, y: h * 0.21, w: 112, h: 38, vx: 250, color: "#ff5d73" },
    { x: 430, y: h * 0.29, w: 130, h: 40, vx: -285, color: "#ffe86f" },
    { x: 820, y: h * 0.37, w: 118, h: 40, vx: 315, color: "#91f0d6" },
    { x: 170, y: h * 0.46, w: 145, h: 42, vx: -335, color: "#6aa8ff" },
    { x: 650, y: h * 0.55, w: 120, h: 40, vx: 360, color: "#f7fbf7" },
    { x: 980, y: h * 0.64, w: 138, h: 42, vx: -310, color: "#ff9d4d" },
    { x: 280, y: h * 0.73, w: 116, h: 38, vx: 285, color: "#b073ff" }
  ];
}

function spawnBall() {
  const dx = player.x - boss.x;
  const dy = player.y - player.h / 2 - (boss.y - boss.h / 2);
  const len = Math.hypot(dx, dy) || 1;
  balls.push({ x: boss.x, y: boss.y - boss.h / 2, vx: (dx / len) * 220, vy: (dy / len) * 220, r: 13 });
}

function spawnDog() {
  const side = Math.random() < 0.5 ? -1 : 1;
  dogs.push({
    x: side < 0 ? -30 : window.innerWidth + 30,
    y: window.innerHeight * (0.6 + Math.random() * 0.32),
    hp: 1,
    speed: 80 + Math.random() * 55
  });
}

function spawnRobotShot() {
  const dx = player.x - robot.x;
  const dy = player.y - player.h / 2 - (robot.y - robot.h / 2);
  const len = Math.hypot(dx, dy) || 1;
  robotProjectiles.push({ x: robot.x, y: robot.y - robot.h / 2, vx: (dx / len) * 230, vy: (dy / len) * 230, r: 10 });
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function playerRect() {
  return { x: player.x - player.w / 2, y: player.y - player.h, w: player.w, h: player.h };
}

function setMessage(text, seconds = 1.5) {
  gameMessage = text;
  messageTimer = seconds;
}

function damagePlayer() {
  if (player.invulnerable > 0) return;
  player.lives -= 1;
  player.invulnerable = selectedCharacter === "personatge-2" ? 1.45 : 1;
  setMessage("-1 vida");
  if (player.lives <= 0) showGameOver();
  updateHud();
}

function movePlayer(dt, minY = 48, maxY = window.innerHeight - 28) {
  const moveBoost = selectedCharacter === "personatge-1" ? 1.28 : selectedCharacter === "personatge-2" ? 1.12 : 1;
  let mx = 0;
  let my = 0;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) mx -= 1;
  if (keys.has("ArrowRight")) mx += 1;
  if (keys.has("ArrowUp") || keys.has("KeyW")) my -= 1;
  if (keys.has("ArrowDown") || keys.has("KeyS")) my += 1;
  if (mx || my) {
    const len = Math.hypot(mx, my);
    player.x += (mx / len) * player.speed * moveBoost * dt;
    player.y += (my / len) * player.speed * moveBoost * dt;
  }
  player.x = Math.max(30, Math.min(window.innerWidth - 30, player.x));
  player.y = Math.max(minY, Math.min(maxY, player.y));
}

function attack() {
  if (state === "laieta") attackLaieta();
  if (state === "house") useHouseDoor();
  if (state === "dog") attackDogOrRocket();
  if (state === "forest") attackForest();
  if (state === "cave") attackCave();
  if (state === "lab") attackLab();
  if (state === "mountain") attackMountain();
  if (state === "castle") attackCastle();
  if (state === "swamp") attackSwamp();
  if (state === "metro") attackMetro();
  if (state === "moon") attackMoon();
}

function attackLaieta() {
  if (boss.alive && distance(player, boss) < 155) {
    boss.hp -= selectedCharacter === "personatge-3" ? 2 : 1;
    if (boss.hp <= 0) {
      boss.alive = false;
      keyItem.visible = true;
      keyItem.x = boss.x;
      keyItem.y = boss.y - 24;
      setMessage("Laieta deixa caure una clau!");
      updateHud("0", "Agafa la clau i ves a la porta. Prem D per obrir-la.");
    } else {
      setMessage("Cop!");
      updateHud(String(boss.hp));
    }
    return;
  }
  if (keyItem.visible && !keyItem.picked && distance(player, keyItem) < 70) {
    keyItem.picked = true;
    player.hasKey = true;
    updateHud("0", "Ves a la porta i prem D.");
    setMessage("Has agafat la clau");
    return;
  }
  if (player.hasKey && rectsOverlap(playerRect(), door)) {
    door.open = true;
    startTimedTitle("outsideTitle", "FORA DEL LAIETA");
    return;
  }
  setMessage("Necessites estar mes a prop");
}

function useHouseDoor() {
  const doors = houseDoors();
  const closeDoor = doors.find((d) => rectsOverlap(playerRect(), d));
  if (!closeDoor) {
    setMessage("Acosta't a una porta");
    return;
  }
  if (closeDoor.id === "potion") {
    if (potionDoorOpens < 2) {
      potionDoorOpens += 1;
      setMessage(`La porta esta bloquejada: ${potionDoorOpens}/2 panys`);
      updateHud("Casa", "Prem D dues vegades a la porta de la pocio per desbloquejar-la.");
      return;
    }
    potion.visible = true;
    potion.picked = true;
    hasPotion = true;
    setMessage("Has agafat la pocio magica!");
    updateHud("Pocio", "Ara ves a la porta de sortida i prem D per anar al parc de gossos.");
    return;
  }
  if (closeDoor.id === "exit" && hasPotion) {
    startTimedTitle("dogTitle", "PARC DE GOSSOS");
    return;
  }
  setMessage(hasPotion ? "Busca la porta de sortida" : "Aqui no hi ha la pocio");
}

function attackDogOrRocket() {
  if (dogKills >= 10 && rectsOverlap(playerRect(), rocket)) {
    startTimedTitle("forestTitle", "BOSC DE PISTES");
    return;
  }
  const now = performance.now();
  if (now - lastDogShotAt < 1000) {
    setMessage("Recarregant pistola...");
    return;
  }
  const target = dogs
    .filter((dog) => Math.abs(dog.y - player.y) < 95)
    .sort((a, b) => distance(player, a) - distance(player, b))[0];
  if (target) {
    lastDogShotAt = now;
    const dx = target.x - player.x;
    const dy = target.y - (player.y - 30);
    const len = Math.hypot(dx, dy) || 1;
    dogBullets.push({
      x: player.x + 42,
      y: player.y - 30,
      vx: (dx / len) * 560,
      vy: (dy / len) * 560,
      r: 5
    });
    setMessage("Pam!");
    return;
  }
  setMessage(dogKills >= 10 ? "Ves fins al coet" : "Apunta cap a un gos");
}

function attackForest() {
  const clue = forestClues.find((item) => !item.picked && distance(player, item) < 80);
  if (!clue) {
    setMessage("Apropa't a una pista");
    return;
  }
  clue.picked = true;
  const found = forestClues.filter((item) => item.picked).length;
  updateHud(`Pistes ${found}/5`, found >= 5 ? "Les pistes obren una cova secreta." : "Busca les pistes que falten.");
  setMessage(`Pista ${found}/5`);
  if (found >= 5) startTimedTitle("caveTitle", "COVA SECRETA");
}

function attackCave() {
  if (distance(player, crystal) < 90) {
    crystal.picked = true;
    setMessage("Has agafat el cristall!");
    startTimedTitle("labTitle", "LABORATORI");
    return;
  }
  setMessage("Apropa't al cristall");
}

function attackLab() {
  const terminal = labTerminals.find((item) => !item.active && distance(player, item) < 90);
  if (!terminal) {
    setMessage("Apropa't a un terminal");
    return;
  }
  terminal.active = true;
  const active = labTerminals.filter((item) => item.active).length;
  updateHud(`Terminals ${active}/5`, active >= 5 ? "El portal obre el cami cap a la muntanya." : "Activa els terminals que falten.");
  setMessage(`Terminal ${active}/5`);
  if (active >= 5) startTimedTitle("mountainTitle", "MUNTANYA DEL VENT");
}

function attackMountain() {
  const relic = mountainRelics.find((item) => !item.picked && distance(player, item) < 85);
  if (!relic) {
    setMessage("Apropa't a una reliquia");
    return;
  }
  relic.picked = true;
  const found = mountainRelics.filter((item) => item.picked).length;
  updateHud(`Reliquies ${found}/4`, found >= 4 ? "Les reliquies obren el castell." : "Busca les reliquies que falten.");
  setMessage(`Reliquia ${found}/4`);
  if (found >= 4) startTimedTitle("castleTitle", "CASTELL DEL SEGRESTADOR");
}

function attackCastle() {
  const lever = castleSwitches.find((item) => !item.active && distance(player, item) < 85);
  if (!lever) {
    setMessage("Apropa't a una palanca");
    return;
  }
  lever.active = true;
  const active = castleSwitches.filter((item) => item.active).length;
  updateHud(`Palancas ${active}/4`, active >= 4 ? "El portal final cap a la Lluna esta obert." : "Activa les palancas que falten.");
  setMessage(`Palanca ${active}/4`);
  if (active >= 4) startTimedTitle("swampTitle", "PANTA TOXIC");
}

function attackSwamp() {
  const lily = swampLilies.find((item) => !item.picked && distance(player, item) < 85);
  if (!lily) {
    setMessage("Apropa't a un nenufar");
    return;
  }
  lily.picked = true;
  const found = swampLilies.filter((item) => item.picked).length;
  updateHud(`Nenufars ${found}/4`, found >= 4 ? "El cami cap al metro s'ha obert." : "Busca els nenufars que falten.");
  setMessage(`Nenufar ${found}/4`);
  if (found >= 4) startTimedTitle("metroTitle", "METRO SECRET");
}

function attackMetro() {
  const card = metroCards.find((item) => !item.picked && distance(player, item) < 85);
  if (!card) {
    setMessage("Apropa't a un bitllet");
    return;
  }
  card.picked = true;
  const found = metroCards.filter((item) => item.picked).length;
  updateHud(`Bitllets ${found}/3`, found >= 3 ? "El metro porta fins a la Lluna." : "Busca els bitllets que falten.");
  setMessage(`Bitllet ${found}/3`);
  if (found >= 3) startTimedTitle("moonTitle", "LLUNA");
}

function attackMoon() {
  if (!hasFlag && distance(player, flag) < 85) {
    flag.picked = true;
    hasFlag = true;
    updateHud(String(robot.hp), "Ara pots atacar el robot amb mes distancia amb D.");
    setMessage("Has agafat la bandera dels EEUU");
    return;
  }
  const range = hasFlag ? 230 : 80;
  if (robot.alive && distance(player, robot) < range) {
    robot.hp -= hasFlag ? 2 : 1;
    if (robot.hp <= 0) {
      robot.alive = false;
      showFinal();
    } else {
      updateHud(String(robot.hp));
      setMessage("Cop al robot!");
    }
    return;
  }
  setMessage(hasFlag ? "Apropa't una mica al robot" : "Primer agafa la bandera");
}

function houseDoors() {
  return [
    { id: "empty1", x: 160, y: 150, w: 70, h: 120 },
    { id: "potion", x: window.innerWidth - 240, y: 115, w: 70, h: 120 },
    { id: "empty2", x: 260, y: window.innerHeight - 245, w: 70, h: 120 },
    { id: "empty3", x: window.innerWidth * 0.47, y: 130, w: 70, h: 120 },
    { id: "empty4", x: window.innerWidth * 0.6, y: window.innerHeight - 255, w: 70, h: 120 },
    { id: "exit", x: window.innerWidth - 180, y: window.innerHeight - 245, w: 70, h: 120 }
  ];
}

function forestObstacles() {
  return [
    { x: window.innerWidth * 0.24, y: window.innerHeight * 0.55, w: 170, h: 22 },
    { x: window.innerWidth * 0.52, y: window.innerHeight * 0.42, w: 190, h: 22 },
    { x: window.innerWidth * 0.12, y: window.innerHeight * 0.75, w: 150, h: 22 },
    { x: window.innerWidth * 0.67, y: window.innerHeight * 0.82, w: 180, h: 22 }
  ];
}

function forestThorns() {
  return [
    { x: window.innerWidth * 0.3, y: window.innerHeight * 0.36, w: 34, h: 38 },
    { x: window.innerWidth * 0.44, y: window.innerHeight * 0.72, w: 34, h: 38 },
    { x: window.innerWidth * 0.72, y: window.innerHeight * 0.55, w: 34, h: 38 },
    { x: window.innerWidth * 0.86, y: window.innerHeight * 0.42, w: 34, h: 38 }
  ];
}

function updateLaieta(dt) {
  const courtTop = window.innerHeight * 0.66 + 18;
  movePlayer(dt, courtTop + 45);
  if (boss.alive) {
    boss.x += boss.dir * 110 * dt;
    if (boss.x < window.innerWidth * 0.42 || boss.x > window.innerWidth - 100) boss.dir *= -1;
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnBall();
      spawnTimer = Math.max(0.75, 1.55 - (boss.maxHp - boss.hp) * 0.035);
    }
  }
  for (let i = balls.length - 1; i >= 0; i -= 1) {
    const ball = balls[i];
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (rectsOverlap({ x: ball.x - ball.r, y: ball.y - ball.r, w: ball.r * 2, h: ball.r * 2 }, playerRect())) {
      balls.splice(i, 1);
      damagePlayer();
    } else if (ball.x < -40 || ball.x > window.innerWidth + 40 || ball.y < -40 || ball.y > window.innerHeight + 40) {
      balls.splice(i, 1);
    }
  }
}

function updateOutside(dt) {
  movePlayer(dt, 40, window.innerHeight - 28);
  for (const car of cars) {
    car.x += car.vx * dt;
    if (car.vx > 0 && car.x > window.innerWidth + 40) car.x = -car.w - 40;
    if (car.vx < 0 && car.x < -car.w - 40) car.x = window.innerWidth + 40;
    if (rectsOverlap(playerRect(), car)) {
      damagePlayer();
      resetPlayer(80, window.innerHeight - 95);
    }
  }
  if (player.y < window.innerHeight * 0.13 && !keyItem.visible) {
    keyItem.visible = true;
    keyItem.x = window.innerWidth - 100;
    keyItem.y = 70;
    setMessage("Has creuat! Agafa la clau");
  }
  if (keyItem.visible && !keyItem.picked && distance(player, keyItem) < 70) {
    keyItem.picked = true;
    player.hasKey = true;
    updateHud("Casa", "Amb la clau entres a casa.");
    startTimedTitle("houseTitle", "CASA");
  }
}

function updateHouse(dt) {
  movePlayer(dt, 105, window.innerHeight - 40);
}

function updateDogPark(dt) {
  movePlayer(dt, window.innerHeight * 0.52, window.innerHeight - 28);
  if (dogKills < 10) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnDog();
      spawnTimer = 0.55;
    }
  }
  for (const dog of dogs) {
    const dx = player.x - dog.x;
    const dy = player.y - dog.y;
    const len = Math.hypot(dx, dy) || 1;
    dog.x += (dx / len) * dog.speed * dt;
    dog.y += (dy / len) * dog.speed * dt;
    if (distance(player, dog) < 42) damagePlayer();
  }
  for (let i = dogBullets.length - 1; i >= 0; i -= 1) {
    const bullet = dogBullets[i];
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    const hitIndex = dogs.findIndex((dog) => distance(bullet, dog) < 32);
    if (hitIndex >= 0) {
      dogs.splice(hitIndex, 1);
      dogBullets.splice(i, 1);
      dogKills += 1;
      updateHud(`Gossos ${dogKills}/10`, dogKills >= 10 ? "Ves al coet i prem D." : "Dispara amb D. Mata 10 gossos.");
      if (dogKills >= 10) setMessage("Ha aparegut el coet!");
    } else if (bullet.x < -60 || bullet.x > window.innerWidth + 60 || bullet.y < -60 || bullet.y > window.innerHeight + 60) {
      dogBullets.splice(i, 1);
    }
  }
}

function updateForest(dt) {
  movePlayer(dt, window.innerHeight * 0.34, window.innerHeight - 28);
  for (const obstacle of forestObstacles()) {
    if (rectsOverlap(playerRect(), obstacle)) {
      const playerCenter = player.x;
      if (playerCenter < obstacle.x + obstacle.w / 2) player.x = obstacle.x - player.w / 2 - 2;
      else player.x = obstacle.x + obstacle.w + player.w / 2 + 2;
    }
  }
  for (const thorn of forestThorns()) {
    if (rectsOverlap(playerRect(), thorn)) damagePlayer();
  }
  for (const shadow of forestShadows) {
    shadow.x += shadow.vx * dt;
    shadow.y += shadow.vy * dt;
    if (shadow.x < 40 || shadow.x > window.innerWidth - 40) shadow.vx *= -1;
    if (shadow.y < window.innerHeight * 0.38 || shadow.y > window.innerHeight - 55) shadow.vy *= -1;
    if (distance(player, shadow) < shadow.r + 22) damagePlayer();
  }
}

function updateSwamp(dt) {
  movePlayer(dt, window.innerHeight * 0.28, window.innerHeight - 28);
  for (const bubble of swampBubbles) {
    bubble.x += bubble.vx * dt;
    bubble.y += bubble.vy * dt;
    if (bubble.x < 35 || bubble.x > window.innerWidth - 35) bubble.vx *= -1;
    if (bubble.y < window.innerHeight * 0.32 || bubble.y > window.innerHeight - 55) bubble.vy *= -1;
    if (distance(player, bubble) < bubble.r + 22) damagePlayer();
  }
}

function updateMetro(dt) {
  movePlayer(dt, 80, window.innerHeight - 28);
  for (const train of metroTrains) {
    train.x += train.vx * dt;
    if (train.vx > 0 && train.x > window.innerWidth + 80) train.x = -train.w - 80;
    if (train.vx < 0 && train.x < -train.w - 80) train.x = window.innerWidth + 80;
    if (rectsOverlap(playerRect(), train)) damagePlayer();
  }
}

function updateCave(dt) {
  movePlayer(dt, window.innerHeight * 0.62 + 40, window.innerHeight - 28);
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    caveRocks.push({
      x: 50 + Math.random() * (window.innerWidth - 100),
      y: -30,
      r: 18 + Math.random() * 16,
      vy: 250 + Math.random() * 160
    });
    spawnTimer = 0.38;
  }
  for (let i = caveRocks.length - 1; i >= 0; i -= 1) {
    const rock = caveRocks[i];
    rock.y += rock.vy * dt;
    if (distance(player, rock) < rock.r + 22) {
      caveRocks.splice(i, 1);
      damagePlayer();
    } else if (rock.y > window.innerHeight + 60) {
      caveRocks.splice(i, 1);
    }
  }
}

function updateLab(dt) {
  movePlayer(dt, 95, window.innerHeight - 28);
  for (const laser of labLasers) {
    laser.x += laser.vx * dt;
    if (laser.x < 100 || laser.x > window.innerWidth - 120) laser.vx *= -1;
    if (rectsOverlap(playerRect(), laser)) damagePlayer();
  }
}

function updateMountain(dt) {
  movePlayer(dt, window.innerHeight * 0.28, window.innerHeight - 28);
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    mountainBoulders.push({
      x: -40,
      y: window.innerHeight * (0.35 + Math.random() * 0.55),
      r: 18 + Math.random() * 14,
      vx: 230 + Math.random() * 150
    });
    spawnTimer = 0.46;
  }
  for (let i = mountainBoulders.length - 1; i >= 0; i -= 1) {
    const boulder = mountainBoulders[i];
    boulder.x += boulder.vx * dt;
    if (distance(player, boulder) < boulder.r + 22) {
      mountainBoulders.splice(i, 1);
      damagePlayer();
    } else if (boulder.x > window.innerWidth + 80) {
      mountainBoulders.splice(i, 1);
    }
  }
}

function updateCastle(dt) {
  movePlayer(dt, 110, window.innerHeight - 28);
  for (const guard of castleGuards) {
    guard.x += guard.vx * dt;
    guard.y += guard.vy * dt;
    if (guard.x < 105 || guard.x > window.innerWidth - 105) guard.vx *= -1;
    if (guard.y < 130 || guard.y > window.innerHeight - 70) guard.vy *= -1;
    if (distance(player, guard) < guard.r + 22) damagePlayer();
  }
}

function updateMoon(dt) {
  movePlayer(dt, window.innerHeight * 0.68 + 45, window.innerHeight - 28);
  if (robot.alive) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnRobotShot();
      spawnTimer = 1.25;
    }
  }
  for (let i = robotProjectiles.length - 1; i >= 0; i -= 1) {
    const shot = robotProjectiles[i];
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    if (rectsOverlap({ x: shot.x - shot.r, y: shot.y - shot.r, w: shot.r * 2, h: shot.r * 2 }, playerRect())) {
      robotProjectiles.splice(i, 1);
      damagePlayer();
    } else if (shot.x < -50 || shot.x > window.innerWidth + 50 || shot.y < -50 || shot.y > window.innerHeight + 50) {
      robotProjectiles.splice(i, 1);
    }
  }
}

function showGameOver() {
  state = "over";
  showOverlay("Has perdut", "T'has quedat sense vides. La Bimba encara espera el rescat.", "Tornar-ho a provar", () =>
    showStory()
  );
}

function showFinal() {
  state = "final";
  showOverlay(
    "FI",
    "Has derrotat el robot de la Lluna i has aconseguit rescatar la gossa Bimba. La Bimba torna a casa sana i salva.",
    "Jugar una altra vegada",
    () => showStory()
  );
}

function tickTitle(now, nextState, title, subtitle, backgroundDraw) {
  backgroundDraw();
  drawSceneTitle(title, subtitle);
  if (now - titleStartedAt >= 2500) {
    state = nextState;
    hud.hidden = false;
    player.invulnerable = 1.2;
  }
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  messageTimer = Math.max(0, messageTimer - dt);

  if (state === "laietaTitle") tickTitle(now, "laieta", "LAIETA", `${currentCharacter().name} entra a la pista`, drawPadelCourt);
  else if (state === "outsideTitle") tickTitle(now, "outside", "FORA DEL LAIETA", "Creua el gran carrer del parc", drawRoad);
  else if (state === "houseTitle") tickTitle(now, "house", "CASA", "Busca la pocio magica obrint portes amb D", drawHouse);
  else if (state === "dogTitle") tickTitle(now, "dog", "PARC DE GOSSOS", "Mata 10 gossos amb recarrega d'1 segon", drawDogPark);
  else if (state === "forestTitle") tickTitle(now, "forest", "BOSC DE PISTES", "Troba 5 pistes per descobrir el cami secret", drawForest);
  else if (state === "caveTitle") tickTitle(now, "cave", "COVA SECRETA", "Esquiva roques i agafa el cristall magic", drawCave);
  else if (state === "labTitle") tickTitle(now, "lab", "LABORATORI", "Activa 5 terminals per obrir el portal", drawLab);
  else if (state === "mountainTitle") tickTitle(now, "mountain", "MUNTANYA DEL VENT", "Agafa 4 reliquies mentre cauen pedres", drawMountain);
  else if (state === "castleTitle") tickTitle(now, "castle", "CASTELL DEL SEGRESTADOR", "Activa 4 palancas i evita els guardians", drawCastle);
  else if (state === "swampTitle") tickTitle(now, "swamp", "PANTA TOXIC", "Agafa 4 nenufars i evita les bombolles", drawSwamp);
  else if (state === "metroTitle") tickTitle(now, "metro", "METRO SECRET", "Agafa 3 bitllets i esquiva els trens", drawMetro);
  else if (state === "moonTitle") tickTitle(now, "moon", "LLUNA", "Agafa la bandera dels EEUU i derrota el robot", drawMoon);
  else if (state === "laieta") {
    updateLaieta(dt);
    drawLaieta();
  } else if (state === "outside") {
    updateOutside(dt);
    drawOutside();
  } else if (state === "house") {
    updateHouse(dt);
    drawHousePhase();
  } else if (state === "dog") {
    updateDogPark(dt);
    drawDogPhase();
  } else if (state === "forest") {
    updateForest(dt);
    drawForestPhase();
  } else if (state === "cave") {
    updateCave(dt);
    drawCavePhase();
  } else if (state === "lab") {
    updateLab(dt);
    drawLabPhase();
  } else if (state === "mountain") {
    updateMountain(dt);
    drawMountainPhase();
  } else if (state === "castle") {
    updateCastle(dt);
    drawCastlePhase();
  } else if (state === "swamp") {
    updateSwamp(dt);
    drawSwampPhase();
  } else if (state === "metro") {
    updateMetro(dt);
    drawMetroPhase();
  } else if (state === "moon") {
    updateMoon(dt);
    drawMoonPhase();
  } else {
    drawPadelCourt();
  }

  requestAnimationFrame(loop);
}

document.addEventListener("keydown", (event) => {
  keys.add(event.code);
  if (event.code === "KeyD") attack();
});

document.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

showStory();
requestAnimationFrame(loop);
