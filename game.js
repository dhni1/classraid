const CHARACTER_POOL = [
  {
    id: "brave",
    name: "브레이브 쿠키",
    rarity: "Common",
    role: "전사",
    color: "#ff8a5b",
    hp: 148,
    attack: 36,
    range: 86,
    speed: 1.02,
    crit: 0.14,
  },
  {
    id: "mint",
    name: "민트 레인저",
    rarity: "Common",
    role: "궁수",
    color: "#46c1b5",
    hp: 118,
    attack: 32,
    range: 174,
    speed: 1.08,
    crit: 0.22,
  },
  {
    id: "cocoa",
    name: "코코아 쉴더",
    rarity: "Common",
    role: "수호자",
    color: "#8f6e5d",
    hp: 176,
    attack: 28,
    range: 82,
    speed: 0.94,
    crit: 0.1,
  },
  {
    id: "berry",
    name: "베리 프리스트",
    rarity: "Rare",
    role: "지원가",
    color: "#f08eb3",
    hp: 126,
    attack: 30,
    range: 150,
    speed: 1,
    crit: 0.12,
  },
  {
    id: "spark",
    name: "스파크 메이지",
    rarity: "Rare",
    role: "마도사",
    color: "#6a82fb",
    hp: 110,
    attack: 38,
    range: 190,
    speed: 1.02,
    crit: 0.17,
  },
  {
    id: "shadow",
    name: "섀도우 러너",
    rarity: "Rare",
    role: "암살자",
    color: "#6b5ca5",
    hp: 116,
    attack: 42,
    range: 108,
    speed: 1.16,
    crit: 0.26,
  },
  {
    id: "cream",
    name: "크림 나이트",
    rarity: "Epic",
    role: "전사",
    color: "#f2c76d",
    hp: 176,
    attack: 46,
    range: 92,
    speed: 1.04,
    crit: 0.18,
  },
  {
    id: "tide",
    name: "타이드 위저드",
    rarity: "Epic",
    role: "마도사",
    color: "#4b83c7",
    hp: 124,
    attack: 54,
    range: 214,
    speed: 1.05,
    crit: 0.2,
  },
  {
    id: "sunbeam",
    name: "썬빔 바드",
    rarity: "Epic",
    role: "지원가",
    color: "#ffb347",
    hp: 136,
    attack: 34,
    range: 168,
    speed: 1.06,
    crit: 0.15,
  },
  {
    id: "frost",
    name: "프로스트 퀸",
    rarity: "Legendary",
    role: "마도사",
    color: "#73d7ff",
    hp: 138,
    attack: 68,
    range: 228,
    speed: 1.08,
    crit: 0.24,
  },
  {
    id: "solar",
    name: "솔라 블레이드",
    rarity: "Legendary",
    role: "전사",
    color: "#ff6f5e",
    hp: 198,
    attack: 60,
    range: 100,
    speed: 1.1,
    crit: 0.22,
  },
];

const CHARACTER_BY_ID = Object.fromEntries(
  CHARACTER_POOL.map((character) => [character.id, character]),
);

const RARITY_RATES = [
  { rarity: "Legendary", rate: 0.03 },
  { rarity: "Epic", rate: 0.1 },
  { rarity: "Rare", rate: 0.27 },
  { rarity: "Common", rate: 0.6 },
];

const RARITY_ORDER = {
  Legendary: 4,
  Epic: 3,
  Rare: 2,
  Common: 1,
};

const STAGE_LIMIT = 15;
const ATTACK_COOLDOWN = 0.42;
const SKILL_COOLDOWN = 6;
const SUMMON_COST = 300;
const SUMMON_TEN_COST = 2700;

const elements = {
  stageTitle: document.getElementById("stageTitle"),
  stageDescription: document.getElementById("stageDescription"),
  resourceBadge: document.getElementById("resourceBadge"),
  cooldownBadge: document.getElementById("cooldownBadge"),
  stageTrack: document.getElementById("stageTrack"),
  partySlots: document.getElementById("partySlots"),
  partySummary: document.getElementById("partySummary"),
  rosterGrid: document.getElementById("rosterGrid"),
  lastPullResult: document.getElementById("lastPullResult"),
  logList: document.getElementById("logList"),
  startStageBtn: document.getElementById("startStageBtn"),
  nextStageBtn: document.getElementById("nextStageBtn"),
  resetRunBtn: document.getElementById("resetRunBtn"),
  summonOneBtn: document.getElementById("summonOneBtn"),
  summonTenBtn: document.getElementById("summonTenBtn"),
  attackBtn: document.getElementById("attackBtn"),
  skillBtn: document.getElementById("skillBtn"),
};

const canvas = document.getElementById("battlefield");
const ctx = canvas.getContext("2d");

const state = {
  gems: 3000,
  stage: 1,
  clearedStage: 0,
  leaderIndex: 0,
  editSlot: 0,
  partySlots: ["brave", "mint", "berry"],
  owned: {},
  room: null,
  effects: [],
  logs: [],
  lastPullResult: "스타터 3명을 지급했습니다. 먼저 파티를 편성하고 스테이지를 시작해보세요.",
  attackCooldown: 0,
  skillCooldown: 0,
  controls: {
    up: false,
    down: false,
    left: false,
    right: false,
  },
  lastFrame: 0,
};

