
"use strict";

// ========================================
// 1. 中英文戰鬥單字
// ========================================

const words = {
  en: {
    easy: [
      "cat", "dog", "sun", "tree", "book",
      "fish", "bird", "moon", "star", "water"
    ],
    normal: [
      "apple", "forest", "dragon", "castle",
      "slime", "sword", "magic", "knight"
    ],
    hard: [
      "monster", "adventure", "skeleton",
      "warrior", "dangerous", "powerful"
    ],
    hell: [
      "battlefield", "extraordinary",
      "thunderstorm", "unbelievable",
      "legendary adventure"
    ]
  },
  zh: {
    easy: [
      "天空", "森林", "勇者", "魔法",
      "史萊姆", "星星", "月亮", "寶箱"
    ],
    normal: [
      "史萊姆王", "冒險者", "魔法師",
      "神秘寶箱", "黑暗森林", "勇者之劍"
    ],
    hard: [
      "神秘森林", "強大魔法師",
      "史萊姆軍團", "勇者的冒險",
      "傳說中的武器"
    ],
    hell: [
      "守護史萊姆的最後希望",
      "勇者踏上未知的冒險旅程",
      "史萊姆王國最後的防線"
    ]
  }
};

// ========================================
// 2. 戰鬥難度與獎勵
// ========================================

const settings = {
  easy: {
    count: 1,
    seconds: 8,
    hp: 30,
    power: 20
  },
  normal: {
    count: 2,
    seconds: 7,
    hp: 100,
    power: 50
  },
  hard: {
    count: 3,
    seconds: 6,
    hp: 200,
    power: 125
  },
  hell: {
    count: 3,
    seconds: 5,
    hp: 500,
    power: 500
  }
};

const battleRewards = {
  easy: 10,
  normal: 50,
  hard: 200,
  hell: 800
};

// ========================================
// 3. 史萊姆商店資料
// ========================================

const slimeShop = {
  green: {
    name: "綠色史萊姆",
    icon: "🟢",
    price: 20,
    dropPrice: 5,
    powerMin: 10,
    powerMax: 50,
    hpMin: 21,
    hpMax: 100
  },
  blue: {
    name: "藍色史萊姆",
    icon: "🔵",
    price: 40,
    dropPrice: 10,
    powerMin: 51,
    powerMax: 150,
    hpMin: 101,
    hpMax: 250
  },
  red: {
    name: "紅色史萊姆",
    icon: "🔴",
    price: 200,
    dropPrice: 50,
    powerMin: 151,
    powerMax: 500,
    hpMin: 251,
    hpMax: 500
  },
  yellow: {
    name: "黃色史萊姆",
    icon: "🟡",
    price: 800,
    dropPrice: 200,
    powerMin: 501,
    powerMax: 4000,
    hpMin: 1000,
    hpMax: 4000
  }
};

// ========================================
// 4. 農場擴建資料
// ========================================

const farmUpgrades = [
  { level: 1, capacity: 5, cost: 0 },
  { level: 2, capacity: 10, cost: 200 },
  { level: 3, capacity: 15, cost: 500 },
  { level: 4, capacity: 20, cost: 1000 }
];

// ========================================
// 5. 訓練場資料
// ========================================

const trainingSettings = {
  green: {
    cost: 5,
    powerGain: 2,
    hpGain: 5
  },
  blue: {
    cost: 15,
    powerGain: 5,
    hpGain: 10
  },
  red: {
    cost: 50,
    powerGain: 10,
    hpGain: 20
  },
  yellow: {
    cost: 150,
    powerGain: 25,
    hpGain: 50
  }
};

// ========================================
// 6. 遊戲初始資料
// ========================================

// 目前沿用之前的三隻測試史萊姆
let slimes = [
  {
    name: "綠色史萊姆",
    icon: "🟢",
    power: 50,
    hp: 100,
    maxHp: 100
  }
];

let coins = 0;

let farmLevel = 1;
let farmCapacity = 5;

let trainingOwned = false;
let autoCollectorOwned = false;

let farmDrops = {
  green: 0,
  blue: 0,
  red: 0,
  yellow: 0
};

let warehouseDrops = {
  green: 0,
  blue: 0,
  red: 0,
  yellow: 0
};

let productionCountdown = 20;

// 戰鬥資料
let selectedSlimes = [];
let enemies = [];

let language = "en";
let difficulty = "easy";
let currentWord = "";

let correctCount = 0;
let battleActive = false;
let attackTimer = null;
let isComposing = false;

