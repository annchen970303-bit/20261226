// 遊戲狀態與場景
let scene = "title"; // "title" | "classroom" | "corridor" | "health_room" | "victory" | "game_over"
let bgClassroom, bgCorridor, bgHealthRoom;
let imgPlayerIdle, imgPlayerWalk, imgJanitor, imgClassmate, imgCat;

// 10 題英文題庫（直接內建於程式中）
let questions = [
  {
    id: 1,
    question: "教室黑板寫著『Don't look ______!』，提醒你別回頭。空格應填？",
    options: ["A. back", "B. up", "C. in", "D. off"],
    answer: "A",
    difficulty: "易",
    hint: "想想『回頭看』的英文片語是 look 加上什麼？"
  },
  {
    id: 2,
    question: "門上的紙條寫著『The door is ______ now.』表示門現在是鎖住的。",
    options: ["A. open", "B. locked", "C. clean", "D. quiet"],
    answer: "B",
    difficulty: "易",
    hint: "鎖這個字是 lock，變成『鎖住的』形容詞只要加 ed。"
  },
  {
    id: 3,
    question: "走廊很暗，你需要一支手電筒。手電筒的英文是？",
    options: ["A. notebook", "B. umbrella", "C. flashlight", "D. scissors"],
    answer: "C",
    difficulty: "易",
    hint: "flash 是閃光、light 是光，兩個合起來就是答案囉！"
  },
  {
    id: 4,
    question: "廣播傳來：『If you want to ______, find three keys.』想逃出去就找三把鑰匙。",
    options: ["A. escape", "B. sleep", "C. borrow", "D. paint"],
    answer: "A",
    difficulty: "易",
    hint: "逃跑、逃離的動詞開頭是 e。"
  },
  {
    id: 5,
    question: "保健室的時鐘寫著：『It is half past ______ now.』如果現在是 11:30，空格應填？",
    options: ["A. ten", "B. eleven", "C. twelve", "D. one"],
    answer: "B",
    difficulty: "中",
    hint: "half past 後面要放『剛過的那個小時』，不是下一個小時。"
  },
  {
    id: 6,
    question: "牆上的血字寫著：『She ______ in the classroom yesterday.』空格應填？",
    options: ["A. is", "B. are", "C. was", "D. were"],
    answer: "C",
    difficulty: "中",
    hint: "看到 yesterday（昨天）要用過去式，而 She 是單數主詞喔。"
  },
  {
    id: 7,
    question: "提示紙條寫著：『You must ______ silent in the library.』",
    options: ["A. keep", "B. keeps", "C. keeping", "D. kept"],
    answer: "A",
    difficulty: "中",
    hint: "助動詞 must（必須）後面一定要接動詞原形！"
  },
  {
    id: 8,
    question: "地板上的日記寫著：『I am afraid ______ the dark.』我害怕黑暗。",
    options: ["A. at", "B. of", "C. for", "D. with"],
    answer: "B",
    difficulty: "中",
    hint: "『害怕……』的固定片語是 be afraid 加上哪個介系詞？"
  },
  {
    id: 9,
    question: "密碼鎖說明：『Press the button ______ the red light stops blinking.』按下按鈕直到紅燈停止閃爍。",
    options: ["A. because", "B. until", "C. but", "D. or"],
    answer: "B",
    difficulty: "難",
    hint: "這裡要表達『直到……為止』的連接詞。"
  },
  {
    id: 10,
    question: "最後一道門的警告：『Neither the key ______ the card can open this door alone.』",
    options: ["A. or", "B. and", "C. nor", "D. but"],
    answer: "C",
    difficulty: "難",
    hint: "Neither 永遠要搭配它的好朋友一起出現喔！"
  }
];

// 玩家屬性與控制
let player = {
  x: 160,
  y: 455,
  speed: 4.3,
  size: 32,
  score: 0,
  health: 3,
  maxHealth: 3,
  facing: -1,
  isMoving: false,
  walkFrame: 0,
  walkTimer: 0
};

