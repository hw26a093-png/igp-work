

// @file プレイ画面


// 自機の移動速度
const PLAYER_SPEED = 4;

// 攻撃角度の変更速度
const PLAYER_ROTATE_SPEED = 0.03;

// 通常時の弾の性能
const NORMAL_BULLET_SPEED = 12;
const NORMAL_BULLET_RADIUS = 8;
const NORMAL_BULLET_SHOOT_INTERVAL = 30;

// フィーバー中の弾の性能
const FEVER_BULLET_SPEED = 20;
const FEVER_BULLET_RADIUS = 12;
const FEVER_BULLET_SHOOT_INTERVAL = 10;

// 現在の弾の性能
let BULLET_SPEED = NORMAL_BULLET_SPEED;
let BULLET_RADIUS = NORMAL_BULLET_RADIUS;
let BULLET_SHOOT_INTERVAL = NORMAL_BULLET_SHOOT_INTERVAL;

let bulletShootTimer = 0;

// 照準の長さ
const AIM_LENGTH = 100;

// 敵の出現間隔（フレーム）
const ENEMY_SPAWN_INTERVAL = 90;

// 敵の落下速度
const ENEMY_SPEED = 1.2;



const PLAYER_MAX_HP = 3;
let playerHP = PLAYER_MAX_HP;

// プレイヤー
let player = {
  x: 0,
  y: 0,
  angle: -Math.PI / 2
};

// フィーバーの設定
const FEVER_MAX_COUNT = 300;
let fevercount = 0;
let isFever = false;

// 弾の配列
let bullets = [];

// 敵の配列
let enemies = [];

// 敵の出現を管理するカウンター
let enemySpawnTimer = 0;


// 自機の初期化

function resetPlayer() {
  player.x = CANVAS_W / 2;
  player.y = CANVAS_H / 2;
  player.angle = -Math.PI / 2;
  playerHP = PLAYER_MAX_HP;
  bulletShootTimer = 0;
  bullets = [];
  enemies = [];
  fevercount = 0;
  isFever = false;

  BULLET_SPEED = NORMAL_BULLET_SPEED;
  BULLET_RADIUS = NORMAL_BULLET_RADIUS;
  BULLET_SHOOT_INTERVAL = NORMAL_BULLET_SHOOT_INTERVAL;

  enemySpawnTimer = 0;
}


//プレイ画面の更新

function updatePlaying() {
  // フィーバー開始判定
  if (!isFever && fevercount >= FEVER_MAX_COUNT) {
    isFever = true;
  }

  // フィーバー中の処理
  if (isFever) {
    BULLET_SPEED = FEVER_BULLET_SPEED;
    BULLET_RADIUS = FEVER_BULLET_RADIUS;
    BULLET_SHOOT_INTERVAL = FEVER_BULLET_SHOOT_INTERVAL;

    // フィーバーカウントを1減らす
    fevercount--;

    // フィーバー終了判定
    if (fevercount <= 0) {
      fevercount = 0;
      isFever = false;
    }
  }

  // 通常時の性能に戻す
  if (!isFever) {
    BULLET_SPEED = NORMAL_BULLET_SPEED;
    BULLET_RADIUS = NORMAL_BULLET_RADIUS;
    BULLET_SHOOT_INTERVAL = NORMAL_BULLET_SHOOT_INTERVAL;
  }

  // プレイヤーの移動
  if (isKeyDown('a')) {
    player.x -= PLAYER_SPEED;
  }
  if (isKeyDown('d')) {
    player.x += PLAYER_SPEED;
  }
  if (isKeyDown('w')) {
    player.y -= PLAYER_SPEED;
  }
  if (isKeyDown('s')) {
    player.y += PLAYER_SPEED;
  }

  // 攻撃角度の変更
  player.angle = Math.atan2(
    mouseY - player.y,
    mouseX - player.x
  );

  // 画面外への移動制限
  const halfWidth = images.player.width / 2;
  const halfHeight = images.player.height / 2;

  player.x = constrain(
    player.x,
    halfWidth,
    CANVAS_W - halfWidth
  );

  player.y = constrain(
    player.y,
    halfHeight,
    CANVAS_H - halfHeight
  );

  bulletShootTimer++;
  if (bulletShootTimer >= BULLET_SHOOT_INTERVAL) {
    shootBullet();
    bullets.count++;
    bulletShootTimer = 0;
  }



  // 弾の更新
  updateBullets();

  updateEnemies();

  checkBulletEnemyCollision();

  checkPlayerEnemyCollision();

  // 仮の終了操作
  if (wasKeyPressed('x')) {
    goToResult();
  }
  if (playerHP <= 0) {
    goToResult();
  }
}


//弾を発射する

