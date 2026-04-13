let canvas = document.querySelector("canvas");
let canvasHeight = window.innerHeight;
let canvasWidth = window.innerWidth;
let ctx = canvas.getContext("2d");


let gameMenu = document.getElementById("menu-container");
let scoreMenu = document.getElementById("score-menu");
let newGameButton = document.getElementById("new-game-btn");
let playPauseButton = document.getElementById("play-pause-button");
let continueButton = document.getElementById("continue-btn");


let saved = JSON.parse(localStorage.getItem("gameState")) || {};

//score
let score = saved.score || 0;
let highScore = Number(localStorage.getItem("highScore")) || 0;
let displayScore = Math.trunc(score).toString().padStart(9, '0');
let displayHighScore = Math.trunc(highScore).toString().padStart('9', 0);


//funtion
let gameOver = false;
let gamePaused = true;
let isLoopCanceled = false;
let animationId;


//road
let roadHeight = 70;
let roadWidth = roadHeight * 20;
let roadX = saved.roadX || 0;
let roadX2 = saved.roadX2 || roadX + roadWidth;
let roadImg;
let roadImg2;


//player
let playerHeight = 70;
let playerWidth = playerHeight * 20 / 31;
let playerX = saved.playerX || 50;
let playerY = saved.playerY || roadHeight - (roadHeight * 3 / 16);

let playerImg;

let player = {
  x: playerX,
  y: playerY,
  height: playerHeight,
  width: playerWidth
}


//obstacle
let obstacleArray = saved.obstacles || [];

let obstacleHeight = 25;
let obstacleWidth = 25;
let obstacleX = roadWidth;
let obstacleY = roadHeight - (roadHeight * 3 / 16);
let obstacleTimer = saved.obstacleTimer || 0;
let obstacleDelay = saved.obstacleDelay || 60 + 100 * Math.random(); 


//physics
let velocityX = saved.velocityX || -6;
let velocityY = saved.velocityY || 0;
let gravity = -0.3;
let friction = saved.friction || 0;


window.onload = function() {
  canvas.height = canvasHeight;
  canvas.width = canvasWidth;
  ctx.imageSmoothingEnabled = false;
  
  playPauseButton.addEventListener("click", () => {
    if (!gamePaused) {
      gamePaused = true;
      playPauseButton.querySelector("img").src = "/images/play-button.png";
      gameMenu.style.display = "flex";
      gameMenu.querySelector("h1").textContent = "Game Paused"
      cancelAnimationFrame(animationId);
    } else if (gamePaused) {
      gamePaused = false;
      playPauseButton.querySelector("img").src = "/images/pause-button.png";
      gameMenu.style.display = "none";
      requestAnimationFrame(gameLoop);
    }
  });
  
  newGameButton.addEventListener("click", () => {
    gamePaused = false;
    gameOver = false;
    cancelAnimationFrame(animationId);
    
    
    score = 0;
    roadX = 0
    roadX2 = roadX + roadWidth;
    playerX = 50;
    playerY = roadHeight - (roadHeight * 3 / 16);
    player.x = playerX;
    player.y = playerY;
    velocityX = -6;
    velocityY = 0
    friction = 0;
    obstacleArray.length = 0;
    obstacleTimer = 0;
    obstacleDelay = 60 + 100 * Math.random();
    
    gameMenu.style.display = "none";
    playPauseButton.querySelector("img").src = "/images/pause-button.png";
    continueButton.style.display = "block";
    scoreMenu.style.display = "none";
    scoreMenu.innerHTML = "<p>Score<br/><span>000000000</span></p><p id = 'menu-high-score'>999999999</p>";
    
    requestAnimationFrame(gameLoop);
  });
  
  continueButton.addEventListener("click", () => {
    gamePaused = false;
    gameMenu.style.display = "none";
    playPauseButton.querySelector("img").src = "/images/pause-button.png";
    requestAnimationFrame(gameLoop);
  });
  
  
  //load score
  document.getElementById("high-score").textContent = displayHighScore;
  document.getElementById("score").textContent = displayScore;
  
  //draw road
  roadImg = new Image();
  roadImg.src = "/images/grass-road.png";
  roadImg.onload = function() {
    ctx.drawImage(roadImg, 0, roadX, roadHeight, roadWidth);
  }
  roadImg2 = new Image();
  roadImg2.src = "/images/grass-road.png";
  roadImg2.onload = function() {
    ctx.drawImage(roadImg2, 0, roadX2, roadHeight, roadWidth);
  }
  
  
  //draw player
  playerImg = new Image();
  playerImg.src = "/images/player.png";
  playerImg.onload = function() {
    ctx.drawImage(playerImg, player.y, player.x, player.height, player.width);
  }
  
  canvas.addEventListener("touchstart", () => {
    if (!gameOver && !gamePaused && player.y == roadHeight - (roadHeight * 3 / 16)) {
      velocityY = 6;
    }
  });
  
  //draw obstacle
  for (let i = 0; i < obstacleArray.length; i++) {
    let obstacle = obstacleArray[i];
    ctx.fillStyle = "green";
    ctx.fillRect(obstacle.y, obstacle.x, obstacle.height, obstacle.width);
  }
}