// 提問者定義
let npcs = {
  classroom: { x: 430, y: 430, r: 40, name: "值日生幽靈", color: [130, 180, 200, 160], state: "idle" },
  corridor: { x: 470, y: 425, r: 40, name: "巡堂工友爺爺", color: [140, 160, 130, 160], state: "idle" },
  health_room: { x: 640, y: 435, r: 40, name: "神祕黑影", color: [160, 110, 120, 160], state: "idle" }
};

// 對齊背景圖門框的感應區（不畫假門方塊，只做微光與互動判定）
let doorZones = {
  classroom: {
    x: 860, y: 390, radius: 105,
    locked: true, isOpen: false,
    label: "教室門", nextScene: "corridor"
  },
  corridor: {
    x: 512, y: 350, radius: 100, // 走廊深處門框
    locked: true, isOpen: false,
    label: "走廊盡頭的門", nextScene: "health_room"
  },
  health_room: {
    x: 242, y: 375, radius: 105, // 保健室左側門框
    locked: true, isOpen: false,
    label: "保健室門", nextScene: "victory"
  }
};

// 被困的同學（第三關病床區）
let classmate = { x: 615, y: 410, r: 35, name: "失蹤的同學" };

// 關卡題目進度與鎖定
let currentQuestionIndex = 0;
let answeredInCurrentScene = 0;
let isAnswering = false;
let currentQuestionObj = null;
let feedbackMessage = "";
let feedbackTimer = 0;

// 校貓提示功能
let showCatTip = false;

// 燈光與手電筒
let flickerTimer = 0;
let isFlickering = false;
let flickerIntensity = 0;

function preload() {
  bgClassroom = loadImage("assets/classroom.jpeg");
  bgCorridor = loadImage("assets/corridor.jpeg");
  bgHealthRoom = loadImage("assets/health_room.jpeg");

  imgPlayerIdle = loadImage("assets/player.png");
  imgPlayerWalk = loadImage("assets/player_walk.png");

  imgJanitor = loadImage("assets/janitor.png");
  imgClassmate = loadImage("assets/classmate.png");
  imgCat = loadImage("assets/cat.png");
}

function setup() {
  createCanvas(1024, 576);
  textAlign(CENTER, CENTER);
}

function draw() {
  if (scene === "title") {
    drawTitleScreen();
  } else if (scene === "victory") {
    drawVictoryScreen();
  } else if (scene === "game_over") {
    drawGameOverScreen();
  } else {
    drawGamePlay();
  }
}

// 標題畫面
function drawTitleScreen() {
  background(17, 21, 24);

  fill(185, 45, 45, random(180, 255));
  textSize(54);
  text("深 夜 教 室：誰帶走了他？", width / 2, height / 2 - 90);

  fill(160, 175, 185);
  textSize(16);
  text("晚自習結束後，班上的同學突然失蹤⋯⋯", width / 2, height / 2 - 30);
  text("『救我⋯⋯我在保健室⋯⋯』黑板上留著他的求救紙條。", width / 2, height / 2 - 5);
  fill(120, 140, 150);
  text("【WASD / 方向鍵】移動｜接近提問者解謎｜走到背景門框按【E】開關門", width / 2, height / 2 + 35);

  let hover = mouseX > width / 2 - 100 && mouseX < width / 2 + 100 && mouseY > 375 && mouseY < 430;
  fill(hover ? "#6E2424" : "#1d2429");
  stroke(hover ? "#c94a4a" : "#556B63");
  strokeWeight(2);
  rect(width / 2 - 100, 375, 200, 55, 6);

  noStroke();
  fill(hover ? "#ffe5e5" : "#d8dee2");
  textSize(20);
  text("開始救援", width / 2, 403);
}

