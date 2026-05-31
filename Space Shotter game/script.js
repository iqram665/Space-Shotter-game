const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ১. গেমের স্কোর এবং স্টেট
let score = 0;
let gameOver = false;

// ২. প্লেয়ার অবজেক্ট
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    speed: 7,
    color: "#00ffcc"
};

// ৩. বুলেট এবং এনিমি লিস্ট (অ্যারে)
let bullets = [];
let enemies = [];
let keys = {};

// ৪. কিবোর্ড ইনপুট লিসেনার
window.addEventListener("keydown", (e) => { keys[e.code] = true; });
window.addEventListener("keyup", (e) => { keys[e.code] = false; });

// স্পেসবার চাপলে লেজার শ্যুট হবে
window.addEventListener("keypress", (e) => {
    if (e.code === "Space" && !gameOver) {
        bullets.push({
            x: player.x + player.width / 2 - 2.5,
            y: player.y,
            width: 5,
            height: 15,
            speed: 10,
            color: "#ff0055"
        });
    }
});

// ৫. এনিমি তৈরি করার ফাংশন (প্রতি ১ সেকেন্ড পর পর নতুন এনিমি আসবে)
function spawnEnemy() {
    if (gameOver) return;
    
    // এনিমি ক্যানভাসের যেকোনো random x পজিশন থেকে তৈরি হবে
    const size = 40;
    const x = Math.random() * (canvas.width - size);
    
    enemies.push({
        x: x,
        y: -size, // স্ক্রিনের ঠিক উপর থেকে শুরু হবে
        width: size,
        height: size,
        speed: 2 + Math.random() * 3, // একেক এনিমির স্পিড একেক রকম হবে
        color: "#ffcc00"
    });
}
// প্রতি ১০০০ মিলিসেকেন্ডে (১ সেকেন্ড) একটা করে এনিমি তৈরি হবে
setInterval(spawnEnemy, 1000);

// ৬. গেমের লজিক আপডেট করা
function update() {
    if (gameOver) return;

    // প্লেয়ার মুভমেন্ট
    if (keys["ArrowLeft"] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys["ArrowRight"] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }

    // বুলেট মুভমেন্ট
    bullets.forEach((bullet, bIndex) => {
        bullet.y -= bullet.speed;
        if (bullet.y < 0) {
            bullets.splice(bIndex, 1);
        }
    });

    // এনিমি মুভমেন্ট এবং আপডেট
    enemies.forEach((enemy, eIndex) => {
        enemy.y += enemy.speed;

        // এনিমি যদি প্লেয়ারকে টাচ করে (Game Over)
        if (
            enemy.x < player.x + player.width &&
            enemy.x + enemy.width > player.x &&
            enemy.y < player.y + player.height &&
            enemy.y + enemy.height > player.y
        ) {
            gameOver = true;
        }

        // এনিমি যদি স্ক্রিনের নিচে চলে যায়, তাহলে রিমুভ করা
        if (enemy.y > canvas.height) {
            enemies.splice(eIndex, 1);
        }
    });

    // কলিশন ডিটেকশন (বুলেট দিয়ে এনিমিকে আঘাত করা)
    bullets.forEach((bullet, bIndex) => {
        enemies.forEach((enemy, eIndex) => {
            if (
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
            ) {
                // বুলেট ও এনিমি দুটিই রিমুভ হবে এবং স্কোর বাড়বে
                setTimeout(() => {
                    enemies.splice(eIndex, 1);
                    bullets.splice(bIndex, 1);
                    score += 10;
                }, 0);
            }
        });
    });
}

// ৭. স্ক্রিনে সবকিছু ড্র (Draw) করা
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // প্লেয়ার ড্র
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // বুলেট ড্র
    bullets.forEach((bullet) => {
        ctx.fillStyle = bullet.color;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });

    // এনিমি ড্র (হলুদ রঙের বক্স)
    enemies.forEach((enemy) => {
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    });

    // স্কোরবোর্ড ড্র
    ctx.fillStyle = "#fff";
    ctx.font = "20px Arial";
    ctx.fillText("Score: " + score, 20, 30);

    // গেম ওভার টেক্সট
    if (gameOver) {
        ctx.fillStyle = "red";
        ctx.font = "50px Arial";
        ctx.fillText("GAME OVER", canvas.width / 2 - 150, canvas.height / 2);
        ctx.fillStyle = "#fff";
        ctx.font = "20px Arial";
        ctx.fillText("Refresh the page to restart", canvas.width / 2 - 120, canvas.height / 2 + 50);
    }
}

// ৮. মেইন গেম লুপ
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// গেম শুরু
gameLoop();