// 存檔資料
const SAVE_KEY = "slimeGameSaveV1";
let resettingGame = false;

// ========================================
// 7. HTML 元素
// ========================================

const setup = document.getElementById("setup");
const battle = document.getElementById("battle");
const answerInput = document.getElementById("answer");

// ========================================
// 8. 共用函式
// ========================================

function randomNumber(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
}

function randomAlive(team) {
  const alive = team.filter(
    character => character.hp > 0
  );

  if (alive.length === 0) return null;

  return alive[
    randomNumber(0, alive.length - 1)
  ];
}

function slimeColor(slime) {
  if (slime.icon === "🟢") return "green";
  if (slime.icon === "🔵") return "blue";
  if (slime.icon === "🔴") return "red";
  if (slime.icon === "🟡") return "yellow";
  return null;
}

function updateCoins() {
  document.getElementById("coins").textContent = coins;
}

// ========================================
// 9. 顯示所有遊戲資料
// ========================================

function refreshGame() {
  renderFarm();
  renderShop();
  renderTeamSelection();
}

function renderFarm() {
  document.getElementById("farmCapacity").textContent =
    `${slimes.length} / ${farmCapacity}`;

  const container = document.getElementById("farmSlimes");
  container.innerHTML = "";

  slimes.forEach(slime => {
    const card = document.createElement("div");
    card.className = "farm-slime";

    const fighting =
      battleActive && selectedSlimes.includes(slime);

    card.textContent =
      `${slime.icon} ${slime.name}` +
      `｜戰力 ${slime.power}` +
      `｜HP ${slime.maxHp}` +
      (fighting ? "｜⚔️ 出戰中" : "｜🏡 休息中");

    container.appendChild(card);
  });

  document.getElementById("farmSlimeDrops").textContent =
    `🟢 ${farmDrops.green}　` +
    `🔵 ${farmDrops.blue}　` +
    `🔴 ${farmDrops.red}　` +
    `🟡 ${farmDrops.yellow}`;

  document.getElementById("warehouse").textContent =
    `🟢 ${warehouseDrops.green}　` +
    `🔵 ${warehouseDrops.blue}　` +
    `🔴 ${warehouseDrops.red}　` +
    `🟡 ${warehouseDrops.yellow}`;

  document.getElementById("productionTimer").textContent =
    `距離下次產生黏液：${productionCountdown} 秒`;

  renderSellSlimes();
  renderFarmUpgrade();
}

// ========================================
// 10. 選擇出戰史萊姆
// ========================================

function renderTeamSelection() {
  const container =
    document.getElementById("teamSelection");

  const message =
    document.getElementById("teamMessage");

  container.innerHTML = "";

  selectedSlimes = selectedSlimes.filter(
    slime => slimes.includes(slime)
  );

  slimes.forEach((slime, index) => {
    const label = document.createElement("label");
    label.className = "team-option";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = index;

    checkbox.checked = selectedSlimes.includes(slime);
    checkbox.disabled = battleActive;

    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        if (selectedSlimes.length >= 3) {
          checkbox.checked = false;
          message.textContent =
            "最多只能選擇 3 隻史萊姆！";
          return;
        }

        selectedSlimes.push(slime);
      } else {
        selectedSlimes = selectedSlimes.filter(
          item => item !== slime
        );
      }

      message.textContent =
        `已選擇 ${selectedSlimes.length} / 3 隻`;
    });

    label.appendChild(checkbox);

    label.append(
      ` ${slime.icon} ${slime.name}` +
      `｜戰力 ${slime.power}` +
      `｜HP ${slime.maxHp}`
    );

    container.appendChild(label);
  });

  message.textContent =
    `已選擇 ${selectedSlimes.length} / 3 隻`;
}

// ========================================
// 11. 黏液生產
// ========================================

function produceSlimeDrops() {
  slimes.forEach(slime => {
    // 正在出戰的史萊姆不產生黏液
    if (
      battleActive &&
      selectedSlimes.includes(slime)
    ) {
      return;
    }

    const color = slimeColor(slime);

    if (!color) return;

    if (autoCollectorOwned) {
      warehouseDrops[color]++;
    } else {
      farmDrops[color]++;
    }
  });

  renderFarm();
  renderShop();
  saveGame();
}

