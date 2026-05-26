const SCENES = {
  home: {
    image: "../docs/cccc-01.jpeg",
    title: "Home",
    hint: "The next click target is the lower-left Angriff button.",
    target: { label: "Angriff", x: 24, y: 718, w: 164, h: 158 },
    next: "find",
  },
  find: {
    image: "../docs/cccc-02.jpeg",
    title: "Find Battle",
    hint: "The next click target is Kampf finden on the left battle card.",
    target: { label: "Kampf finden", x: 92, y: 611, w: 364, h: 114 },
    next: "army",
  },
  army: {
    image: "../docs/cccc-03.jpeg",
    title: "Army",
    hint: "The next click target is the lower-right Angriff button.",
    target: { label: "Angriff", x: 1264, y: 690, w: 302, h: 133 },
    next: "battle",
  },
  battle: {
    image: "../docs/cccc-04.jpeg",
    title: "Battle",
    hint: "Cards are selected and deployed onto simulated field positions.",
  },
  result: {
    image: "../docs/cccc-05.jpeg",
    title: "Result",
    hint: "The next click target is Nach Hause.",
    target: { label: "Nach Hause", x: 690, y: 729, w: 221, h: 91 },
    next: "home",
  },
};

const ORIGINAL_WIDTH = 1600;
const ORIGINAL_HEIGHT = 899;

const CARD_TEMPLATE = [
  { id: "ice_dragon", name: "Ice Dragon", count: 9, x: 115, y: 744, w: 112, h: 145 },
  { id: "skeleton_balloon", name: "Skeleton Balloon", count: 6, x: 239, y: 744, w: 112, h: 145 },
  { id: "wall_wrecker", name: "Wall Wrecker", count: 1, x: 380, y: 744, w: 112, h: 145 },
  { id: "king", name: "Barbarian King", count: 1, x: 507, y: 744, w: 112, h: 145 },
  { id: "minion_prince", name: "Minion Prince", count: 1, x: 621, y: 744, w: 112, h: 145 },
  { id: "champion", name: "Royal Champion", count: 1, x: 747, y: 744, w: 112, h: 145 },
  { id: "lightning", name: "Lightning Spell", count: 9, x: 885, y: 744, w: 112, h: 145 },
  { id: "rage", name: "Rage Spell", count: 1, x: 1004, y: 744, w: 112, h: 145 },
];

const DEPLOY_ZONES = {
  edge: [
    { x: 170, y: 470, w: 190, h: 120 },
    { x: 1180, y: 360, w: 180, h: 160 },
    { x: 560, y: 135, w: 520, h: 70 },
    { x: 590, y: 620, w: 360, h: 70 },
  ],
  corner: [
    { x: 180, y: 170, w: 120, h: 120 },
    { x: 1230, y: 200, w: 120, h: 120 },
    { x: 230, y: 565, w: 120, h: 100 },
    { x: 1210, y: 560, w: 120, h: 100 },
  ],
  random: [
    { x: 260, y: 150, w: 1000, h: 510 },
  ],
};

const stateTitle = document.getElementById("stateTitle");
const stateHint = document.getElementById("stateHint");
const runBtn = document.getElementById("runBtn");
const stepBtn = document.getElementById("stepBtn");
const resetBtn = document.getElementById("resetBtn");
const speedInput = document.getElementById("speed");
const patternInput = document.getElementById("pattern");
const autoHomeInput = document.getElementById("autoHome");
const stage = document.getElementById("stage");
const scene = document.getElementById("scene");
const overlay = document.getElementById("overlay");
const cardList = document.getElementById("cards");
const logList = document.getElementById("log");

let current = "home";
let cards = [];
let activeCardIndex = 0;
let running = false;
let timer = null;

function resetCards() {
  cards = CARD_TEMPLATE.map((card) => ({ ...card, remaining: card.count }));
  activeCardIndex = 0;
}

function scaleRect(rect) {
  const box = stage.getBoundingClientRect();
  return {
    x: (rect.x / ORIGINAL_WIDTH) * box.width,
    y: (rect.y / ORIGINAL_HEIGHT) * box.height,
    w: (rect.w / ORIGINAL_WIDTH) * box.width,
    h: (rect.h / ORIGINAL_HEIGHT) * box.height,
  };
}

function centerOf(rect) {
  return {
    x: rect.x + rect.w / 2,
    y: rect.y + rect.h / 2,
  };
}

