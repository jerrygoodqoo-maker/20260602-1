let stars = [];
let splatters = [];
let bullets = [];
let score = 0;
let gameTime = 60; // 遊戲時間1分鐘
let startTime;
let gameState = "START"; // 遊戲狀態: START, PLAY, GAMEOVER

const palette = [
  '#efd9ce', '#dec0f1', '#b79ced', '#957fef', '#7161ef',
  '#73fbd3', '#44e5e7', '#59d2fe', '#4a8fe7', '#5c7aff'
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  startTime = millis();
  // 初始化星星粒子
  for (let i = 0; i < 25; i++) {
    stars.push(new Star());
  }
}

function draw() {
  background('#231942'); // 使用深色背景讓粉嫩色系的星星更突出
  
  // 無論什麼狀態都顯示噴漆斑點（背景感）
  for (let i = splatters.length - 1; i >= 0; i--) {
    splatters[i].update();
    splatters[i].display();
    if (splatters[i].alpha <= 0) splatters.splice(i, 1);
  }

  if (gameState === "START") {
    drawStartScreen();
    updateAndShowStars(); // 在背景跑星星增加動感
  } else if (gameState === "PLAY") {
    handleGamePlay();
  } else if (gameState === "GAMEOVER") {
    updateAndShowStars();
    drawGameOver(score);
  }
}

function handleGamePlay() {
  let elapsed = floor((millis() - startTime) / 1000);
  let timeLeft = max(0, gameTime - elapsed);

  // 更新與顯示子彈
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].update();
    bullets[i].display();
    // 移除超出螢幕的子彈
    if (bullets[i].pos.x < 0 || bullets[i].pos.x > width || 
        bullets[i].pos.y < 0 || bullets[i].pos.y > height) {
      bullets.splice(i, 1);
    }
  }

  // 更新與顯示星星
  for (let i = stars.length - 1; i >= 0; i--) {
    let star = stars[i];
    star.update();

    // 子彈與星星的碰撞偵測
    for (let j = bullets.length - 1; j >= 0; j--) {
      let d = dist(bullets[j].pos.x, bullets[j].pos.y, star.pos.x, star.pos.y);
      if (d < star.outerRadius) {
        // 積分邏輯：越大分越少，範圍約在 5~15 分，平均 10 分
        let points = floor(map(star.size, 32, 65, 15, 5));
        // 判定顏色是否相同：比對子彈顏色與星星顏色
        star.isMatched = (color(bullets[j].color).toString() === star.color.toString());

        // 同色擊中分數+30%
        if (star.isMatched) {
          points = floor(points * 1.3);
        }

        score += points;
        star.isDead = true;
        bullets.splice(j, 1); // 子彈消失
        break;
      }
    }

    // 如果星星死亡，產生噴漆並移除
    if (star.isDead) {
      splatters.push(new Splatter(star.pos.x, star.pos.y, star.color, star.isMatched));
      stars.splice(i, 1);
    } else {
      star.display();
    }
  }

  // 數量補充邏輯
  let spawnRate = stars.length < 10 ? 0.2 : 0.02;
  if (random() < spawnRate) {
    stars.push(new Star());
  }

  drawTurret();
  drawUI(score, timeLeft);

  if (timeLeft <= 0) {
    gameState = "GAMEOVER";
  }
}

function updateAndShowStars() {
  for (let star of stars) {
    star.update();
    star.display();
  }
}

function drawUI(score, timeLeft) {
  push();
  fill(255);
  noStroke();
  textSize(24);
  textAlign(LEFT, TOP);
  text(`Score: ${score}`, 20, 20);
  text(`Time: ${floor(timeLeft / 60)}:${nf(timeLeft % 60, 2)}`, 20, 50);
  pop();
}

function drawStartScreen() {
  push();
  textAlign(CENTER, CENTER);
  // 標題
  fill('#73fbd3');
  textSize(80);
  text("STAR PAINT", width / 2, height / 2 - 100);
  
  // 開始按鈕
  drawButton("START GAME", width / 2, height / 2 + 50, '#7161ef');
  pop();
}

