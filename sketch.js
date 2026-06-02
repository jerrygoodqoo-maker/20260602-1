let stars = [];
const palette = ['#efd9ce', '#dec0f1', '#b79ced', '#957fef', '#7161ef'];

function setup() {
  createCanvas(windowWidth, windowHeight);
  // 初始化星星粒子
  for (let i = 0; i < 25; i++) {
    stars.push(new Star());
  }
}

function draw() {
  background('#231942'); // 使用深色背景讓粉嫩色系的星星更突出
  
  // 更新與顯示星星，並移除完全透明的星星
  for (let i = stars.length - 1; i >= 0; i--) {
    let star = stars[i];
    star.update();
    star.display();
    if (star.alpha <= 0) {
      stars.splice(i, 1);
    }
  }

  // 數量補充邏輯
  if (stars.length < 30) {
    // 低於 10 個加速產生 (每影格 10% 機率)，否則緩慢產生
    let spawnRate = stars.length < 10 ? 0.1 : 0.01;
    if (random() < spawnRate) {
      stars.push(new Star());
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

class Star {
  constructor() {
    this.pos = createVector(random(width), random(height));
    this.vel = p5.Vector.random2D().mult(random(1, 3));
    this.size = random(60, 110);
    this.color = color(random(palette));
    this.numPoints = 5;
    this.innerRadius = this.size * 0.55; // 增加內徑，讓轉角更圓潤
    this.outerRadius = this.size * 0.9;  // 調整外徑比例
    this.alpha = 255;
    this.isDead = false;
  }

  update() {
    if (this.isDead) {
      this.alpha -= 3; // 慢慢變淡
      return; // 停止移動
    }

    // 滑鼠避讓邏輯
    let mouse = createVector(mouseX, mouseY);
    let d = p5.Vector.dist(this.pos, mouse);

    // 判斷是否碰到：若距離小於外框則進入死亡狀態
    if (d < this.outerRadius) {
      this.isDead = true;
      this.vel.set(0, 0); // 停止移動
      return;
    }

    if (d < 200) {
      let flee = p5.Vector.sub(this.pos, mouse);
      flee.setMag(1); // 遠離速度設定為 1
      this.vel.add(flee);
    }

    this.pos.add(this.vel);
    this.vel.limit(4); // 限制最高速度，避免飛太快

    // 螢幕邊界環繞處理
    if (this.pos.x < -this.size) this.pos.x = width + this.size;
    if (this.pos.x > width + this.size) this.pos.x = -this.size;
    if (this.pos.y < -this.size) this.pos.y = height + this.size;
    if (this.pos.y > height + this.size) this.pos.y = -this.size;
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
    let c = isTouched ? color(150, 150, 150) : this.color;
    fill(red(c), green(c), blue(c), this.alpha);
    noStroke();
    this.drawRoundedStar(0, 0, currentInner, currentOuter, this.numPoints);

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
    let angle = atan2(mouseY - (this.pos.y + y), mouseX - (this.pos.x + x));
    let pupilDist = size * 0.2;
    let px = x + cos(angle) * pupilDist;
    let py = y + sin(angle) * pupilDist;
    
    fill(0, this.alpha);
    let pupilSize = size * 0.5;
    if (isScared) pupilSize *= 1.3; // 驚嚇時眼球放大
    ellipse(px, py, pupilSize, pupilSize);
  }
}