function init() {
  seedStarters();
  bindEvents();
  pushLog("스타터 파티가 준비되었습니다.");
  pushLog("WASD 또는 방향키로 이동하고, Space로 공격, Q로 협공 스킬을 사용할 수 있습니다.");
  renderUI();
  window.requestAnimationFrame(gameLoop);
}

function seedStarters() {
  ["brave", "mint", "berry"].forEach((id) => {
    state.owned[id] = { copies: 1 };
  });
}

function bindEvents() {
  window.addEventListener("keydown", (event) => {
    const code = event.code;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
      event.preventDefault();
    }

    if (code === "KeyW" || code === "ArrowUp") state.controls.up = true;
    if (code === "KeyS" || code === "ArrowDown") state.controls.down = true;
    if (code === "KeyA" || code === "ArrowLeft") state.controls.left = true;
    if (code === "KeyD" || code === "ArrowRight") state.controls.right = true;

    if (code === "Space") triggerAttack();
    if (code === "KeyQ") triggerSkill();
    if (code === "Digit1") setLeaderAndEditSlot(0);
    if (code === "Digit2") setLeaderAndEditSlot(1);
    if (code === "Digit3") setLeaderAndEditSlot(2);
  });

  window.addEventListener("keyup", (event) => {
    const code = event.code;
    if (code === "KeyW" || code === "ArrowUp") state.controls.up = false;
    if (code === "KeyS" || code === "ArrowDown") state.controls.down = false;
    if (code === "KeyA" || code === "ArrowLeft") state.controls.left = false;
    if (code === "KeyD" || code === "ArrowRight") state.controls.right = false;
  });

  elements.startStageBtn.addEventListener("click", startStage);
  elements.nextStageBtn.addEventListener("click", startStage);
  elements.resetRunBtn.addEventListener("click", resetRun);
  elements.summonOneBtn.addEventListener("click", () => summon(1));
  elements.summonTenBtn.addEventListener("click", () => summon(10));
  elements.attackBtn.addEventListener("click", triggerAttack);
  elements.skillBtn.addEventListener("click", triggerSkill);

  document.querySelectorAll("[data-hold]").forEach((button) => {
    const key = button.dataset.hold;
    const turnOn = (event) => {
      event.preventDefault();
      state.controls[key] = true;
    };
    const turnOff = (event) => {
      event.preventDefault();
      state.controls[key] = false;
    };

    button.addEventListener("pointerdown", turnOn);
    button.addEventListener("pointerup", turnOff);
    button.addEventListener("pointerleave", turnOff);
    button.addEventListener("pointercancel", turnOff);
  });
}

function renderUI() {
  renderStageInfo();
  renderStageTrack();
  renderPartySlots();
  renderRoster();
  renderLogs();
  renderButtons();
  elements.lastPullResult.textContent = state.lastPullResult;
  elements.resourceBadge.textContent = `크리스탈 ${state.gems}`;
}

function renderStageInfo() {
  if (state.stage > STAGE_LIMIT) {
    elements.stageTitle.textContent = "데모 맵 클리어 완료";
    elements.stageDescription.textContent =
      "15단계까지 모두 클리어했습니다. 리셋 후 다시 테스트하거나, 이 구조를 기반으로 실제 맵/스킬 시스템을 붙이면 됩니다.";
    return;
  }

  const boss = isBossStage(state.stage);
  const roomStatus = state.room?.status;
  const labels = {
    running: "전투 진행 중",
    cleared: "스테이지 클리어",
    "cleared-final": "최종 클리어",
    failed: "전투 실패",
  };

  elements.stageTitle.textContent = boss
    ? `보스 스테이지 ${state.stage}`
    : `스테이지 ${state.stage} 준비`;
  elements.stageDescription.textContent = `${
    labels[roomStatus] || "전투 대기 중"
  } · 리더 ${state.leaderIndex + 1}번 슬롯 · ${
    boss ? "대형 보스 + 부하 몬스터 조합" : "일반 몬스터 웨이브"
  }`;
}

function renderStageTrack() {
  elements.stageTrack.innerHTML = "";
  for (let stageNumber = 1; stageNumber <= STAGE_LIMIT; stageNumber += 1) {
    const node = document.createElement("div");
    node.className = "stage-node";
    if (stageNumber <= state.clearedStage) node.classList.add("cleared");
    if (stageNumber === state.stage && state.stage <= STAGE_LIMIT) node.classList.add("current");
    if (isBossStage(stageNumber)) node.classList.add("boss");

    node.innerHTML = `
      <strong>${stageNumber}</strong>
      <span>${isBossStage(stageNumber) ? "Boss" : "Normal"}</span>
    `;
    elements.stageTrack.appendChild(node);
  }
}