// 遊戲遊玩核心邏輯
function drawGamePlay() {
  // 1. 繪製背景
  if (scene === "classroom") {
    image(bgClassroom, 0, 0, width, height);
  } else if (scene === "corridor") {
    image(bgCorridor, 0, 0, width, height);
  } else if (scene === "health_room") {
    image(bgHealthRoom, 0, 0, width, height);
  }

  // 2. 燈光閃爍
  flickerTimer++;
  if (flickerTimer % 200 === 0 && random() < 0.45) {
    isFlickering = true;
    flickerIntensity = random(50, 130);
  }
  if (isFlickering) {
    noStroke();
    fill(15, 18, 22, flickerIntensity);
    rect(0, 0, width, height);
    if (random() < 0.3) isFlickering = false;
  }

  // 3. 背景門框的微弱光暈與開門透光（不蓋假門）
  let door = doorZones[scene];
  if (door) {
    drawDoorGlow(door);
  }

  // 4. 依 y 座標排序繪製角色（製造前後遮擋與空間感）
  let entities = [];

  let currentNpc = npcs[scene];
  if (currentNpc && currentNpc.state !== "completed") {
    entities.push({ type: "npc", y: currentNpc.y, data: currentNpc });
  }

  if (scene === "health_room") {
    entities.push({ type: "classmate", y: classmate.y, data: classmate });
  }

  entities.push({ type: "player", y: player.y, data: player });
  entities.sort((a, b) => a.y - b.y);

  if (!isAnswering && !showCatTip) {
    handlePlayerMovement();
  } else {
    player.isMoving = false;
  }

  for (let ent of entities) {
    if (ent.type === "npc") {
      drawNpcBlended(ent.data);
    } else if (ent.type === "classmate") {
      drawClassmateBlended(ent.data, door && door.isOpen);
    } else if (ent.type === "player") {
      drawPlayerBlended();
    }
  }

  // 5. 手電筒光圈疊加
  drawFlashlightOverlay();

  // 6. 頂部狀態列 (HUD)
  drawTopHUD();

  // 7. 接近 NPC 觸發機制
  checkNpcCollision(currentNpc);

  // 8. 接近背景門框的互動提示與換關
  if (door && !isAnswering && !showCatTip) {
    checkDoorZoneInteraction(door);
  }

  // 9. 作答彈窗
  if (isAnswering && currentQuestionObj) {
    drawQuestionModal();
  }

  // 10. 校貓提示彈窗
  if (showCatTip) {
    drawCatTipModal();
  }

  // 11. 回饋訊息計時
  if (feedbackTimer > 0) {
    drawFeedback();
    feedbackTimer--;
  }
}

// 繪製背景門框的微光（開門時透出暖光/綠光）
function drawDoorGlow(door) {
  push();
  noStroke();
  let pulse = sin(frameCount * 0.08) * 18;
  if (door.isOpen) {
    fill(140, 235, 195, 55 + pulse * 0.5);
    ellipse(door.x, door.y + 30, 120, 190);
  } else if (!door.locked) {
    fill(90, 210, 160, 35 + pulse * 0.4);
    ellipse(door.x, door.y + 30, 95, 150);
  }

  fill(225, 235, 240, 210);
  textSize(12);
  let tag = door.locked ? "🔒" : (door.isOpen ? "🔓 已開" : "🚪 可開關");
  text(`${door.label} ${tag}`, door.x, door.y - 78);
  pop();
}

// 計算景深縮放（越往畫面深處越小）
function getDepthScale(y) {
  return map(constrain(y, 365, 495), 365, 495, 0.78, 1.06);
}

// 繪製融合場景色調的玩家
function drawPlayerBlended() {
  let depth = getDepthScale(player.y);
  let bobY = player.isMoving ? -abs(sin(player.walkTimer * 0.15)) * 5 * depth : sin(frameCount * 0.06) * 1.2;
  let tilt = player.isMoving ? sin(player.walkTimer * 0.15) * 0.035 : 0;

  // 腳底柔和陰影
  push();
  noStroke();
  fill(8, 12, 14, 125);
  ellipse(player.x, player.y + 34 * depth, 58 * depth, 14 * depth);
  pop();

  push();
  translate(player.x, player.y - 35 * depth + bobY);
  scale(player.facing * depth, depth);
  rotate(tilt);
  imageMode(CENTER);

  // 稍微壓暗並帶一點冷青色，讓角色融入深夜校園背景
  tint(195, 212, 216, 248);
  if (player.walkFrame === 1 && player.isMoving) {
    image(imgPlayerWalk, 0, 0, 105, 135);
  } else {
    image(imgPlayerIdle, 0, 0, 105, 135);
  }
  noTint();
  pop();
}