// 手動採收全部黏液
function collectDrops() {
  let total = 0;

  Object.keys(farmDrops).forEach(color => {
    total += farmDrops[color];

    warehouseDrops[color] += farmDrops[color];
    farmDrops[color] = 0;
  });

  renderFarm();
  renderShop();
  saveGame();

  alert(
    total > 0
      ? `採收成功！獲得 ${total} 個黏液。`
      : "目前沒有可以採收的黏液。"
  );
}

// ========================================
// 12. 顯示商店
// ========================================

function renderShop() {
  const sellContainer =
    document.getElementById("sellDrops");

  const buyContainer =
    document.getElementById("buySlimes");

  sellContainer.innerHTML = "";
  buyContainer.innerHTML = "";

  Object.entries(slimeShop).forEach(([color, item]) => {
    // 出售黏液
    const sellRow = document.createElement("div");
    sellRow.className = "shop-item";

    const sellText = document.createElement("span");
    sellText.textContent =
      `${item.icon} 黏液 × ${warehouseDrops[color]}` +
      `｜每個 $${item.dropPrice}`;

    const sellButton = document.createElement("button");
    sellButton.textContent = "出售";
    sellButton.disabled = warehouseDrops[color] <= 0;

    sellButton.addEventListener("click", () => {
      sellDrops(color);
    });

    sellRow.append(sellText, sellButton);
    sellContainer.appendChild(sellRow);

    // 購買史萊姆
    const buyRow = document.createElement("div");
    buyRow.className = "shop-item";

    const buyText = document.createElement("span");
    buyText.textContent =
      `${item.icon} ${item.name}｜$${item.price}`;

    const buyButton = document.createElement("button");
    buyButton.textContent = "購買";

    buyButton.disabled =
      coins < item.price ||
      slimes.length >= farmCapacity;

    buyButton.addEventListener("click", () => {
      buySlime(color);
    });

    buyRow.append(buyText, buyButton);
    buyContainer.appendChild(buyRow);
  });

  updateCoins();
  renderFarmUpgrade();
  renderTraining();
  renderAutoCollector();
}

// ========================================
// 13. 出售黏液
// ========================================

function sellDrops(color) {
  const amount = warehouseDrops[color];

  if (amount <= 0) return;

  const earned =
    amount * slimeShop[color].dropPrice;

  coins += earned;
  warehouseDrops[color] = 0;

  document.getElementById("shopMessage").textContent =
    `出售成功！獲得 $${earned}`;

  renderFarm();
  renderShop();
  saveGame();
}

function sellAllDrops() {
  let total = 0;

  Object.keys(slimeShop).forEach(color => {
    total +=
      warehouseDrops[color] *
      slimeShop[color].dropPrice;

    warehouseDrops[color] = 0;
  });

  coins += total;

  document.getElementById("shopMessage").textContent =
    total > 0
      ? `全部出售成功！獲得 $${total}`
      : "倉庫目前沒有黏液。";

  renderFarm();
  renderShop();
  saveGame();
}

// ========================================
// 14. 購買史萊姆
// ========================================

function buySlime(color) {
  const item = slimeShop[color];

  if (!item) return;

  if (slimes.length >= farmCapacity) {
    document.getElementById("shopMessage").textContent =
      "農場已滿，無法購買史萊姆！";
    return;
  }

  if (coins < item.price) {
    document.getElementById("shopMessage").textContent =
      "金幣不足！";
    return;
  }

  coins -= item.price;

  const maxHp = randomNumber(
    item.hpMin,
    item.hpMax
  );

  const newSlime = {
    name: item.name,
    icon: item.icon,
    power: randomNumber(
      item.powerMin,
      item.powerMax
    ),
    hp: maxHp,
    maxHp: maxHp
  };

  slimes.push(newSlime);

  document.getElementById("shopMessage").textContent =
    `購買成功！${item.name}` +
    `，戰力 ${newSlime.power}` +
    `，血量 ${newSlime.maxHp}`;

  refreshGame();
  saveGame();
}

// ========================================
// 15. 出售史萊姆
// ========================================

function renderSellSlimes() {
  const container =
    document.getElementById("sellSlimes");

  container.innerHTML = "";

  slimes.forEach((slime, index) => {
    const color = slimeColor(slime);
    const item = slimeShop[color];

    if (!item) return;

    const sellPrice =
      Math.floor(item.price * 0.5);

    const row = document.createElement("div");
    row.className = "sell-slime-item";

    const info = document.createElement("span");
    info.textContent =
      `${slime.icon} ${slime.name}` +
      `｜戰力 ${slime.power}` +
      `｜HP ${slime.maxHp}` +
      `｜售價 $${sellPrice}`;

    const button = document.createElement("button");
    button.className = "sell-slime-btn";
    button.textContent = "出售";

    const fighting =
      battleActive &&
      selectedSlimes.includes(slime);

    button.disabled =
      slimes.length <= 1 || fighting;

    button.addEventListener("click", () => {
      sellSlime(index);
    });

    row.append(info, button);
    container.appendChild(row);
  });
}

