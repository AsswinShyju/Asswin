const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const flapSound = new Audio("jump.mp3");

let bird = {
    x: 50,
    y: 150,
    width: 80,
    height: 80,
    hitboxWidth: 40,
    hitboxHeight: 40,
    gravity: 0.5,
    velocity: 0,
    lift: -8
};

const landHeight = 0.01;

let pipes = [];
let score = 0;
let frameCount = 0;
let gameStarted = false;

const birdImg = new Image();
birdImg.src = "bird.png";

function drawLand() {
    ctx.fillStyle = "#000000ff";
    ctx.fillRect(0, canvas.height - landHeight, canvas.width, landHeight);
}

function drawPipes() {
    ctx.fillStyle = "green";
    pipes.forEach(pipe => {
        ctx.fillRect(pipe.x, 0, pipe.width, pipe.top);
        ctx.fillRect(pipe.x, canvas.height - pipe.bottom, pipe.width, pipe.bottom);
    });
}

async function saveScore(score) {
    const username = localStorage.getItem('currentUser');
    if (!username) return;

    try {
        await fetch('http://localhost:3000/leaderboard', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, score })
        });
    } catch (error) {
        console.error('Error saving score:', error);
    }
}

function update() {
    if (!gameStarted) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    bird.velocity += bird.gravity;
    bird.y += bird.velocity;

    if (bird.y + bird.height > canvas.height) {
        bird.y = canvas.height - bird.height;
        bird.velocity = 0;
    }

    drawBird();

    pipes.forEach(pipe => pipe.x -= 2);
    pipes = pipes.filter(pipe => pipe.x + pipe.width > 0);

    if (frameCount % 90 === 0) {
        const top = Math.random() * 200 + 50;
        const gap = 200;
        pipes.push({
            x: canvas.width,
            width: 50,
            top: top,
            bottom: canvas.height - top - gap
        });
    }

    drawPipes();

    ctx.fillStyle = "black";
    ctx.font = "24px Arial";
    ctx.fillText("Score: " + score, 10, 30);

    pipes.forEach(pipe => {
        const hitboxX = bird.x + (bird.width - bird.hitboxWidth) / 2;
        const hitboxY = bird.y + (bird.height - bird.hitboxHeight) / 2;

        if (
            hitboxX < pipe.x + pipe.width &&
            hitboxX + bird.hitboxWidth > pipe.x &&
            (hitboxY < pipe.top || hitboxY + bird.hitboxHeight > canvas.height - pipe.bottom)
        ) {
            resetGame();
        }
    });

    if (pipes.length > 0 && pipes[0].x + pipes[0].width < bird.x && !pipes[0].passed) {
        score++;
        pipes[0].passed = true;
    }


    frameCount++;
    requestAnimationFrame(update);


    if (bird.y + bird.height >= canvas.height - landHeight) {
        resetGame();
    }
}
function drawBird() {
    ctx.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
}

function resetGame() {
    saveScore(score);
    bird.y = 150;
    bird.velocity = 0;
    pipes = [];
    score = 0;
    gameStarted = false;
    ctx.fillStyle = "black";
    ctx.font = "36px Arial";
    ctx.fillText("Game Over! Click to restart", 5, canvas.height / 2);
}

function flap() {
    if (!gameStarted) {
        gameStarted = true;
        frameCount = 0;
        update();
    }
    bird.velocity = bird.lift;
    flapSound.currentTime = 0;
    flapSound.play();
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}
canvas.addEventListener("mousedown", flap);
canvas.addEventListener("touchstart", flap);

document.addEventListener("keydown", function (e) {
    if (e.code === "Space") {
        flap();
    }
});

ctx.fillStyle = "black";
ctx.font = "28px Arial";
ctx.fillText("Click to Start", 110, canvas.height / 2);


birdImg.onload = () => {
    ctx.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
    ctx.fillStyle = "black";
    ctx.font = "28px Arial";
    ctx.fillText("Click to Start", 110, canvas.height / 2);
};