function drawGameOver(finalScore) {
  push();
  fill(0, 180);
  rect(0, 0, width, height);
  
  textAlign(CENTER, CENTER);
  fill('#ff71ce'); // 霓虹粉
  textSize(60);
  text("GAME OVER", width / 2, height / 2 - 80);
  
  fill(255);
  textSize(30);
  text(`Final Score: ${finalScore}`, width / 2, height / 2);
  
  // 按鈕
  drawButton("PLAY AGAIN", width / 2 - 120, height / 2 + 100, '#4a8fe7', 200);
  drawButton("EXIT", width / 2 + 120, height / 2 + 100, '#7161ef', 200);
  pop();
}

function drawButton(txt, x, y, col, w = 250) {
  let h = 60;
  rectMode(CENTER);
  // 檢查滑鼠是否懸停
  let isHover = abs(mouseX - x) < w / 2 && abs(mouseY - y) < h / 2;
  
  stroke(255);
  strokeWeight(isHover ? 4 : 2);
  fill(isHover ? color(col) : color(red(color(col)), green(color(col)), blue(color(col)), 200));
  rect(x, y, w, h, 20);
  
  noStroke();
  fill(255);
  textSize(24);
  text(txt, x, y);
}

function resetGame() {
  stars = [];
  bullets = [];
  splatters = [];
  score = 0;
  startTime = millis();
  for (let i = 0; i < 25; i++) stars.push(new Star());
}