function sellSlime(index) {
  if (slimes.length <= 1) {
    alert("最後一隻史萊姆不能出售！");
    return;
  }

  const slime = slimes[index];

  if (!slime) return;

  if (
    battleActive &&
    selectedSlimes.includes(slime)
  ) {
    alert("正在戰鬥的史萊姆不能出售！");
    return;
  }

  const color = slimeColor(slime);
  const item = slimeShop[color];

  if (!item) return;

  const sellPrice =
    Math.floor(item.price * 0.5);

  const confirmed = confirm(
    `確定要出售 ${slime.name} 嗎？\n` +
    `戰力：${slime.power}\n` +
    `血量：${slime.maxHp}\n` +
    `可獲得 ${sellPrice} 金幣`
  );

  if (!confirmed) return;

  selectedSlimes = selectedSlimes.filter(
    item => item !== slime
  );

  slimes.splice(index, 1);
  coins += sellPrice;

  refreshGame();
  saveGame();

  alert(`出售成功！獲得 ${sellPrice} 金幣。`);
}

// ========================================
// 16. 農場擴建
// ========================================

function renderFarmUpgrade() {
  document.getElementById("farmLevel").textContent =
    farmLevel;

  const info =
    document.getElementById("upgradeInfo");

  const button =
    document.getElementById("upgradeFarmBtn");

  if (farmLevel >= 4) {
    info.textContent =
      "農場已達到最高等級，最多 20 隻！";

    button.disabled = true;
    return;
  }

  const next = farmUpgrades[farmLevel];

  info.textContent =
    `下一級 Lv.${next.level}` +
    `｜容量 ${next.capacity} 隻` +
    `｜費用 $${next.cost}`;

  button.disabled = coins < next.cost;
}

function upgradeFarm() {
  if (farmLevel >= 4) return;

  const next = farmUpgrades[farmLevel];

  if (coins < next.cost) {
    alert("金幣不足！");
    return;
  }

  const confirmed = confirm(
    `確定花費 ${next.cost} 金幣，` +
    `升級農場到 Lv.${next.level} 嗎？`
  );

  if (!confirmed) return;

  coins -= next.cost;
  farmLevel = next.level;
  farmCapacity = next.capacity;

  document.getElementById("upgradeMessage").textContent =
    `擴建成功！農場升到 Lv.${farmLevel}！`;

  refreshGame();
  saveGame();
}

// ========================================
// 17. 訓練場
// ========================================

function renderTraining() {
  const locked =
    document.getElementById("trainingLocked");

  const unlocked =
    document.getElementById("trainingUnlocked");

  const buyButton =
    document.getElementById("buyTrainingBtn");

  locked.hidden = trainingOwned;
  unlocked.hidden = !trainingOwned;

  if (!trainingOwned) {
    buyButton.disabled = coins < 100;
    return;
  }

  const container =
    document.getElementById("trainingSlimes");

  container.innerHTML = "";

  slimes.forEach((slime, index) => {
    const color = slimeColor(slime);
    const item = slimeShop[color];
    const config = trainingSettings[color];

    if (!item || !config) return;

    const row = document.createElement("div");
    row.className = "training-slime";

    const info = document.createElement("span");
    info.textContent =
      `${slime.icon} ${slime.name}` +
      `｜戰力 ${slime.power}/${item.powerMax}` +
      `｜HP ${slime.maxHp}/${item.hpMax}`;

    const button = document.createElement("button");
    button.textContent = `訓練 $${config.cost}`;

    const maxPower =
      slime.power >= item.powerMax;

    const maxHp =
      slime.maxHp >= item.hpMax;

    const fighting =
      battleActive &&
      selectedSlimes.includes(slime);

    button.disabled =
      coins < config.cost ||
      (maxPower && maxHp) ||
      fighting;

    if (fighting) {
      button.textContent = "出戰中";
    } else if (maxPower && maxHp) {
      button.textContent = "已達上限";
    }

    button.addEventListener("click", () => {
      trainSlime(index);
    });

    row.append(info, button);
    container.appendChild(row);
  });
}