function renderPartySlots() {
  elements.partySlots.innerHTML = "";

  const runtimeParty = state.room?.party || [];
  const stats = state.partySlots.map((id, index) => {
    const base = buildCharacterStats(id);
    const runtime = runtimeParty[index];
    return {
      ...base,
      hp: runtime ? runtime.hp : base.maxHp,
      maxHp: runtime ? runtime.maxHp : base.maxHp,
      alive: runtime ? runtime.alive : true,
    };
  });

  stats.forEach((character, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "party-card";
    if (index === state.editSlot) card.classList.add("active-slot");
    if (index === state.leaderIndex) card.classList.add("leader-slot");
    card.addEventListener("click", () => setLeaderAndEditSlot(index));

    const healthPercent = Math.max(0, (character.hp / character.maxHp) * 100);
    card.innerHTML = `
      <div class="slot-top">
        <strong>${index + 1}번 슬롯 · ${character.name}</strong>
        <span class="badge ${index === state.leaderIndex ? "mint" : ""}">
          ${index === state.leaderIndex ? "리더" : "편집 대상"}
        </span>
      </div>
      <p class="muted">${character.rarity} · ${character.role} · 사거리 ${character.range}</p>
      <div class="stat-row">
        <span>공격 ${character.attack}</span>
        <span>체력 ${character.maxHp}</span>
        <span>속도 ${(character.speed * 100).toFixed(0)}%</span>
      </div>
      <div class="health-row">
        <span>${character.alive ? "HP" : "전투 불능"}</span>
        <span>${Math.max(0, Math.ceil(character.hp))} / ${character.maxHp}</span>
      </div>
      <div class="health-track">
        <div class="health-fill" style="width: ${healthPercent}%"></div>
      </div>
    `;
    elements.partySlots.appendChild(card);
  });

  const totalAttack = stats.reduce((sum, character) => sum + character.attack, 0);
  const totalHp = stats.reduce((sum, character) => sum + character.maxHp, 0);
  elements.partySummary.textContent = `현재 편집 슬롯은 ${state.editSlot + 1}번입니다. 보유 캐릭터를 눌러 해당 슬롯을 교체할 수 있습니다. 파티 총합 공격력 ${totalAttack}, 총합 체력 ${totalHp}.`;
}

function renderRoster() {
  elements.rosterGrid.innerHTML = "";

  const cards = Object.keys(state.owned)
    .sort((left, right) => {
      const a = CHARACTER_BY_ID[left];
      const b = CHARACTER_BY_ID[right];
      const rarityDiff = RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity];
      if (rarityDiff !== 0) return rarityDiff;
      return a.name.localeCompare(b.name, "ko");
    })
    .map((id) => {
      const character = buildCharacterStats(id);
      const inParty = state.partySlots.includes(id);
      const record = state.owned[id];

      const card = document.createElement("div");
      card.className = `roster-card${inParty ? " in-party" : ""}`;
      card.innerHTML = `
        <div class="card-top">
          <strong>${character.name}</strong>
          <span class="badge">${character.rarity}</span>
        </div>
        <p class="muted">${character.role} · 공격 ${character.attack} · 체력 ${character.maxHp}</p>
        <div class="stat-row">
          <span>사거리 ${character.range}</span>
          <span>보유 ${record.copies}장</span>
          <span>${inParty ? "편성 중" : "대기 중"}</span>
        </div>
      `;

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = state.room?.status === "running" ? "전투 중 잠금" : `${state.editSlot + 1}번 슬롯에 배치`;
      button.disabled = state.room?.status === "running";
      button.addEventListener("click", () => assignCharacterToSlot(id, state.editSlot));
      card.appendChild(button);
      return card;
    });

  cards.forEach((card) => elements.rosterGrid.appendChild(card));
}

function renderLogs() {
  elements.logList.innerHTML = "";
  state.logs.slice(0, 10).forEach((message) => {
    const item = document.createElement("div");
    item.className = "log-item";
    item.textContent = message;
    elements.logList.appendChild(item);
  });
}

function renderButtons() {
  const running = state.room?.status === "running";
  const stageCleared = state.room?.status === "cleared";

  elements.startStageBtn.disabled = running || state.stage > STAGE_LIMIT;
  elements.nextStageBtn.disabled = !stageCleared || state.stage > STAGE_LIMIT;
  elements.attackBtn.disabled = !running;
  elements.skillBtn.disabled = !running;
  elements.summonOneBtn.disabled = state.gems < SUMMON_COST;
  elements.summonTenBtn.disabled = state.gems < SUMMON_TEN_COST;

  if (state.skillCooldown > 0) {
    elements.cooldownBadge.textContent = `협공 스킬 ${state.skillCooldown.toFixed(1)}초`;
  } else if (state.attackCooldown > 0) {
    elements.cooldownBadge.textContent = `기본 공격 ${state.attackCooldown.toFixed(1)}초`;
  } else {
    elements.cooldownBadge.textContent = "공격 준비 완료";
  }
}

function startStage() {
  if (state.stage > STAGE_LIMIT) return;

  state.room = {
    stage: state.stage,
    status: "running",
    group: { x: canvas.width / 2, y: canvas.height * 0.75 },
    party: state.partySlots.map((id, slotIndex) => createPartyUnit(id, slotIndex)),
    enemies: createEnemiesForStage(state.stage),
    introTimer: 1.4,
  };
  state.attackCooldown = 0;
  state.skillCooldown = 0;
  state.effects = [];

  pushLog(
    `${state.stage}스테이지 시작${isBossStage(state.stage) ? " · 보스전" : ""}`,
  );
  renderUI();
}