function makeBox(rect, className = "") {
  const scaled = scaleRect(rect);
  const box = document.createElement("div");
  box.className = `target-box ${className}`.trim();
  box.style.left = `${scaled.x}px`;
  box.style.top = `${scaled.y}px`;
  box.style.width = `${scaled.w}px`;
  box.style.height = `${scaled.h}px`;
  overlay.appendChild(box);
}

function makeDot(point, className = "") {
  const scaled = scaleRect({ x: point.x, y: point.y, w: 0, h: 0 });
  const dot = document.createElement("div");
  dot.className = `click-dot ${className}`.trim();
  dot.style.left = `${scaled.x}px`;
  dot.style.top = `${scaled.y}px`;
  overlay.appendChild(dot);
  window.setTimeout(() => dot.remove(), 780);
}

function log(message) {
  const item = document.createElement("li");
  item.textContent = message;
  logList.prepend(item);
}

function renderCards() {
  cardList.replaceChildren();
  cards.forEach((card, index) => {
    const row = document.createElement("div");
    row.className = "card-row";
    if (current === "battle" && index === activeCardIndex && card.remaining > 0) {
      row.classList.add("active");
    }
    if (card.remaining === 0) {
      row.classList.add("done");
    }

    const name = document.createElement("span");
    name.className = "card-name";
    name.textContent = card.name;

    const count = document.createElement("span");
    count.className = "card-count";
    count.textContent = `x${card.remaining}`;

    row.append(name, count);
    cardList.appendChild(row);
  });
}

function renderScene() {
  const sceneData = SCENES[current];
  scene.src = sceneData.image;
  stateTitle.textContent = sceneData.title;
  stateHint.textContent = sceneData.hint;
  overlay.replaceChildren();

  if (sceneData.target) {
    makeBox(sceneData.target);
  }

  if (current === "battle") {
    const active = cards[activeCardIndex];
    if (active) {
      makeBox(active, "deploy");
    }
  }

  renderCards();
}

function randomPointIn(rect) {
  return {
    x: rect.x + Math.random() * rect.w,
    y: rect.y + Math.random() * rect.h,
  };
}

function pickDeployPoint() {
  const zones = DEPLOY_ZONES[patternInput.value] || DEPLOY_ZONES.edge;
  const zone = zones[Math.floor(Math.random() * zones.length)];
  return randomPointIn(zone);
}

function nextCardIndex() {
  const index = cards.findIndex((card) => card.remaining > 0);
  activeCardIndex = index === -1 ? cards.length : index;
  return index;
}

function step() {
  const sceneData = SCENES[current];

  if (current !== "battle") {
  const targetCenter = centerOf(sceneData.target);
  makeDot(targetCenter);
  log(`Clicked ${sceneData.target.label} on ${sceneData.title}.`);
  current = sceneData.next;
  if (current === "home") {
    resetCards();
  }
  window.setTimeout(renderScene, 220);
  return;
  }

  const index = nextCardIndex();
  if (index === -1) {
    log("All simulated cards have been deployed.");
    if (autoHomeInput.checked) {
      current = "result";
      window.setTimeout(renderScene, 220);
    }
    return;
  }

  const card = cards[index];
  const cardCenter = centerOf(card);
  const deployPoint = pickDeployPoint();
  makeDot(cardCenter);
  makeDot(deployPoint, "field");
  card.remaining -= 1;
  log(`Selected ${card.name}, deployed at ${Math.round(deployPoint.x)}, ${Math.round(deployPoint.y)}.`);
  if (card.remaining === 0) {
    nextCardIndex();
  }
  renderCards();
}

function scheduleNext() {
  if (!running) {
    return;
  }

  step();
  const allDone = current === "home" && logList.firstElementChild?.textContent.includes("Nach Hause");
  if (allDone) {
    stopRun();
    return;
  }

  timer = window.setTimeout(scheduleNext, Number(speedInput.value));
}

function startRun() {
  if (running) {
    stopRun();
    return;
  }
  running = true;
  runBtn.textContent = "Pause";
  runBtn.classList.add("primary");
  scheduleNext();
}

function stopRun() {
  running = false;
  runBtn.textContent = "Run";
  runBtn.classList.remove("primary");
  window.clearTimeout(timer);
}

function resetAll() {
  stopRun();
  current = "home";
  logList.replaceChildren();
  resetCards();
  renderScene();
  log("Simulation reset.");
}

runBtn.addEventListener("click", startRun);
stepBtn.addEventListener("click", () => {
  stopRun();
  step();
});
resetBtn.addEventListener("click", resetAll);
window.addEventListener("resize", renderScene);

resetCards();
renderScene();
