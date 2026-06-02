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
  
  for (let star of stars) {
    star.update();
    star.display();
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
  }

  update() {
    this.pos.add(this.vel);

    // 螢幕邊界環繞處理
    if (this.pos.x < -this.size) this.pos.x = width + this.size;
    if (this.pos.x > width + this.size) this.pos.x = -this.size;
    if (this.pos.y < -this.size) this.pos.y = height + this.size;
    if (this.pos.y > height + this.size) this.pos.y = -this.size;
  }

  display() {
    // 計算滑鼠與物件的距離
    let d = dist(mouseX, mouseY, this.pos.x, this.pos.y);
    let isScared = d < 150;

    push();
    translate(this.pos.x, this.pos.y);
    
    // 繪製圓弧星星主體
    fill(this.color);
    noStroke();
    this.drawRoundedStar(0, 0, this.innerRadius, this.outerRadius, this.numPoints);

    // 眼睛參數
    let eyeSpacing = this.size * 0.25;
    let eyeY = -this.size * 0.1;
    let eyeSize = this.size * 0.25;
    if (isScared) eyeSize *= 1.4; // 驚嚇時眼睛放大

    // 繪製左右眼
    this.drawEye(-eyeSpacing, eyeY, eyeSize, isScared);
    this.drawEye(eyeSpacing, eyeY, eyeSize, isScared);

    // 嘴巴繪製
    noFill();
    stroke(0);
    strokeWeight(2.5);
    if (isScared) {
      fill(0); // 驚嚇時嘴巴變成圓形黑色
      ellipse(0, this.size * 0.25, eyeSize * 0.7, eyeSize * 0.8);
    } else {
      // 平時為弧形笑臉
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

  drawEye(x, y, size, isScared) {
    fill(255);
    noStroke();
    ellipse(x, y, size, size); // 眼白

    // 眼球朝向滑鼠位置
    let angle = atan2(mouseY - (this.pos.y + y), mouseX - (this.pos.x + x));
    let pupilDist = size * 0.2;
    let px = x + cos(angle) * pupilDist;
    let py = y + sin(angle) * pupilDist;
    
    fill(0);
    let pupilSize = size * 0.5;
    if (isScared) pupilSize *= 1.3; // 驚嚇時眼球放大
    ellipse(px, py, pupilSize, pupilSize);
  }
}