function resetRun() {
  state.stage = 1;
  state.clearedStage = 0;
  state.room = null;
  state.attackCooldown = 0;
  state.skillCooldown = 0;
  state.effects = [];
  pushLog("원정을 처음부터 다시 시작했습니다.");
  renderUI();
}

function createPartyUnit(id) {
  const stats = buildCharacterStats(id);
  return {
    ...stats,
    hp: stats.maxHp,
    alive: true,
    hurtTimer: 0,
  };
}

function buildCharacterStats(id) {
  const base = CHARACTER_BY_ID[id];
  const copies = state.owned[id]?.copies || 1;
  const boost = 1 + (copies - 1) * 0.12;
  return {
    ...base,
    attack: Math.round(base.attack * boost),
    maxHp: Math.round(base.hp * boost),
  };
}

function createEnemiesForStage(stage) {
  const enemies = [];
  const centerX = canvas.width / 2;
  const topY = 96;

  if (isBossStage(stage)) {
    enemies.push({
      id: `boss-${stage}`,
      name: stage === STAGE_LIMIT ? "타워 가디언" : "설탕 골렘 보스",
      x: centerX,
      y: 120,
      hp: 430 + stage * 145,
      maxHp: 430 + stage * 145,
      attack: 18 + stage * 2,
      speed: 58 + stage * 2,
      size: 36,
      color: "#b84d42",
      isBoss: true,
      hitCooldown: 0,
      skillCooldown: 1.8,
      hurtTimer: 0,
      alive: true,
    });

    const minionCount = stage >= 10 ? 2 : 1;
    for (let index = 0; index < minionCount; index += 1) {
      enemies.push(createMob(stage, index, 260 + index * 360, topY + 60));
    }
    return enemies;
  }

  const count = Math.min(3 + Math.floor((stage - 1) / 2), 6);
  for (let index = 0; index < count; index += 1) {
    const columns = count > 4 ? 3 : 2;
    const row = Math.floor(index / columns);
    const column = index % columns;
    const x = 220 + column * 250 + row * 50;
    const y = 110 + row * 85;
    enemies.push(createMob(stage, index, x, y));
  }
  return enemies;
}

function createMob(stage, index, x, y) {
  const mobNames = ["젤리 슬라임", "와플 배트", "쿠키 도적", "팬케이크 비스트"];
  return {
    id: `mob-${stage}-${index}`,
    name: mobNames[index % mobNames.length],
    x,
    y,
    hp: 110 + stage * 42,
    maxHp: 110 + stage * 42,
    attack: 10 + stage * 1.8,
    speed: 70 + stage * 4,
    size: 22,
    color: ["#ef9a5a", "#6cc0e5", "#8d7fea", "#8b6f5b"][index % 4],
    isBoss: false,
    hitCooldown: 0,
    skillCooldown: 0,
    hurtTimer: 0,
    alive: true,
  };
}

function gameLoop(timestamp) {
  if (!state.lastFrame) state.lastFrame = timestamp;
  const delta = Math.min((timestamp - state.lastFrame) / 1000, 0.033);
  state.lastFrame = timestamp;

  update(delta);
  draw();
  window.requestAnimationFrame(gameLoop);
}

function update(delta) {
  state.attackCooldown = Math.max(0, state.attackCooldown - delta);
  state.skillCooldown = Math.max(0, state.skillCooldown - delta);
  state.effects = state.effects.filter((effect) => (effect.life -= delta) > 0);

  if (!state.room) {
    renderButtons();
    return;
  }

  state.room.introTimer = Math.max(0, state.room.introTimer - delta);

  state.room.party.forEach((member) => {
    member.hurtTimer = Math.max(0, member.hurtTimer - delta);
  });

  state.room.enemies.forEach((enemy) => {
    enemy.hitCooldown = Math.max(0, enemy.hitCooldown - delta);
    enemy.skillCooldown = Math.max(0, enemy.skillCooldown - delta);
    enemy.hurtTimer = Math.max(0, enemy.hurtTimer - delta);
  });

  if (state.room.status !== "running") {
    renderButtons();
    return;
  }

  updatePartyMovement(delta);
  updateEnemyBehavior(delta);
  resolveOutcome();
  renderPartySlots();
  renderButtons();
}

function updatePartyMovement(delta) {
  const room = state.room;
  const x = (state.controls.right ? 1 : 0) - (state.controls.left ? 1 : 0);
  const y = (state.controls.down ? 1 : 0) - (state.controls.up ? 1 : 0);
  const magnitude = Math.hypot(x, y);

  if (magnitude === 0) return;

  const leader = room.party[state.leaderIndex];
  if (!leader || !leader.alive) return;

  const speed = 155 * leader.speed;
  room.group.x = clamp(room.group.x + (x / magnitude) * speed * delta, 60, canvas.width - 60);
  room.group.y = clamp(room.group.y + (y / magnitude) * speed * delta, 80, canvas.height - 60);
}