function mousePressed() {
  if (gameState === "START") {
    if (abs(mouseX - width / 2) < 125 && abs(mouseY - (height / 2 + 50)) < 30) {
      resetGame();
      gameState = "PLAY";
    }
    return;
  }

  if (gameState === "GAMEOVER") {
    // 再玩一次
    if (abs(mouseX - (width / 2 - 120)) < 100 && abs(mouseY - (height / 2 + 100)) < 30) {
      resetGame();
      gameState = "PLAY";
    }
    // 結束 (回主選單)
    if (abs(mouseX - (width / 2 + 120)) < 100 && abs(mouseY - (height / 2 + 100)) < 30) {
      gameState = "START";
    }
    return;
  }

  let angle = atan2(mouseY - height/2, mouseX - width/2);
  let col = random(palette);
  bullets.push(new Bullet(width/2, height/2, angle, col));
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

class Star {
  constructor() {
    // 產生時避開滑鼠附近，避免剛出生就判定死亡
    let validPos = false;
    while (!validPos) {
      this.pos = createVector(random(width), random(height));
      let dMouse = dist(this.pos.x, this.pos.y, mouseX, mouseY);
      let dCenter = dist(this.pos.x, this.pos.y, width / 2, height / 2);
      if (dMouse > 300 && dCenter > 200) {
        validPos = true;
      }
    }

    this.vel = p5.Vector.random2D().mult(random(1, 3));
    this.size = random(32, 65); // 大小增加 30% 平均值
    this.color = color(random(palette));
    this.numPoints = 5;
    this.innerRadius = this.size * 0.55; // 增加內徑，讓轉角更圓潤
    this.outerRadius = this.size * 0.9;  // 調整外徑比例
    this.alpha = 255;
    this.isDead = false;
    this.isMatched = false; // 初始化顏色匹配狀態
    this.angle = random(TWO_PI); // 起始角度
    this.rotSpeed = random(-0.02, 0.02); // 隨機旋轉速度與方向
  }

  update() {
    this.angle += this.rotSpeed; // 更新旋轉角度

    // 滑鼠避讓邏輯
    let mouse = createVector(mouseX, mouseY);
    let d = p5.Vector.dist(this.pos, mouse);

    if (d < 200) {
      let flee = p5.Vector.sub(this.pos, mouse);
      flee.setMag(2.5); // 遠離速度提升至 2.5
      this.vel.add(flee);
    }

    // 砲台避讓邏輯 (中央隱形範圍)
    let center = createVector(width / 2, height / 2);
    let dCenter = p5.Vector.dist(this.pos, center);
    if (dCenter < 180) {
      let fleeCenter = p5.Vector.sub(this.pos, center);
      fleeCenter.setMag(3); // 給予稍強的推力確保不穿過砲台
      this.vel.add(fleeCenter);
    }

    this.pos.add(this.vel);
    this.vel.limit(4); // 限制最高速度，避免飛太快

    // 螢幕邊界反彈處理
    if (this.pos.x < this.outerRadius) {
      this.pos.x = this.outerRadius;
      this.vel.x *= -1;
    } else if (this.pos.x > width - this.outerRadius) {
      this.pos.x = width - this.outerRadius;
      this.vel.x *= -1;
    }
    
    if (this.pos.y < this.outerRadius) {
      this.pos.y = this.outerRadius;
      this.vel.y *= -1;
    } else if (this.pos.y > height - this.outerRadius) {
      this.pos.y = height - this.outerRadius;
      this.vel.y *= -1;
    }
  }

  display() {
    // 計算滑鼠與物件的距離
    let d = dist(mouseX, mouseY, this.pos.x, this.pos.y);
    let isScared = d < 200;
    let isTouched = this.isDead;

    // 處理「軟掉」的視覺效果：被碰到時縮小半徑並減少內外徑差
    let currentInner = this.innerRadius;
    let currentOuter = this.outerRadius;
    if (isTouched) {
      currentInner = this.size * 0.4;
      currentOuter = this.size * 0.45; // 腳縮回來，變成軟趴趴的樣子
    }

    push();
    translate(this.pos.x, this.pos.y);
    
    // 繪製圓弧星星主體
    push();
    rotate(this.angle); // 僅旋轉星星主體
    let c = isTouched ? color(150, 150, 150) : this.color;
    fill(red(c), green(c), blue(c), this.alpha);
    noStroke();
    this.drawRoundedStar(0, 0, currentInner, currentOuter, this.numPoints);
    pop();

    // 眼睛參數
    let eyeSpacing = this.size * 0.25;
    let eyeY = -this.size * 0.1;
    let eyeSize = this.size * 0.25;
    if (isScared && !isTouched) eyeSize *= 1.4; // 驚嚇時眼睛放大

    // 繪製左右眼
    this.drawEye(-eyeSpacing, eyeY, eyeSize, isScared, isTouched);
    this.drawEye(eyeSpacing, eyeY, eyeSize, isScared, isTouched);

    // 嘴巴繪製
    if (isTouched) {
      noFill();
      stroke(0, this.alpha);
      strokeWeight(2);
      // 被碰到時，嘴巴變成長形的 X
      let mx = 0;
      let my = this.size * 0.25;
      let ms = eyeSize * 0.15; // 嘴巴的 X 比較小
      line(mx - ms, my - ms, mx + ms, my + ms);
      line(mx + ms, my - ms, mx - ms, my + ms);
    } else if (isScared) {
      noStroke();
      fill(0, this.alpha); // 驚嚇時嘴巴變成圓形黑色
      ellipse(0, this.size * 0.25, eyeSize * 0.7, eyeSize * 0.8);
    } else {
      // 平時為弧形笑臉 (沒被碰到也沒驚嚇)
      noFill();
      stroke(0, this.alpha);
      strokeWeight(3);
      arc(0, this.size * 0.1, this.size * 0.4, this.size * 0.3, 0.2, PI - 0.2);
    }

    pop();
  }

  drawRoundedStar(x, y, radius1, radius2, npoints) {
    let angle = TWO_PI / npoints;
    let halfAngle = angle / 2.0;
    beginShape();
    // 增加重複點位並調整點序，使 curveVertex 產生的曲線在尖端與凹處都極度圓滑
    for (let i = -2; i < npoints + 3; i++) {
      let a = i * angle;
      curveVertex(x + cos(a) * radius2, y + sin(a) * radius2); // 星星的「角」
      curveVertex(x + cos(a + halfAngle) * radius1, y + sin(a + halfAngle) * radius1); // 星星的「凹處」
    }
    endShape(CLOSE);
  }

  drawEye(x, y, size, isScared, isTouched) {
    if (isTouched) {
      stroke(0, this.alpha);
      strokeWeight(2);
      let xSize = size * 0.35; // 眼睛的 X 相對較大
      line(x - xSize, y - xSize, x + xSize, y + xSize);
      line(x + xSize, y - xSize, x - xSize, y + xSize);
      return;
    }
    fill(255, this.alpha);
    noStroke();
    ellipse(x, y, size, size); // 眼白

    // 眼球朝向滑鼠位置
    let worldEyeX = this.pos.x + x;
    let worldEyeY = this.pos.y + y;
    let angle = atan2(mouseY - worldEyeY, mouseX - worldEyeX);
    
    let pupilDist = size * 0.2;
    let px = x + cos(angle) * pupilDist;
    let py = y + sin(angle) * pupilDist;
    
    fill(0, this.alpha);
    let pupilSize = size * 0.5;
    if (isScared) pupilSize *= 1.3; // 驚嚇時眼球放大
    ellipse(px, py, pupilSize, pupilSize);
  }
}

// 噴漆砲台繪製
function drawTurret() {
  push();
  translate(width / 2, height / 2);
  let angle = atan2(mouseY - height / 2, mouseX - width / 2);
  rotate(angle);
  
  // 砲管
  fill('#4a8fe7');
  stroke(255, 100);
  rect(0, -15, 50, 30, 5);
  
  // 砲身底座
  fill('#7161ef');
  ellipse(0, 0, 60, 60);
  fill(255, 50);
  ellipse(0, 0, 40, 40);
  pop();
}

// 子彈類別
class Bullet {
  constructor(x, y, angle, col) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.fromAngle(angle).mult(10); // 子彈速度
    this.color = col;
  }
  update() {
    // 在路徑上遺留噴漆殘留
    if (frameCount % 1 === 0) {
      splatters.push(new PaintResidue(this.pos.x, this.pos.y, this.color));
    }
    this.pos.add(this.vel);
  }
  display() {
    fill(this.color);
    noStroke();
    ellipse(this.pos.x, this.pos.y, 20, 20); // 球體變大
  }
}