// 繪製提問者 NPC（融入背景）
function drawNpcBlended(npc) {
  let depth = getDepthScale(npc.y);
  push();
  noStroke();
  fill(8, 12, 14, 110);
  ellipse(npc.x, npc.y + 34 * depth, 56 * depth, 13 * depth);

  imageMode(CENTER);
  if (scene === "corridor") {
    tint(185, 202, 205, 235);
    image(imgJanitor, npc.x, npc.y - 35 * depth, 110 * depth, 140 * depth);
    noTint();
  } else {
    fill(npc.color[0], npc.color[1], npc.color[2], random(115, 175));
    ellipse(npc.x, npc.y, npc.r * depth, (npc.r + 10) * depth);
  }

  fill(220, 230, 240, 205);
  textSize(12);
  text(npc.name, npc.x, npc.y - 115 * depth);
  fill(215, 75, 75, 180 + sin(frameCount * 0.1) * 65);
  text("❓", npc.x, npc.y - 132 * depth);
  pop();
}

// 繪製受困同學（融入背景）
function drawClassmateBlended(cm, isRescued) {
  let depth = getDepthScale(cm.y);
  push();
  noStroke();
  fill(8, 12, 14, 115);
  ellipse(cm.x, cm.y + 34 * depth, 54 * depth, 12 * depth);

  imageMode(CENTER);
  tint(190, 208, 214, 242);
  image(imgClassmate, cm.x, cm.y - 35 * depth, 100 * depth, 130 * depth);
  noTint();

  fill(210, 225, 235);
  textSize(12);
  text(cm.name, cm.x, cm.y - 110 * depth);
  text(isRescued ? "🔓 [已解救]" : "🔒 [受困中]", cm.x, cm.y - 126 * depth);
  pop();
}

// 玩家鍵盤移動
function handlePlayerMovement() {
  let moved = false;
  let nextX = player.x;
  let nextY = player.y;

  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) { // A
    nextX -= player.speed;
    player.facing = 1;
    moved = true;
  }
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) { // D
    nextX += player.speed;
    player.facing = -1;
    moved = true;
  }
  if (keyIsDown(UP_ARROW) || keyIsDown(87)) { // W
    nextY -= player.speed * 0.75;
    moved = true;
  }
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) { // S
    nextY += player.speed * 0.75;
    moved = true;
  }

  player.x = constrain(nextX, 55, width - 55);
  player.y = constrain(nextY, 370, 490);

  player.isMoving = moved;
  if (moved) {
    player.walkTimer += 1;
    if (player.walkTimer % 10 === 0) {
      player.walkFrame = player.walkFrame === 0 ? 1 : 0;
    }
  } else {
    player.walkFrame = 0;
    player.walkTimer = 0;
  }
}

// 靠近背景門框時的提示與換關
function checkDoorZoneInteraction(door) {
  let d = dist(player.x, player.y, door.x, door.y + 45);
  if (d > door.radius) return;

  push();
  fill(15, 20, 24, 215);
  stroke(door.locked ? "#f87171" : "#34d399");
  strokeWeight(1.5);
  rect(door.x - 75, door.y - 56, 150, 34, 6);

  noStroke();
  fill(240, 248, 250);
  textSize(12);
  if (door.locked) {
    text("🔒 先解開本關英文題", door.x, door.y - 39);
  } else if (!door.isOpen) {
    text("按 [E] 打開背景門", door.x, door.y - 39);
  } else {
    text("按 [Enter] 進入 / [E] 關門", door.x, door.y - 39);
  }
  pop();
}

