// Hand Pose Detection with ml5.js
// https://thecodingtrain.com/tracks/ml5js-beginners-guide/ml5/hand-pose

let video;
let handPose;
let hands = [];
let flames = []; // 用來儲存火苗粒子的陣列

function preload() {
  // Initialize HandPose model with flipped video input
  handPose = ml5.handPose({ flipped: true });
}

function mousePressed() {
  console.log(hands);
}

function gotHands(results) {
  hands = results;
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO, { flipped: true });
  video.hide();

  // Start detecting hands
  handPose.detectStart(video, gotHands);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  background('#a0ddff');

  // 計算影像 50% 大小與置中座標
  let vw = width * 0.5;
  let vh = height * 0.5;
  let vx = (width - vw) / 2;
  let vy = (height - vh) / 2;

  // 繪製攝影機影像
  image(video, vx, vy, vw, vh);

  // Ensure at least one hand is detected
  if (hands.length > 0 && video.width > 0) {
    // 計算縮放比例，使骨架能對齊縮放後的影像
    let scaleX = vw / video.width;
    let scaleY = vh / video.height;

    for (let hand of hands) {
      if (hand.confidence > 0.1) {
        // 根據左右手設定顏色 (線條與圓點共用)
        if (hand.handedness == "Left") {
          fill(255, 0, 255);
          stroke(255, 0, 255);
        } else {
          fill(255, 255, 0);
          stroke(255, 255, 0);
        }

        // 繪製手指的骨架線條
        strokeWeight(4);
        let fingerRanges = [
          [0, 4],   // 拇指 (加上手腕)
          [5, 8],   // 食指
          [9, 12],  // 中指
          [13, 16], // 無名指
          [17, 20]  // 小指
        ];
        
        for (let range of fingerRanges) {
          for (let i = range[0]; i < range[1]; i++) {
            let kp1 = hand.keypoints[i];
            let kp2 = hand.keypoints[i + 1];
            line(
              vx + kp1.x * scaleX, vy + kp1.y * scaleY,
              vx + kp2.x * scaleX, vy + kp2.y * scaleY
            );
          }
        }

        // Loop through keypoints and draw circles
        for (let i = 0; i < hand.keypoints.length; i++) {
          let keypoint = hand.keypoints[i];

          noStroke();
          // 加上影像的偏移量(vx, vy)並乘上縮放比例(scaleX, scaleY)
          circle(vx + keypoint.x * scaleX, vy + keypoint.y * scaleY, 16);
        }

        // 偵測拇指 (4) 與食指 (8) 是否靠近 (當作摩擦)
        let thumbTip = hand.keypoints[4];
        let indexTip = hand.keypoints[8];
        let thumbX = vx + thumbTip.x * scaleX;
        let thumbY = vy + thumbTip.y * scaleY;
        let indexX = vx + indexTip.x * scaleX;
        let indexY = vy + indexTip.y * scaleY;
        
        let d = dist(thumbX, thumbY, indexX, indexY);
        
        // 如果距離小於 40，則視為摩擦，產生火苗粒子
        if (d < 40) {
          let midX = (thumbX + indexX) / 2;
          let midY = (thumbY + indexY) / 2;
          // 每一幀產生多個粒子增加火焰感
          for (let p = 0; p < 3; p++) {
            flames.push(new FlameParticle(midX, midY));
          }
        }
      }
    }
  }

  // 更新並繪製所有火苗粒子
  for (let i = flames.length - 1; i >= 0; i--) {
    flames[i].update();
    flames[i].show();
    // 如果粒子的生命值耗盡，從陣列中移除
    if (flames[i].life <= 0) {
      flames.splice(i, 1);
    }
  }

  // 在畫布上方置中顯示指定文字
  fill(0); // 設定文字顏色為黑色
  textSize(32); // 設定文字大小
  textAlign(CENTER, TOP); // 設定文字對齊方式為水平置中、垂直靠上
  text("412730979陳品慈", width / 2, 30); // 在 (width/2, 30) 的座標繪製文字
}

// 定義火苗粒子類別
class FlameParticle {
  constructor(x, y) {
    this.x = x + random(-5, 5); // 給予初始的 x 軸些微亂數偏移
    this.y = y + random(-5, 5); // 給予初始的 y 軸些微亂數偏移
    this.vx = random(-1, 1);    // 左右飄動速度
    this.vy = random(-2, -5);   // 向上升起速度
    this.life = 255;            // 生命週期（透明度）
    this.r = random(10, 25);    // 火苗大小
  }
  
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= 15; // 逐漸消散
    this.r *= 0.95;  // 逐漸縮小
  }
  
  show() {
    noStroke();
    // 顏色使用黃橘紅色系，並隨生命週期調整透明度
    fill(255, random(100, 200), 0, this.life);
    circle(this.x, this.y, this.r);
  }
}