function updateEnemyBehavior(delta) {
  const room = state.room;
  const layout = getPartyLayout(room.group);

  room.enemies.forEach((enemy) => {
    if (!enemy.alive) return;

    const targetInfo = findNearestLivingPartyMember(enemy, layout);
    if (!targetInfo) return;

    const dx = targetInfo.position.x - enemy.x;
    const dy = targetInfo.position.y - enemy.y;
    const distance = Math.hypot(dx, dy);

    if (enemy.isBoss && enemy.skillCooldown === 0 && distance < 160) {
      enemy.skillCooldown = 3.4;
      state.room.party.forEach((member) => {
        if (!member.alive) return;
        member.hp = Math.max(0, member.hp - enemy.attack * 0.88);
        member.hurtTimer = 0.18;
        if (member.hp === 0) member.alive = false;
      });
      state.effects.push({
        type: "burst",
        x: enemy.x,
        y: enemy.y,
        radius: 180,
        life: 0.34,
        color: "rgba(255, 123, 84, 0.4)",
      });
      pushLog(`${enemy.name}의 광역 강타!`);
      return;
    }

    if (distance > enemy.size + 20) {
      enemy.x += (dx / distance) * enemy.speed * delta;
      enemy.y += (dy / distance) * enemy.speed * delta;
      return;
    }

    if (enemy.hitCooldown > 0) return;

    enemy.hitCooldown = enemy.isBoss ? 1.05 : 0.82;
    targetInfo.member.hp = Math.max(0, targetInfo.member.hp - enemy.attack);
    targetInfo.member.hurtTimer = 0.2;
    if (targetInfo.member.hp === 0) {
      targetInfo.member.alive = false;
      pushLog(`${targetInfo.member.name} 전투 불능`);
    }

    state.effects.push({
      type: "strike",
      x1: enemy.x,
      y1: enemy.y,
      x2: targetInfo.position.x,
      y2: targetInfo.position.y,
      width: enemy.isBoss ? 8 : 4,
      life: 0.14,
      color: "rgba(184, 77, 66, 0.72)",
    });
  });
}

function triggerAttack() {
  const room = state.room;
  if (!room || room.status !== "running" || state.attackCooldown > 0) return;

  state.attackCooldown = ATTACK_COOLDOWN;
  const layout = getPartyLayout(room.group);
  let hitCount = 0;

  room.party.forEach((member, index) => {
    if (!member.alive) return;

    const origin = layout[index];
    const target = findNearestEnemy(origin);
    if (!target) return;

    const distance = getDistance(origin.x, origin.y, target.x, target.y);
    const extraReach =
      member.role === "궁수" || member.role === "마도사" || member.role === "지원가"
        ? 90
        : 0;

    if (distance > member.range + extraReach) return;

    const critical = Math.random() < member.crit;
    const roleBonus =
      member.role === "전사" && target.isBoss
        ? 1.18
        : member.role === "암살자"
          ? 1.08
          : 1;
    const damage = Math.round(
      member.attack * roleBonus * (critical ? 1.7 : 1) * (0.92 + Math.random() * 0.16),
    );

    applyDamageToEnemy(target, damage);
    state.effects.push({
      type: "strike",
      x1: origin.x,
      y1: origin.y,
      x2: target.x,
      y2: target.y,
      width: critical ? 7 : 4,
      life: 0.16,
      color: critical ? "#ffe082" : member.color,
    });
    hitCount += 1;
  });

  if (hitCount === 0) {
    pushLog("사거리 안에 적이 없습니다.");
  }
  resolveOutcome();
  renderPartySlots();
  renderButtons();
}

function triggerSkill() {
  const room = state.room;
  if (!room || room.status !== "running" || state.skillCooldown > 0) return;

  state.skillCooldown = SKILL_COOLDOWN;
  const layout = getPartyLayout(room.group);
  let healed = 0;

  room.party.forEach((member, index) => {
    if (!member.alive) return;

    const origin = layout[index];
    const healAmount = Math.round(member.maxHp * 0.14);
    member.hp = Math.min(member.maxHp, member.hp + healAmount);
    healed += healAmount;

    room.enemies.forEach((enemy) => {
      if (!enemy.alive) return;
      const distance = getDistance(origin.x, origin.y, enemy.x, enemy.y);
      const radius =
        member.role === "마도사" ? 210 : member.role === "지원가" ? 175 : 150;

      if (distance <= radius) {
        const damage = Math.round(member.attack * 1.36);
        applyDamageToEnemy(enemy, damage);
      }
    });

    state.effects.push({
      type: "burst",
      x: origin.x,
      y: origin.y,
      radius: 170,
      life: 0.34,
      color: `${member.color}55`,
    });
  });

  pushLog(`협공 스킬 발동 · 파티 회복 ${healed}`);
  resolveOutcome();
  renderPartySlots();
  renderButtons();
}

function applyDamageToEnemy(enemy, damage) {
  enemy.hp = Math.max(0, enemy.hp - damage);
  enemy.hurtTimer = 0.12;
  if (enemy.hp === 0) enemy.alive = false;
}