// 切換場景
function transitionToNextScene(door) {
  if (door.nextScene === "victory") {
    scene = "victory";
    return;
  }
  scene = door.nextScene;
  player.x = scene === "corridor" ? 220 : 480;
  player.y = 455;
  player.facing = -1;
  feedbackMessage = `🚪 你推開門走進了${scene === "corridor" ? "陰森走廊" : "廢棄保健室"}！`;
  feedbackTimer = 140;
}

// 按鍵事件：E 開關門、Enter 在開著的門前進入下一場景
function keyPressed() {
  if (scene === "title" || scene === "victory" || scene === "game_over") return;
  if (isAnswering || showCatTip) return;

  let door = doorZones[scene];
  if (!door) return;

  let d = dist(player.x, player.y, door.x, door.y + 45);

  if (key === "e" || key === "E") {
    if (d > door.radius + 20) {
      feedbackMessage = "走到門框附近再按 [E] 開關門喔。";
      feedbackTimer = 90;
      return;
    }
    if (door.locked) {
      feedbackMessage = "🔒 這扇門還鎖著！先靠近提問者答完 2 題英文。";
      feedbackTimer = 120;
      return;
    }
    door.isOpen = !door.isOpen;
    feedbackMessage = door.isOpen
      ? `🔓 你打開了${door.label}！按 [Enter] 走進去。`
      : `🚪 你關上了${door.label}。`;
    feedbackTimer = 110;
  }

  if (keyCode === ENTER && d <= door.radius + 20 && door.isOpen) {
    transitionToNextScene(door);
  }
}