function buyTraining() {
  if (trainingOwned) return;

  if (coins < 100) {
    alert("金幣不足！");
    return;
  }

  const confirmed = confirm(
    "確定花費 100 金幣建造訓練場嗎？"
  );

  if (!confirmed) return;

  coins -= 100;
  trainingOwned = true;

  document.getElementById("trainingMessage").textContent =
    "🎉 訓練場建造成功！";

  renderShop();
  saveGame();
}

function trainSlime(index) {
  if (!trainingOwned) return;

  const slime = slimes[index];

  if (!slime) return;

  if (
    battleActive &&
    selectedSlimes.includes(slime)
  ) {
    alert("出戰中的史萊姆不能訓練！");
    return;
  }

  const color = slimeColor(slime);
  const item = slimeShop[color];
  const config = trainingSettings[color];

  if (!item || !config) return;

  if (coins < config.cost) {
    alert("金幣不足！");
    return;
  }

  const oldPower = slime.power;
  const oldHp = slime.maxHp;

  // 訓練不能超過目前顏色的能力上限
  const newPower = Math.min(
    item.powerMax,
    oldPower + config.powerGain
  );

  const newHp = Math.min(
    item.hpMax,
    oldHp + config.hpGain
  );

  if (
    newPower === oldPower &&
    newHp === oldHp
  ) {
    alert("這隻史萊姆已經達到訓練上限！");
    return;
  }

  coins -= config.cost;

  slime.power = newPower;
  slime.maxHp = newHp;
  slime.hp = newHp;

  document.getElementById("trainingMessage").textContent =
    `✅ ${slime.name} 訓練成功！` +
    `戰力 ${oldPower} → ${newPower}` +
    `，血量 ${oldHp} → ${newHp}`;

  refreshGame();
  saveGame();
}

// ========================================
// 18. 自動採收器
// ========================================

function renderAutoCollector() {
  const status =
    document.getElementById("autoCollectorStatus");

  const button =
    document.getElementById("buyAutoCollectorBtn");

  if (autoCollectorOwned) {
    status.textContent =
      "✅ 已啟用！黏液會自動進入倉庫。";

    button.textContent = "已購買";
    button.disabled = true;
  } else {
    status.textContent =
      "🔒 尚未購買，需要手動採收。";

    button.textContent =
      "購買自動採收器（100 金幣）";

    button.disabled = coins < 100;
  }
}

function buyAutoCollector() {
  if (autoCollectorOwned) return;

  if (coins < 100) {
    alert("金幣不足，需要 100 金幣！");
    return;
  }

  const confirmed = confirm(
    "確定花費 100 金幣購買自動採收器嗎？"
  );

  if (!confirmed) return;

  coins -= 100;
  autoCollectorOwned = true;

  // 將之前尚未採收的黏液也收進倉庫
  Object.keys(farmDrops).forEach(color => {
    warehouseDrops[color] += farmDrops[color];
    farmDrops[color] = 0;
  });

  refreshGame();
  saveGame();

  alert("🎉 自動採收器已啟用！");
}

// ========================================
// 19. 顯示戰鬥角色
// ========================================

function renderTeam(team, elementId) {
  const container =
    document.getElementById(elementId);

  container.innerHTML = "";

  team.forEach(character => {
    const percent = Math.max(
      0,
      character.hp / character.maxHp * 100
    );

    const card = document.createElement("div");
    card.className = "character";

    if (character.hp <= 0) {
      card.classList.add("defeated");
    }

    const name = document.createElement("strong");
    name.textContent =
      `${character.icon} ${character.name}`;

    const hp = document.createElement("div");
    hp.textContent =
      `HP：${character.hp} / ${character.maxHp}`;

    const power = document.createElement("div");
    power.textContent =
      `戰力：${character.power}`;

    const bar = document.createElement("div");
    bar.className = "hp-bar";

    const fill = document.createElement("div");
    fill.className = "hp-fill";
    fill.style.width = percent + "%";

    bar.appendChild(fill);

    card.append(name, hp, power, bar);
    container.appendChild(card);
  });
}

// ========================================
// 20. 顯示戰鬥倒數
// ========================================

