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
let displayHighScore = Math.trunc(highScore).toString().padStart(9, '0');


//funtion
let gameOver = false;
let gamePaused = true;
let animationId;


//layers
let layerHeight = canvasWidth;
let layerWidth = layerHeight * 4;
let foregroundX = saved.foregroundX || 0;
let midgroundX = saved.midgroundX || 0;
let backgroundX = saved.backgroundX || 0;
let backgroundImg = new Image();
let midgroundImg = new Image();
let foregroundImg = new Image();


//player
let playerHeight = 60;
let playerWidth = playerHeight * 3 / 4;
let playerX = saved.playerX || 50;
let playerY = saved.playerY || layerHeight - (layerHeight / 4) - playerHeight;

let playerImg = new Image();

let player = {
  x: playerX,
  y: playerY,
  height: playerHeight,
  width: playerWidth
}

let frames = 0;
let currentFrame = 0;
let playerFrameX = (currentFrame * 17);


//obstacle
let obstacleArray = saved.obstacles || [];

let obstacleHeight = 32;
let obstacleWidth = obstacleHeight;
let obstacleX = layerWidth;
let obstacleY = layerHeight - (layerHeight / 4) - obstacleHeight;
let obstacleImg1 = new Image();
let obstacleImg2 = new Image();
let obstacleImgs = [obstacleImg1, obstacleImg2];
let obstacleTimer = saved.obstacleTimer || 0;
let obstacleDelay = saved.obstacleDelay || 60 + 100 * Math.random();


//physics
let velocityX = saved.velocityX || -6;
let velocityY = saved.velocityY || 0;
let gravity = 0.3;
let friction = saved.friction || 0;


window.onload = function() {
  canvas.height = canvasHeight;
  canvas.width = canvasWidth;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(canvasWidth, 0)
  ctx.rotate(Math.PI / 2);
  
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
    foregroundX = 0;
    midgroundX = 0;
    backgroundX = 0;
    playerX = 50;
    playerY = layerHeight - (layerHeight / 4) - playerHeight;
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
  
  //draw layers
  backgroundImg.src = "/images/background.png";
  midgroundImg.src = "/images/midground.png";
  foregroundImg.src = "/images/foreground.png";
  
  backgroundImg.onload = function() {
    ctx.drawImage(backgroundImg, backgroundX, 0, layerWidth, layerHeight);
    ctx.drawImage(backgroundImg, backgroundX + layerWidth, 0, layerWidth, layerHeight);
  }
  
  midgroundImg.onload = function() {
    ctx.drawImage(midgroundImg, midgroundX, 0, layerWidth, layerHeight);
    ctx.drawImage(midgroundImg, midgroundX + layerWidth, 0, layerWidth, layerHeight);
  }
  
  foregroundImg.onload = function() {
    ctx.drawImage(foregroundImg, foregroundX, 0, layerWidth, layerHeight);
    ctx.drawImage(foregroundImg, foregroundX + layerWidth, 0, layerWidth, layerHeight);
  }
  
  
  //draw player
  playerImg.src = "/images/player.png";
  playerImg.onload = function() {
    ctx.drawImage(playerImg, 0, 0, 17, 20, player.x, player.y, player.width, player.height);
  }
  
  canvas.addEventListener("touchstart", () => {
    if (!gameOver && !gamePaused && player.y == layerHeight - (layerHeight / 4) - playerHeight) {
      velocityY = -6;
    }
  });
  
  //draw obstacle
  obstacleArray.forEach(obstacle => {
    obstacle.img = obstacleImgs[obstacle.index];
  });
  obstacleImg1.src = "/images/obstacle-1.png";
  obstacleImg2.src = "/images/obstacle-2.png";
  obstacleImg1.onload = function() {
    obstacleArray.forEach(obstacle => {
      ctx.drawImage(obstacle.img, obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    });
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
    
    player.y = Math.min(player.y + velocityY, layerHeight - (layerHeight / 4) - playerHeight);
    
    
    frames = (frames + 1) % 3;
    
    if (frames == 2 && player.y == layerHeight - (layerHeight / 4) - playerHeight) {
      currentFrame = (currentFrame + 1) % 4;
      playerFrameX = (currentFrame * 17);
    }
  }
  
  
  foregroundX += velocityX;
  midgroundX += Math.trunc(velocityX / 2);
  backgroundX += Math.trunc(velocityX / 6);
  
  velocityY += gravity;
  
  obstacleTimer += 1;
  if (obstacleTimer > obstacleDelay) {
    obstacleTimer = 0;
    placeObstacle();
  }
  
  obstacleArray.forEach(obstacle => {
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
  });
  
  let gameState = {
    score,
    foregroundX,
    midgroundX,
    backgroundX,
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
      foregroundX: 0,
      midgroundX: 0,
      backgroundX: 0,
      playerX: 50,
      playerY: layerHeight - (layerHeight / 4) - playerHeight,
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

function renderLayer() {
  if (foregroundX <= -layerWidth) {
    foregroundX += layerWidth;
  }
  
  if (midgroundX <= -layerWidth) {
    midgroundX += layerWidth;
  }
  
  if (backgroundX <= -layerWidth) {
    backgroundX += layerWidth;
  }
  
  ctx.drawImage(backgroundImg, backgroundX, 0, layerWidth, layerHeight);
  ctx.drawImage(backgroundImg, backgroundX + layerWidth, 0, layerWidth, layerHeight);
  
  ctx.drawImage(midgroundImg, midgroundX, 0, layerWidth, layerHeight);
  ctx.drawImage(midgroundImg, midgroundX + layerWidth, 0, layerWidth, layerHeight);
  
  ctx.drawImage(foregroundImg, foregroundX, 0, layerWidth, layerHeight);
  ctx.drawImage(foregroundImg, foregroundX + layerWidth, 0, layerWidth, layerHeight);
}

function renderPlayer() {
  ctx.drawImage(playerImg, playerFrameX, 0, 17, 20, player.x, player.y, player.width, player.height);
}

function renderObstacle() {
  obstacleArray.forEach(obstacle => {
    ctx.drawImage(obstacle.img, obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  });
}

function placeObstacle() {
  let i = Math.floor(obstacleImgs.length * Math.random());
  let obstacle = {
    x: obstacleX,
    y: obstacleY,
    height: obstacleHeight,
    width: obstacleWidth,
    img: obstacleImgs[i],
    index: i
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
  ctx.clearRect(0, 0, canvasHeight, canvasWidth);
  
  //render score
  document.getElementById("score").textContent = displayScore;
  document.getElementById("high-score").textContent = displayHighScore;
  
  
  renderLayer();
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