function resolveOutcome() {
  if (!state.room || state.room.status !== "running") return;

  const hasLivingEnemy = state.room.enemies.some((enemy) => enemy.alive);
  const hasLivingParty = state.room.party.some((member) => member.alive);

  if (!hasLivingParty) {
    state.room.status = "failed";
    pushLog(`${state.room.stage}스테이지 실패. 다시 도전하세요.`);
    renderUI();
    return;
  }

  if (!hasLivingEnemy) {
    const clearedStage = state.room.stage;
    const reward = 120 + clearedStage * 35 + (isBossStage(clearedStage) ? 180 : 0);
    state.gems += reward;
    state.clearedStage = Math.max(state.clearedStage, clearedStage);

    if (clearedStage === STAGE_LIMIT) {
      state.stage = STAGE_LIMIT + 1;
      state.room.status = "cleared-final";
      pushLog(`최종 스테이지 클리어! 크리스탈 ${reward} 획득`);
    } else {
      state.stage = clearedStage + 1;
      state.room.status = "cleared";
      pushLog(`${clearedStage}스테이지 클리어! 크리스탈 ${reward} 획득`);
    }
    renderUI();
  }
}

function summon(count) {
  const cost = count === 10 ? SUMMON_TEN_COST : SUMMON_COST;
  if (state.gems < cost) {
    pushLog("크리스탈이 부족합니다.");
    renderUI();
    return;
  }

  state.gems -= cost;
  const results = [];

  for (let index = 0; index < count; index += 1) {
    const character = rollCharacter();
    if (state.owned[character.id]) {
      state.owned[character.id].copies += 1;
    } else {
      state.owned[character.id] = { copies: 1 };
    }
    results.push(`${character.name} (${character.rarity})`);
  }

  state.lastPullResult = results.join(" / ");
  pushLog(`${count}회 뽑기 완료`);
  renderUI();
}