function shootBullet() {

  const vx = Math.cos(player.angle) * BULLET_SPEED;
  const vy = Math.sin(player.angle) * BULLET_SPEED;

  bullets.push({
    x: player.x + Math.cos(player.angle) * 30,
    y: player.y + Math.sin(player.angle) * 30,
    vx: vx,
    vy: vy,
    bounceCount: 0,
    count: 0
  });
}


//弾を移動させる

function updateBullets() {

  for (let i = bullets.length - 1; i >= 0; i--) {

    const bullet = bullets[i];

    bullet.x += bullet.vx;
    bullet.y += bullet.vy;

    // 左右の壁に当たった場合
    if (
      bullet.x - BULLET_RADIUS < 0 ||
      bullet.x + BULLET_RADIUS > CANVAS_W
    ) {

      bullet.vx *= -1;

      // 画面内に戻す
      bullet.x = constrain(
        bullet.x,
        BULLET_RADIUS,
        CANVAS_W - BULLET_RADIUS
      );

      bullet.bounceCount++;
    }

    // 上下の壁に当たった場合
    if (
      bullet.y - BULLET_RADIUS < 0 ||
      bullet.y + BULLET_RADIUS > CANVAS_H
    ) {

      bullet.vy *= -1;

      // 画面内に戻す
      bullet.y = constrain(
        bullet.y,
        BULLET_RADIUS,
        CANVAS_H - BULLET_RADIUS
      );

      bullet.bounceCount++;
    }

    // 3回反射したら弾を削除
    if (bullet.bounceCount >= 3) {
      bullets.splice(i, 1);
    }
  }
}


// 敵を生成する

function spawnEnemy(x, y) {

  enemies.push({
    x: x,
    y: y,
    speed: ENEMY_SPEED
  });
}


// 敵の生成と移動

function updateEnemies() {

  // 敵の出現間隔をカウント
  enemySpawnTimer++;

  // 一定時間ごとに敵を生成
  if (enemySpawnTimer >= ENEMY_SPAWN_INTERVAL) {
    const pattern = Math.floor(Math.random() * 3) + 1;
    let groupcount;
    let enemiespergroup;

    if (pattern == 1) {
      groupcount = 1;
      enemiespergroup = 5;
    } else if (pattern == 2) {
      groupcount = 2;
      enemiespergroup = 3;
    } else if (pattern == 3) {
      groupcount = 3;
      enemiespergroup = 2;
    }
    const spacing = 60; // 敵の間隔
    for (let g = 0; g < groupcount; g++) {

      let centerx;

      if (groupcount == 1) {
        centerx = Math.random() * (CANVAS_W - 100) + 50;
      } else {
        centerx = (g + 1) * (CANVAS_W / (groupcount + 1));
      }

      for (let i = 0; i < enemiespergroup; i++) {
        const offset =
          (i - (enemiespergroup - 1) / 2) * spacing;

        spawnEnemy(
          centerx + offset,
          -images.enemy1.height / 2
        );
      }
    }

    enemySpawnTimer = 0;
  }

  // 敵を下方向に移動
  for (let i = enemies.length - 1; i >= 0; i--) {

    const enemy = enemies[i];

    enemy.y += enemy.speed;

    // 画面下に到達した敵を削除して体力を減らす
    if (enemy.y > CANVAS_H + images.enemy1.height / 2 - 60) {
      enemies.splice(i, 1);
      playerHP--;
    }
    if (enemy.x < 0 || enemy.x > CANVAS_W) {
      enemies.splice(i, 1);
    }
  }
}


// プレイ画面の描画

function drawPlaying() {

  // 背景
  image(images.playingBg, 0, 0, CANVAS_W, CANVAS_H);

  // 敵の描画
  for (const enemy of enemies) {

    image(
      images.enemy1,
      enemy.x - images.enemy1.width / 2,
      enemy.y - images.enemy1.height / 2
    );
  }

  // 照準の描画
  stroke(255, 220, 50);
  strokeWeight(4);

  const aimX =
    player.x + Math.cos(player.angle) * AIM_LENGTH;

  const aimY =
    player.y + Math.sin(player.angle) * AIM_LENGTH;

  line(player.x, player.y, aimX, aimY);

  noStroke();


  noStroke();
  // プレイヤーの描画
  const x = player.x - images.player.width / 2;
  const y = player.y - images.player.height / 2;

  image(images.player, x, y);

  // 弾の描画
  fill(0);

  for (const bullet of bullets) {
    ellipse(
      bullet.x,
      bullet.y,
      BULLET_RADIUS * 2,
      BULLET_RADIUS * 2
    );
  }

  // UI
  fill(40, 40, 40);
  textAlign(LEFT, TOP);
  textSize(24);
  text('SCORE: ' + gameData.score, 16, 16);

  textSize(16);
  text('WASD: 移動 / ←→: 照準 / SPACE: 発射', 16, 48);

  text('HP: ' + playerHP, 16, 80);

  // フィーバーゲージ
  drawFeverGauge();
}