// 輕量化的噴漆路徑遺留類別
class PaintResidue {
  constructor(x, y, col) {
    this.pos = createVector(x + random(-5, 5), y + random(-5, 5));
    this.color = col;
    this.alpha = 180;
    this.size = random(4, 12);
  }
  update() { this.alpha -= 2; } // 減慢消失速度，讓遺留顏色更久
  display() {
    let c = this.color;
    fill(red(c), green(c), blue(c), this.alpha);
    noStroke();
    ellipse(this.pos.x, this.pos.y, this.size);
  }
}

// 噴漆感斑點類別
class Splatter {
  constructor(x, y, col, isMatched = false) {
    this.pos = createVector(x, y);
    this.color = col;
    this.alpha = 255;
    this.dots = [];
    // 基準噴漆量設為 160，同色擊中時翻倍為 320
    let dotCount = isMatched ? 320 : 160;
    for (let i = 0; i < dotCount; i++) {
      let angle = random(TWO_PI);
      // 加大噴漆範圍，同色擊中時範圍更廣
      let maxRadius = isMatched ? 120 : 80;
      let r = random(0, maxRadius);
      this.dots.push({
        x: cos(angle) * r,
        y: sin(angle) * r,
        size: random(2, 10),
        drip: random() < 0.2 ? random(0.2, 0.8) : 0 // 20% 的機率會向下流漆
      });
    }
  }

  update() {
    this.alpha -= 1; // 減慢消失速度，實現停留時長翻倍
    for (let d of this.dots) {
      if (d.drip > 0) d.y += d.drip; // 流漆效果
    }
  }

  display() {
    noStroke();
    let c = this.color;
    fill(red(c), green(c), blue(c), this.alpha);
    for (let d of this.dots) {
      ellipse(this.pos.x + d.x, this.pos.y + d.y, d.size);
    }
  }
}