function rollCharacter() {
  const roll = Math.random();
  let cursor = 0;
  let selectedRarity = "Common";

  for (const bucket of RARITY_RATES) {
    cursor += bucket.rate;
    if (roll <= cursor) {
      selectedRarity = bucket.rarity;
      break;
    }
  }

  const candidates = CHARACTER_POOL.filter(
    (character) => character.rarity === selectedRarity,
  );
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function assignCharacterToSlot(characterId, slotIndex) {
  if (state.room?.status === "running") return;

  const occupiedIndex = state.partySlots.indexOf(characterId);
  if (occupiedIndex >= 0) {
    const temp = state.partySlots[slotIndex];
    state.partySlots[slotIndex] = characterId;
    state.partySlots[occupiedIndex] = temp;
  } else {
    state.partySlots[slotIndex] = characterId;
  }

  pushLog(`${CHARACTER_BY_ID[characterId].name}을(를) ${slotIndex + 1}번 슬롯에 배치했습니다.`);
  renderUI();
}

function setLeaderAndEditSlot(slotIndex) {
  state.leaderIndex = slotIndex;
  state.editSlot = slotIndex;
  renderPartySlots();
  renderStageInfo();
}

function getPartyLayout(group) {
  const layout = [];
  const supportOffsets = [
    { x: -38, y: 28 },
    { x: 38, y: 28 },
  ];
  let supportCursor = 0;

  for (let index = 0; index < 3; index += 1) {
    if (index === state.leaderIndex) {
      layout[index] = { x: group.x, y: group.y - 12 };
      continue;
    }

    const offset = supportOffsets[supportCursor];
    supportCursor += 1;
    layout[index] = { x: group.x + offset.x, y: group.y + offset.y };
  }

  return layout;
}

function findNearestEnemy(origin) {
  const enemies = state.room?.enemies || [];
  let best = null;
  let bestDistance = Infinity;

  enemies.forEach((enemy) => {
    if (!enemy.alive) return;
    const distance = getDistance(origin.x, origin.y, enemy.x, enemy.y);
    if (distance < bestDistance) {
      best = enemy;
      bestDistance = distance;
    }
  });

  return best;
}

function findNearestLivingPartyMember(enemy, layout) {
  let best = null;
  let bestDistance = Infinity;

  state.room.party.forEach((member, index) => {
    if (!member.alive) return;
    const position = layout[index];
    const distance = getDistance(enemy.x, enemy.y, position.x, position.y);
    if (distance < bestDistance) {
      best = { member, position };
      bestDistance = distance;
    }
  });

  return best;
}

function draw() {
  ctx.imageSmoothingEnabled = false;
  drawBackdrop();

  if (!state.room) {
    drawLobbyMessage();
    return;
  }

  drawArena();
  drawEffects();
  drawEnemies();
  drawParty();
  drawArenaOverlay();
}

function drawBackdrop() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#fff5df");
  gradient.addColorStop(1, "#f1cf9b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.strokeStyle = "rgba(120, 84, 54, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLobbyMessage() {
  ctx.save();
  ctx.fillStyle = "rgba(255, 251, 244, 0.92)";
  ctx.fillRect(140, 150, canvas.width - 280, 220);
  ctx.strokeStyle = "rgba(120, 84, 54, 0.2)";
  ctx.lineWidth = 2;
  ctx.strokeRect(140, 150, canvas.width - 280, 220);

  ctx.textAlign = "center";
  ctx.fillStyle = "#453223";
  ctx.font = 'bold 32px "Avenir Next", "Noto Sans KR", sans-serif';
  ctx.fillText("스테이지를 시작해 직접 움직여 보세요", canvas.width / 2, 230);
  ctx.font = '20px "Avenir Next", "Noto Sans KR", sans-serif';
  ctx.fillStyle = "#705b49";
  ctx.fillText("보스는 5단계마다 등장합니다. 파티 슬롯과 리더를 바꿔가며 테스트할 수 있습니다.", canvas.width / 2, 280);
  ctx.fillText("키보드: WASD / Space / Q / 1,2,3", canvas.width / 2, 320);
  ctx.restore();
}

function drawArena() {
  ctx.save();
  ctx.fillStyle = "rgba(255, 241, 221, 0.72)";
  ctx.fillRect(26, 26, canvas.width - 52, canvas.height - 52);

  ctx.strokeStyle = "rgba(120, 84, 54, 0.18)";
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

  ctx.fillStyle = "rgba(65, 179, 162, 0.12)";
  ctx.beginPath();
  ctx.ellipse(canvas.width / 2, canvas.height - 108, 150, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPixelShadow(x, y, width, height, alpha = 0.14) {
  ctx.save();
  ctx.fillStyle = `rgba(63, 39, 28, ${alpha})`;
  ctx.fillRect(Math.round(x - width / 2), Math.round(y - height / 2), width, height);
  ctx.restore();
}

function drawPixelSprite(centerX, centerY, scale, pattern, palette) {
  const width = pattern[0].length * scale;
  const height = pattern.length * scale;
  const startX = Math.round(centerX - width / 2);
  const startY = Math.round(centerY - height / 2);

  for (let row = 0; row < pattern.length; row += 1) {
    for (let column = 0; column < pattern[row].length; column += 1) {
      const key = pattern[row][column];
      if (key === ".") continue;
      ctx.fillStyle = palette[key] || palette.B;
      ctx.fillRect(startX + column * scale, startY + row * scale, scale, scale);
    }
  }

  return { width, height, startX, startY };
}

function shadeColor(hex, amount) {
  const normalized = hex.replace("#", "");
  const size = normalized.length === 3 ? 1 : 2;
  const channels = [];

  for (let index = 0; index < 3; index += 1) {
    const slice = normalized.slice(index * size, index * size + size);
    const value = parseInt(size === 1 ? slice + slice : slice, 16);
    channels.push(clamp(value + amount, 0, 255));
  }

  return `rgb(${channels[0]}, ${channels[1]}, ${channels[2]})`;
}

function getPartyPalette(member, isLeader) {
  const baseColor = member.hurtTimer > 0 ? "#fff2c7" : member.color;
  return {
    O: "#35241a",
    D: shadeColor(baseColor, -35),
    B: baseColor,
    L: shadeColor(baseColor, 24),
    A: isLeader ? "#ffe38f" : "#f6f1e6",
    S: "#f3cfb0",
  };
}

function getEnemyPalette(enemy) {
  const baseColor = enemy.hurtTimer > 0 ? "#fff5cc" : enemy.color;
  return {
    O: enemy.isBoss ? "#5b201b" : "#35241a",
    D: shadeColor(baseColor, -38),
    B: baseColor,
    L: shadeColor(baseColor, 18),
    A: enemy.isBoss ? "#ffd36c" : "#f0e6d8",
    S: enemy.isBoss ? "#f0b489" : "#e7bf97",
  };
}

const PARTY_PIXEL_PATTERN = [
  "..OOO..",
  ".OSSSO.",
  "OSBBBBO",
  "OSLALSO",
  ".OBBBBO",
  ".ODDDO.",
  ".OD.DO.",
  ".OD.DO.",
  "OOD.OOO",
];

const ENEMY_PIXEL_PATTERN = [
  ".OOOO.",
  "OSSSSO",
  "OBBBBO",
  "OBALBO",
  ".ODDD.",
  ".ODDO.",
  "OODDOO",
];

const BOSS_PIXEL_PATTERN = [
  "...OOOO...",
  "..OSSSSO..",
  ".OSBBBBSO.",
  ".OBBLLBBO.",
  "OOBBAABBOO",
  ".OODDDDDO.",
  ".OOD..DOO.",
  "..OD..DO..",
  ".OOD..DOO.",
  "OOO....OOO",
];

function drawEnemies() {
  state.room.enemies.forEach((enemy) => {
    if (!enemy.alive && enemy.hp === 0) return;

    ctx.save();
    ctx.globalAlpha = enemy.alive ? 1 : 0.35;
    const pattern = enemy.isBoss ? BOSS_PIXEL_PATTERN : ENEMY_PIXEL_PATTERN;
    const scale = enemy.isBoss ? 6 : 5;
    const palette = getEnemyPalette(enemy);
    const spriteHeight = pattern.length * scale;
    const barWidth = enemy.isBoss ? 78 : 58;

    drawPixelShadow(enemy.x, enemy.y + spriteHeight / 2 - 4, enemy.isBoss ? 70 : 48, enemy.isBoss ? 14 : 10, enemy.isBoss ? 0.2 : 0.14);
    drawPixelSprite(enemy.x, enemy.y, scale, pattern, palette);

    drawHealthBar(enemy.x - barWidth / 2, enemy.y - spriteHeight / 2 - 16, barWidth, 7, enemy.hp, enemy.maxHp);
    ctx.fillStyle = "#3f2c20";
    ctx.font = '13px "Avenir Next", "Noto Sans KR", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(enemy.name, enemy.x, enemy.y + spriteHeight / 2 + 18);
    ctx.restore();
  });
}

function drawParty() {
  const layout = getPartyLayout(state.room.group);

  state.room.party.forEach((member, index) => {
    const position = layout[index];
    ctx.save();
    ctx.globalAlpha = member.alive ? 1 : 0.28;
    const isLeader = index === state.leaderIndex;
    const scale = isLeader ? 5 : 4;
    const palette = getPartyPalette(member, isLeader);
    const spriteHeight = PARTY_PIXEL_PATTERN.length * scale;
    const barWidth = isLeader ? 64 : 56;

    drawPixelShadow(position.x, position.y + spriteHeight / 2 - 4, isLeader ? 54 : 42, isLeader ? 12 : 10, isLeader ? 0.18 : 0.12);
    drawPixelSprite(position.x, position.y, scale, PARTY_PIXEL_PATTERN, palette);

    drawHealthBar(position.x - barWidth / 2, position.y - spriteHeight / 2 - 14, barWidth, 7, member.hp, member.maxHp);
    ctx.fillStyle = "#3f2c20";
    ctx.font = '13px "Avenir Next", "Noto Sans KR", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(member.name, position.x, position.y + spriteHeight / 2 + 16);
    ctx.restore();
  });
}

function drawArenaOverlay() {
  ctx.save();
  ctx.fillStyle = "rgba(255, 252, 245, 0.84)";
  ctx.fillRect(24, 18, 170, 42);
  ctx.fillRect(canvas.width - 244, 18, 220, 42);
  ctx.fillStyle = "#4a3828";
  ctx.font = 'bold 18px "Avenir Next", "Noto Sans KR", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText(`Stage ${state.room.stage}`, 38, 45);
  ctx.textAlign = "right";
  ctx.fillText(
    `${state.room.enemies.filter((enemy) => enemy.alive).length} Enemies Left`,
    canvas.width - 38,
    45,
  );

  if (state.room.introTimer > 0) {
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(74, 56, 40, 0.85)";
    ctx.font = 'bold 36px "Avenir Next", "Noto Sans KR", sans-serif';
    ctx.fillText(
      isBossStage(state.room.stage) ? `BOSS STAGE ${state.room.stage}` : `STAGE ${state.room.stage}`,
      canvas.width / 2,
      76,
    );
  }

  if (state.room.status === "failed") {
    drawCenterBanner("전투 실패", "리더와 파티 조합을 바꿔서 다시 도전해보세요.");
  } else if (state.room.status === "cleared") {
    drawCenterBanner("스테이지 클리어", "다음 스테이지 버튼으로 이어서 진행할 수 있습니다.");
  } else if (state.room.status === "cleared-final") {
    drawCenterBanner("데모 맵 완전 클리어", "이제 실제 맵 구성과 스킬 세부화를 붙이면 됩니다.");
  }
  ctx.restore();
}

function drawCenterBanner(title, subtitle) {
  ctx.save();
  ctx.fillStyle = "rgba(255, 249, 240, 0.92)";
  ctx.fillRect(220, 190, canvas.width - 440, 140);
  ctx.strokeStyle = "rgba(120, 84, 54, 0.2)";
  ctx.lineWidth = 2;
  ctx.strokeRect(220, 190, canvas.width - 440, 140);
  ctx.textAlign = "center";
  ctx.fillStyle = "#4a3828";
  ctx.font = 'bold 30px "Avenir Next", "Noto Sans KR", sans-serif';
  ctx.fillText(title, canvas.width / 2, 245);
  ctx.font = '18px "Avenir Next", "Noto Sans KR", sans-serif';
  ctx.fillStyle = "#705b49";
  ctx.fillText(subtitle, canvas.width / 2, 282);
  ctx.restore();
}

function drawEffects() {
  state.effects.forEach((effect) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, effect.life * 2.6);
    if (effect.type === "strike") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = effect.width;
      ctx.beginPath();
      ctx.moveTo(effect.x1, effect.y1);
      ctx.lineTo(effect.x2, effect.y2);
      ctx.stroke();
    } else if (effect.type === "burst") {
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, effect.radius * (1 - effect.life / 0.34), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  });
}

function drawHealthBar(x, y, width, height, value, maxValue) {
  ctx.save();
  ctx.fillStyle = "rgba(63, 39, 28, 0.18)";
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = "#ff8a5b";
  ctx.fillRect(x, y, width * clamp(value / maxValue, 0, 1), height);
  ctx.restore();
}

function isBossStage(stage) {
  return stage % 5 === 0;
}

function pushLog(message) {
  state.logs.unshift(message);
  state.logs = state.logs.slice(0, 20);
  renderLogs();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getDistance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

init();