// フィーバーゲージの描画
function drawFeverGauge() {

  // ゲージの位置と大きさ
  const gaugeX = CANVAS_W - 45;
  const gaugeY = CANVAS_H / 2 - 150;
  const gaugeW = 24;
  const gaugeH = 300;

  // ゲージの分割数
  const segmentCount = 30;
  const gap = 2;

  // 1つのブロックの高さ
  const segmentH = (gaugeH - gap * (segmentCount - 1))
    / segmentCount;

  // 現在のカウントから表示するブロック数を計算
  const filledCount = Math.ceil(
    Math.min(fevercount, FEVER_MAX_COUNT) / 10
  );

  // ゲージの背景
  noStroke();
  fill(40, 40, 40);
  rect(gaugeX, gaugeY, gaugeW, gaugeH, 5);

  // 下からブロックを積み上げる
  for (let i = 0; i < segmentCount; i++) {

    const segmentY =
      gaugeY + gaugeH - segmentH - i * (segmentH + gap);

    if (i < filledCount) {

      // フィーバー中は色を変える
      if (isFever) {
        fill(255, 100, 0);
      } else {
        fill(255, 200, 30);
      }

    } else {
      fill(90, 90, 90);
    }

    rect(gaugeX + 3, segmentY,
      gaugeW - 6, segmentH, 2);
  }

  // ゲージの外枠
  noFill();
  stroke(255);
  strokeWeight(2);
  rect(gaugeX, gaugeY, gaugeW, gaugeH, 5);

  noStroke();
}

// 円と四角形の当たり判定
function isCircleRectHit(circleX, circleY, radius, rectX, rectY, rectW, rectH) {

  // 円の中心に最も近い四角形上の座標を求める
  const closestX = Math.max(
    rectX - rectW / 2,
    Math.min(circleX, rectX + rectW / 2)
  );

  const closestY = Math.max(
    rectY - rectH / 2,
    Math.min(circleY, rectY + rectH / 2)
  );

  // 円の中心と最も近い点との距離
  const dx = circleX - closestX;
  const dy = circleY - closestY;

  return dx * dx + dy * dy <= radius * radius;
}




// 弾と敵の当たり判定
function checkBulletEnemyCollision() {

  for (let i = enemies.length - 1; i >= 0; i--) {

    const enemy = enemies[i];

    for (let j = bullets.length - 1; j >= 0; j--) {

      const bullet = bullets[j];

      // 弾と敵の当たり判定
      if (isCircleRectHit(
        bullet.x,
        bullet.y,
        BULLET_RADIUS,
        enemy.x,
        enemy.y,
        images.enemy1.width,
        images.enemy1.height
      )) {

        // 敵を倒す
        enemies.splice(i, 1);

        // スコア加算
        gameData.score += 100;
        if (!isFever) {
          fevercount += 5;
        }

        // 弾の反射方向を計算
        const dx = bullet.x - enemy.x;
        const dy = bullet.y - enemy.y;

        let nx, ny;

        // 左右の面に当たった場合
        if (Math.abs(dx / images.enemy1.width) >
          Math.abs(dy / images.enemy1.height)) {
          nx = Math.sign(dx);
          ny = 0;
        }
        // 上下の面に当たった場合
        else {
          nx = 0;
          ny = Math.sign(dy);
        }

        // 進行方向を反射
        const dot = bullet.vx * nx + bullet.vy * ny;

        bullet.vx -= 2 * dot * nx;
        bullet.vy -= 2 * dot * ny;

        // 敵から少し離す
        bullet.x = enemy.x + nx *
          (images.enemy1.width / 2 + BULLET_RADIUS + 1);

        bullet.y = enemy.y + ny *
          (images.enemy1.height / 2 + BULLET_RADIUS + 1);

        // 反射回数を加算
        bullet.bounceCount++;

        // 3回反射したら削除
        if (bullet.bounceCount >= 3) {
          bullets.splice(j, 1);
        }

        break;
      }
    }
  }
}


//プレイヤーと敵の当たり判定

function checkPlayerEnemyCollision() {

  for (let i = enemies.length - 1; i >= 0; i--) {

    const enemy = enemies[i];

    // プレイヤーと敵の距離
    const distance = dist(
      player.x,
      player.y,
      enemy.x,
      enemy.y
    );

    // プレイヤーの当たり判定
    const playerRadius = 30;

    // 敵の当たり判定
    const enemyRadius = 30;

    // 接触しているか確認
    if (distance < playerRadius + enemyRadius) {

      // 敵を削除
      enemies.splice(i, 1);

      // 体力を減らす
      playerHP--;

      // 体力が0以下にならないようにする
      playerHP = Math.max(0, playerHP);
    }
  }
}