function update() {
  if (gameOver) {
    friction += 0.04;
    velocityX = Math.min(velocityX + Math.trunc(friction), 0);
    friction -= Math.trunc(friction);
    
    player.x += velocityX;
  }
  
  if (!gameOver) {
    
    //count score
    score += 0.1;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
    }
    
    displayScore = Math.trunc(score).toString().padStart(9, '0');
    displayHighScore = Math.trunc(highScore).toString().padStart(9, '0');
  
    
    friction += -0.001;
    velocityX += Math.trunc(friction);
    friction -= Math.trunc(friction);
    
    player.y = Math.max(player.y + velocityY, roadHeight - (roadHeight * 3 / 16));
  }
  
  
  roadX += velocityX;
  roadX2 += velocityX;
  
  velocityY += gravity;
  
  obstacleTimer += 1;
  if (obstacleTimer > obstacleDelay) {
    obstacleTimer = 0;
    placeObstacle();
  }
  
  for (let i = 0; i < obstacleArray.length; i++) {
    let obstacle = obstacleArray[i];
    obstacle.x += velocityX;
    
    if (isColliding(player, obstacle)) {
      gameOver = true;
      gameMenu.style.display = "flex";
      continueButton.style.display = "none";
      scoreMenu.style.display = "block";
      scoreMenu.querySelector("span").textContent = displayScore;
      document.getElementById("menu-high-score").textContent = `High Score: ${displayHighScore}`;
      gameMenu.querySelector("h1").textContent = "Game Over";
      
      if (score == highScore) {
        scoreMenu.innerHTML = `<p>New High Score<br/><span style = "color: #E3B311"></span></p>`;
      }
    }
  }
  
  let gameState = {
    score,
    roadX,
    roadX2,
    playerX: player.x,
    playerY: player.y,
    velocityX,
    velocityY,
    friction,
    obstacles: obstacleArray,
    obstacleTimer,
    obstacleDelay
  };
  
  if (gameOver) {
    gameState = {
      score: 0,
      roadX: 0,
      roadX2: roadWidth,
      playerX: 50,
      playerY: roadHeight - (roadHeight * 3 / 16),
      velocityX: -6,
      velocityY: 0,
      friction: 0,
      obstacles: [],
      obstacleTimer: 0,
      obstacleDelay: 60 + 100 * Math.random()
    };
  }
  
  localStorage.setItem("gameState", JSON.stringify(gameState));
}

function renderRoad() {
  if (roadX <= -roadWidth) {
    roadX = roadX2 + roadWidth;
  }
  
  if (roadX2 <= -roadWidth) {
    roadX2 = roadX + roadWidth;
  }
  
  ctx.drawImage(roadImg, 0, roadX, roadHeight, roadWidth);
  ctx.drawImage(roadImg2, 0, roadX2, roadHeight, roadWidth);
}

function renderPlayer() {
  ctx.drawImage(playerImg, player.y, player.x, player.height, player.width);
}

function renderObstacle() {
  for (let i = 0; i < obstacleArray.length; i++) {
    let obstacle = obstacleArray[i];
    ctx.fillStyle = "green";
    ctx.fillRect(obstacle.y, obstacle.x, obstacle.height, obstacle.width);
  }
}

function placeObstacle() {
  let obstacle = {
    x: obstacleX,
    y: obstacleY,
    height: obstacleHeight,
    width: obstacleWidth
  }
  
  obstacleArray.push(obstacle);
  if (obstacleArray.length > 5) {
    obstacleArray.shift();
  }
  
  obstacleDelay = 60 + 100 * Math.random();
}

function isColliding(a, b) {
  return a.x + a.width > b.x &&
    a.x < b.x + b.width &&
    a.y + a.height > b.y &&
    a.y < b.y + b.height
}

function render() {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  
  //render score
  document.getElementById("score").textContent = displayScore;
  document.getElementById("high-score").textContent = displayHighScore;
  
  
  renderRoad();
  renderPlayer();
  renderObstacle();
}

function gameLoop() {
  if (velocityX == 0 || gamePaused) {
    return
  }
  
  update();
  render();
  
  animationId = requestAnimationFrame(gameLoop);
}