function updateScreen() {
  renderTeam(selectedSlimes, "slimeTeam");
  renderTeam(enemies, "enemyTeam");

  document.getElementById("score").textContent =
    `答對次數：${correctCount}`;

  const timer =
    document.getElementById("enemyTimer");

  if (!battleActive) {
    timer.textContent = "戰鬥結束";
    return;
  }

  const now = Date.now();

  const countdowns = enemies
    .filter(enemy => enemy.hp > 0)
    .map(enemy => {
      const seconds = Math.max(
        0,
        Math.ceil(
          (enemy.nextAttack - now) / 1000
        )
      );

      return `${enemy.name}：${seconds} 秒`;
    });

  timer.textContent =
    "敵人攻擊倒數｜" + countdowns.join("　");
}

// ========================================
// 21. 產生隨機單字
// ========================================

function newWord() {
  const list = words[language][difficulty];

  let nextWord = currentWord;

  if (list.length > 1) {
    while (nextWord === currentWord) {
      nextWord = list[
        randomNumber(0, list.length - 1)
      ];
    }
  } else {
    nextWord = list[0];
  }

  currentWord = nextWord;

  document.getElementById("word").textContent =
    currentWord;

  answerInput.value = "";
  answerInput.focus();
}

// ========================================
// 22. 開始打字戰鬥
// ========================================

function startBattle() {
  if (battleActive) return;

  selectedSlimes = selectedSlimes.filter(
    slime => slimes.includes(slime)
  );

  if (
    selectedSlimes.length < 1 ||
    selectedSlimes.length > 3
  ) {
    document.getElementById("teamMessage").textContent =
      "請選擇 1～3 隻史萊姆！";
    return;
  }

  if (
    selectedSlimes.some(
      slime => slime.hp !== slime.maxHp
    )
  ) {
    document.getElementById("teamMessage").textContent =
      "史萊姆必須滿血才能出戰！";
    return;
  }

  clearInterval(attackTimer);

  language =
    document.getElementById("language").value;

  difficulty =
    document.getElementById("difficulty").value;

  const config = settings[difficulty];

  const enemyTypes = [
    { name: "拳手", icon: "👊" },
    { name: "劍士", icon: "🗡️" },
    { name: "弓箭手", icon: "🏹" },
    { name: "法師", icon: "🪄" }
  ];

  enemies = [];

  const now = Date.now();

  for (let i = 0; i < config.count; i++) {
    const type = enemyTypes[
      randomNumber(0, enemyTypes.length - 1)
    ];

    enemies.push({
      name: `${type.name}${i + 1}`,
      icon: type.icon,
      hp: config.hp,
      maxHp: config.hp,
      power: config.power,
      nextAttack: now + config.seconds * 1000
    });
  }

  correctCount = 0;
  battleActive = true;
  currentWord = "";

  setup.hidden = true;
  battle.hidden = false;

  answerInput.disabled = false;

  document.getElementById("message").textContent =
    "⚔️ 戰鬥開始！輸入正確單字來攻擊！";

  newWord();
  updateScreen();
  refreshGame();

  // 每名敵人分別記錄下次攻擊時間
  attackTimer = setInterval(() => {
    if (!battleActive) return;

    const currentTime = Date.now();

    for (const enemy of enemies) {
      if (!battleActive) break;

      if (
        enemy.hp > 0 &&
        currentTime >= enemy.nextAttack
      ) {
        enemyAttack(enemy);

        if (battleActive) {
          enemy.nextAttack =
            Date.now() + config.seconds * 1000;
        }
      }
    }

    if (battleActive) {
      updateScreen();
    }
  }, 200);
}

// ========================================
// 23. 敵人攻擊
// ========================================

function enemyAttack(enemy) {
  if (!battleActive || enemy.hp <= 0) return;

  const target = randomAlive(selectedSlimes);

  if (!target) return;

  const damage = Math.max(
    1,
    Math.floor(enemy.power / 10)
  );

  target.hp = Math.max(
    0,
    target.hp - damage
  );

  document.getElementById("message").textContent =
    `⚔️ ${enemy.name} 攻擊 ${target.name}` +
    `，造成 ${damage} 點傷害！`;

  updateScreen();

  if (
    selectedSlimes.every(slime => slime.hp <= 0)
  ) {
    endBattle(false);
  }
}

// ========================================
// 24. 檢查打字答案
// ========================================