// 手電筒光圈效果
function drawFlashlightOverlay() {
  const ctx = drawingContext;
  ctx.save();
  let focusX = isAnswering ? width / 2 : player.x;
  let focusY = isAnswering ? height / 2 : player.y - 25;

  const grad = ctx.createRadialGradient(focusX, focusY, 45, focusX, focusY, 330);
  grad.addColorStop(0, "rgba(0, 0, 0, 0)");
  grad.addColorStop(0.4, "rgba(15, 20, 24, 0.22)");
  grad.addColorStop(0.88, "rgba(15, 20, 24, 0.88)");
  grad.addColorStop(1, "rgba(10, 13, 15, 0.97)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

// 頂部狀態列
function drawTopHUD() {
  fill(15, 19, 22, 215);
  stroke(59, 74, 80);
  strokeWeight(2);
  rect(15, 15, width - 30, 52, 6);

  noStroke();
  textAlign(LEFT, CENTER);
  fill(210, 220, 230);
  textSize(14);

  let stageName = "";
  if (scene === "classroom") stageName = "關卡 1：深夜教室";
  if (scene === "corridor") stageName = "關卡 2：陰森走廊";
  if (scene === "health_room") stageName = "關卡 3：廢棄保健室";

  text(`📍 ${stageName}（E 開關門 / Enter 進出）`, 30, 41);
  text(`⭐ 分數：${player.score}`, 395, 41);

  text("❤️ 生命值：", 520, 41);
  for (let i = 0; i < player.maxHealth; i++) {
    if (i < player.health) {
      fill(220, 50, 50);
      text("❤️", 605 + i * 22, 41);
    } else {
      fill(70, 80, 90);
      text("🖤", 605 + i * 22, 41);
    }
  }

  let catHover = mouseX > width - 155 && mouseX < width - 25 && mouseY > 22 && mouseY < 60;
  fill(catHover ? "#243330" : "#1a2024");
  stroke(catHover ? "#34d399" : "#556B63");
  strokeWeight(1.5);
  rect(width - 155, 22, 130, 38, 4);

  noStroke();
  fill(catHover ? "#34d399" : "#a7f3d0");
  textAlign(CENTER, CENTER);
  textSize(12);
  text("🐱 呼叫校貓提示", width - 90, 41);
}

// 接近 NPC 觸發對話與出題
function checkNpcCollision(npc) {
  if (!npc || npc.state === "completed" || isAnswering) return;

  let d = dist(player.x, player.y, npc.x, npc.y);
  if (d < 55) {
    isAnswering = true;
    showCatTip = false;
    prepareNextQuestion();
  }
}

// 決定下一題
function prepareNextQuestion() {
  currentQuestionObj = questions[currentQuestionIndex % questions.length];
}

// 作答視窗
function drawQuestionModal() {
  fill(0, 0, 0, 195);
  noStroke();
  rect(0, 0, width, height);

  let qx = width / 2 - 280;
  let qy = height / 2 - 180;
  let qw = 560;
  let qh = 360;

  fill(22, 27, 32);
  stroke(70, 90, 85);
  strokeWeight(2);
  rect(qx, qy, qw, qh, 10);

  noStroke();
  fill(160, 180, 190);
  textSize(13);
  textAlign(LEFT, CENTER);
  text(`[ ${npcs[scene].name} 正在提問 ] 挑戰第 ${answeredInCurrentScene + 1} / 2 題`, qx + 25, qy + 25);

  fill(235, 240, 245);
  textSize(16);
  textWrap(WORD);
  text(currentQuestionObj.question, qx + 25, qy + 50, qw - 50);

  for (let i = 0; i < 4; i++) {
    let optText = currentQuestionObj.options[i] || "";
    let bx = qx + 25;
    let by = qy + 115 + i * 48;
    let bw = qw - 50;
    let bh = 40;

    let optHover = mouseX > bx && mouseX < bx + bw && mouseY > by && mouseY < by + bh;
    fill(optHover ? "#1c3d35" : "#2a323a");
    stroke(optHover ? "#34d399" : "#4b5563");
    strokeWeight(1.5);
    rect(bx, by, bw, bh, 5);

    noStroke();
    fill(optHover ? "#34d399" : "#e5e7eb");
    textSize(14);
    text(optText, bx + 18, by + 20);
  }

  fill(130, 145, 155);
  textSize(11);
  text("點擊選項作答。答錯將扣除 1 點生命值。", qx + 25, qy + 325);
}

// 校貓提示彈窗
function drawCatTipModal() {
  let qx = width / 2 - 220;
  let qy = height / 2 - 115;
  let qw = 440;
  let qh = 230;

  fill(18, 32, 28, 240);
  stroke(52, 211, 153);
  strokeWeight(2);
  rect(qx, qy, qw, qh, 10);

  push();
  imageMode(CENTER);
  image(imgCat, qx + 70, qy + 95, 95, 95);
  pop();

  noStroke();
  fill(167, 243, 208);
  textSize(16);
  textAlign(LEFT, CENTER);
  text("🐱 校貓黑炭的提示：", qx + 130, qy + 40);

  fill(220, 235, 225);
  textSize(14);
  textWrap(WORD);
  let hintStr = isAnswering && currentQuestionObj
    ? currentQuestionObj.hint
    : "靠近提問者解謎；解鎖後到背景門框按 [E] 開門！";
  text(hintStr, qx + 130, qy + 70, qw - 155);

  let closeHover = mouseX > width / 2 - 60 && mouseX < width / 2 + 60 && mouseY > qy + 175 && mouseY < qy + 210;
  fill(closeHover ? "#065f46" : "#0f3a30");
  stroke("#34d399");
  rect(width / 2 - 60, qy + 175, 120, 35, 4);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(13);
  text("知道了", width / 2, qy + 192);
}

// 回饋訊息繪製
function drawFeedback() {
  fill(0, 0, 0, 160);
  noStroke();
  rect(20, height - 80, width - 40, 60, 6);

  fill(255, 235, 120);
  textSize(16);
  textAlign(CENTER, CENTER);
  text(feedbackMessage, width / 2, height - 50);
}

// 滑鼠點擊處理
function mousePressed() {
  if (scene === "title") {
    if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 && mouseY > 375 && mouseY < 430) {
      scene = "classroom";
      resetGame();
    }
    return;
  }

  if (scene === "victory" || scene === "game_over") {
    scene = "title";
    return;
  }

  if (mouseX > width - 155 && mouseX < width - 25 && mouseY > 22 && mouseY < 60) {
    showCatTip = true;
    return;
  }

  if (showCatTip) {
    let qy = height / 2 - 115;
    if (mouseX > width / 2 - 60 && mouseX < width / 2 + 60 && mouseY > qy + 175 && mouseY < qy + 210) {
      showCatTip = false;
    }
    return;
  }

  if (isAnswering && currentQuestionObj) {
    let qx = width / 2 - 280;
    let qy = height / 2 - 180;
    let qw = 560;

    for (let i = 0; i < 4; i++) {
      let bx = qx + 25;
      let by = qy + 115 + i * 48;
      let bw = qw - 50;
      let bh = 40;

      if (mouseX > bx && mouseX < bx + bw && mouseY > by && mouseY < by + bh) {
        let selectedLetter = ["A", "B", "C", "D"][i];
        handleAnswer(selectedLetter);
        break;
      }
    }
  }
}

// 作答邏輯
function handleAnswer(ans) {
  if (ans === currentQuestionObj.answer) {
    player.score += 100;
    feedbackMessage = "✅ 答對了！順利破解部分謎題。得分 +100！";
  } else {
    player.health--;
    feedbackMessage = `❌ 答錯了！正確答案是 (${currentQuestionObj.answer})。生命值 -1！`;
  }
  feedbackTimer = 120;
  isAnswering = false;

  if (player.health <= 0) {
    scene = "game_over";
    return;
  }

  answeredInCurrentScene++;
  currentQuestionIndex++;

  if (answeredInCurrentScene >= 2) {
    npcs[scene].state = "completed";
    answeredInCurrentScene = 0;

    let door = doorZones[scene];
    if (door) {
      door.locked = false;
      feedbackMessage += ` 🔓 ${door.label}已解鎖！走到背景門框按 [E] 開門。`;
    }
  } else {
    isAnswering = true;
    prepareNextQuestion();
  }
}

// 成功結局
function drawVictoryScreen() {
  background(15, 25, 20);
  fill(100, 220, 140);
  textSize(44);
  text("🎉 救援成功！", width / 2, height / 2 - 80);

  fill(220, 235, 225);
  textSize(18);
  text("你解開了所有英文鎖，成功打開保健室大門，救出了受困的同學！", width / 2, height / 2 - 25);
  text("你們互相扶持，在警衛到來前衝出了校園大門⋯⋯", width / 2, height / 2 + 5);

  fill(255, 215, 0);
  textSize(22);
  text(`最終救援得分：${player.score} 分`, width / 2, height / 2 + 55);

  fill(140, 150, 160);
  textSize(14);
  text("（點擊任意處返回主選單）", width / 2, height / 2 + 110);
}

// 失敗結局
function drawGameOverScreen() {
  background(25, 15, 15);
  fill(220, 60, 60);
  textSize(44);
  text("💀 救援失敗", width / 2, height / 2 - 80);

  fill(205, 190, 190);
  textSize(18);
  text("生命值耗盡，手電筒完全熄滅⋯⋯", width / 2, height / 2 - 25);
  text("遠處傳來沉重的腳步聲，被困的同學依然沒有獲救⋯⋯", width / 2, height / 2 + 5);

  fill(160, 170, 180);
  textSize(14);
  text("（點擊任意處重新挑戰）", width / 2, height / 2 + 75);
}

// 重設遊戲
function resetGame() {
  player.x = 160;
  player.y = 455;
  player.score = 0;
  player.health = 3;
  player.facing = -1;
  player.isMoving = false;
  player.walkFrame = 0;
  player.walkTimer = 0;
  currentQuestionIndex = 0;
  answeredInCurrentScene = 0;
  isAnswering = false;
  showCatTip = false;
  feedbackTimer = 0;

  npcs.classroom.state = "idle";
  npcs.corridor.state = "idle";
  npcs.health_room.state = "idle";

  for (let key in doorZones) {
    doorZones[key].locked = true;
    doorZones[key].isOpen = false;
  }
}