function checkAnswer() {
  if (!battleActive || isComposing) return;

  const typed =
    language === "en"
      ? answerInput.value.trim().toLowerCase()
      : answerInput.value.trim();

  const expected =
    language === "en"
      ? currentWord.toLowerCase()
      : currentWord;

  if (typed !== expected) {
    document.getElementById("message").textContent =
      "❌ 輸入錯誤，可以立即重試！";

    answerInput.select();
    return;
  }

  const attacker = randomAlive(selectedSlimes);
  const target = randomAlive(enemies);

  if (!attacker || !target) return;

  correctCount++;

  const damage = Math.max(
    1,
    Math.floor(attacker.power / 5)
  );

  target.hp = Math.max(
    0,
    target.hp - damage
  );

  document.getElementById("message").textContent =
    `✅ ${attacker.name} 攻擊 ${target.name}` +
    `，造成 ${damage} 點傷害！`;

  updateScreen();

  if (
    enemies.every(enemy => enemy.hp <= 0)
  ) {
    document.getElementById("word").textContent =
      "勝利！";

    endBattle(true);
    return;
  }

  newWord();
}

// ========================================
// 25. 結束戰鬥與發放獎勵
// ========================================

function endBattle(win) {
  if (!battleActive) return;

  battleActive = false;

  clearInterval(attackTimer);
  attackTimer = null;

  answerInput.disabled = true;

  // 戰鬥結束立即恢復滿血
  selectedSlimes.forEach(slime => {
    slime.hp = slime.maxHp;
  });

  const message =
    document.getElementById("message");

  if (win) {
    // 每個難度固定獎勵
    const reward = battleRewards[difficulty];

    coins += reward;

    message.textContent =
      `🎉 戰鬥勝利！獲得 ${reward} 金幣！` +
      "史萊姆已返回農場。";
  } else {
    message.textContent =
      "💔 戰鬥失敗！沒有獲得金幣。" +
      "史萊姆已恢復滿血。";
  }

  updateScreen();
  refreshGame();
  saveGame();
}

// ========================================
// 26. 返回戰鬥準備畫面
// ========================================

function returnToSetup() {
  if (battleActive) {
    const confirmed = confirm(
      "正在戰鬥，確定要退出嗎？" +
      "中途退出不會獲得獎勵。"
    );

    if (!confirmed) return;

    selectedSlimes.forEach(slime => {
      slime.hp = slime.maxHp;
    });
  }

  battleActive = false;

  clearInterval(attackTimer);
  attackTimer = null;

  battle.hidden = true;
  setup.hidden = false;

  refreshGame();
  saveGame();
}

// ========================================
// 27. 儲存遊戲
// ========================================

function saveGame() {
  if (resettingGame) return;

  const saveData = {
    coins: coins,

    trainingOwned: trainingOwned,
    autoCollectorOwned: autoCollectorOwned,

    // 存檔中史萊姆一律滿血
    slimes: slimes.map(slime => ({
      ...slime,
      hp: slime.maxHp
    })),

    farmLevel: farmLevel,
    farmCapacity: farmCapacity,

    farmDrops: farmDrops,
    warehouseDrops: warehouseDrops,

    productionCountdown: productionCountdown
  };

  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify(saveData)
    );
  } catch (error) {
    console.error("儲存失敗：", error);
  }
}

// ========================================
// 28. 讀取遊戲
// ========================================

function loadGame() {
  let saved;

  try {
    saved = localStorage.getItem(SAVE_KEY);
  } catch (error) {
    console.error("讀取存檔失敗：", error);
    return;
  }

  if (!saved) return;

  try {
    const data = JSON.parse(saved);

    if (
      Number.isFinite(data.coins) &&
      data.coins >= 0
    ) {
      coins = data.coins;
    }

    trainingOwned = data.trainingOwned === true;
    autoCollectorOwned =
      data.autoCollectorOwned === true;

    if (
      Array.isArray(data.slimes) &&
      data.slimes.length > 0
    ) {
      slimes = data.slimes;
    }

    if (
      Number.isInteger(data.farmLevel) &&
      data.farmLevel >= 1 &&
      data.farmLevel <= 4
    ) {
      farmLevel = data.farmLevel;
    } else if (
      Number.isFinite(data.farmCapacity)
    ) {
      // 相容舊版本農場存檔
      const match = farmUpgrades.find(
        item => item.capacity === data.farmCapacity
      );

      if (match) {
        farmLevel = match.level;
      }
    }

    farmCapacity =
      farmUpgrades[farmLevel - 1].capacity;

    if (data.farmDrops) {
      Object.keys(farmDrops).forEach(color => {
        const value = data.farmDrops[color];

        if (
          Number.isFinite(value) &&
          value >= 0
        ) {
          farmDrops[color] = value;
        }
      });
    }

    if (data.warehouseDrops) {
      Object.keys(warehouseDrops).forEach(color => {
        const value = data.warehouseDrops[color];

        if (
          Number.isFinite(value) &&
          value >= 0
        ) {
          warehouseDrops[color] = value;
        }
      });
    }

    if (
      Number.isFinite(data.productionCountdown) &&
      data.productionCountdown >= 1 &&
      data.productionCountdown <= 20
    ) {
      productionCountdown =
        data.productionCountdown;
    }

    // 不延續關閉前未完成的戰鬥
    battleActive = false;
    selectedSlimes = [];

    slimes.forEach(slime => {
      slime.hp = slime.maxHp;
    });

  } catch (error) {
    console.error("存檔格式錯誤：", error);
  }
}

// ========================================
// 29. 重新開始遊戲（兩次確認）
// ========================================

function resetGame() {
  const firstConfirm = confirm(
    "⚠️ 確定要重新開始遊戲嗎？\n" +
    "金幣、史萊姆、農場與升級進度都會清除！"
  );

  if (!firstConfirm) return;

  const secondConfirm = confirm(
    "⚠️ 最後確認！\n\n" +
    "這個操作無法復原。\n" +
    "確定要刪除所有遊戲進度嗎？"
  );

  if (!secondConfirm) return;

  // 防止自動存檔重新寫入舊資料
  resettingGame = true;

  battleActive = false;

  clearInterval(attackTimer);
  attackTimer = null;

  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    resettingGame = false;

    console.error("刪除存檔失敗：", error);

    alert(
      "無法刪除存檔，請檢查瀏覽器設定。"
    );

    return;
  }

  // 載入初始遊戲狀態
  window.location.reload();
}

// ========================================
// 30. 按鈕與事件
// ========================================

// 開始戰鬥
document.getElementById("startBtn")
  .addEventListener("click", startBattle);

// 打字答案按 Enter
document.getElementById("answerForm")
  .addEventListener("submit", event => {
    event.preventDefault();

    if (!isComposing) {
      checkAnswer();
    }
  });

// 中文輸入法開始組字
answerInput.addEventListener(
  "compositionstart",
  () => {
    isComposing = true;
  }
);

// 中文輸入法完成組字
answerInput.addEventListener(
  "compositionend",
  () => {
    isComposing = false;
  }
);

// 中文選字期間禁止 Enter 提交
answerInput.addEventListener("keydown", event => {
  if (
    event.key === "Enter" &&
    (
      isComposing ||
      event.isComposing ||
      event.keyCode === 229
    )
  ) {
    event.preventDefault();
  }
});

// 禁止貼上答案
answerInput.addEventListener("paste", event => {
  event.preventDefault();
});

// 禁止拖曳答案
answerInput.addEventListener("drop", event => {
  event.preventDefault();
});

// 禁止複製戰鬥單字
const wordElement = document.getElementById("word");

wordElement.style.userSelect = "none";

wordElement.addEventListener("copy", event => {
  event.preventDefault();
});

// 返回戰鬥選擇畫面
document.getElementById("restartBtn")
  .addEventListener("click", returnToSetup);

// 手動採收
document.getElementById("collectBtn")
  .addEventListener("click", collectDrops);

// 出售全部黏液
document.getElementById("sellAllBtn")
  .addEventListener("click", sellAllDrops);

// 擴建農場
document.getElementById("upgradeFarmBtn")
  .addEventListener("click", upgradeFarm);

// 購買訓練場
document.getElementById("buyTrainingBtn")
  .addEventListener("click", buyTraining);

// 購買自動採收器
document.getElementById("buyAutoCollectorBtn")
  .addEventListener("click", buyAutoCollector);

// 重新開始
document.getElementById("resetGameBtn")
  .addEventListener("click", resetGame);

// ========================================
// 31. 遊戲初始化
// ========================================

// 先讀取舊存檔
loadGame();

// 更新網頁
refreshGame();
updateCoins();

battle.hidden = true;
setup.hidden = false;

// ========================================
// 32. 農場生產計時器
// ========================================

setInterval(() => {
  productionCountdown--;

  if (productionCountdown <= 0) {
    productionCountdown = 20;
    produceSlimeDrops();
  }

  document.getElementById("productionTimer").textContent =
    `距離下次產生黏液：${productionCountdown} 秒`;
}, 1000);

// ========================================
// 33. 自動存檔計時器
// ========================================

// 每 5 秒存檔
setInterval(() => {
  saveGame();
}, 5000);

// 離開網頁時存檔
window.addEventListener("pagehide", () => {
  saveGame();
});
