// --- Player hit by enemy bullet ---
let gameOverReason = "time"; // "time" or "exploded"

function checkPlayerHit() {
	if (gameOver) return;
	for (let bullet of enemyBullets) {
		const dx = bullet.x - ship.x;
		const dy = bullet.y - ship.y;
		const dist = Math.sqrt(dx * dx + dy * dy);
		if (dist < ship.radius + bullet.radius) {
			bullet.active = false;
			triggerExplosion(ship.x, ship.y);
			gameOver = true;
			gameOverReason = "exploded";
			break;
		}
	}
}

// --- Ship Class ---
class Ship {
       constructor(x, y, color = '#fff') {
	       this.x = x;
	       this.y = y;
	       this.angle = 0; // radians
	       this.velocity = { x: 0, y: 0 };
	       this.radius = 20;
	       this.color = color;
       }

       draw(ctx) {
	       ctx.save();
	       ctx.translate(this.x, this.y);
	       ctx.rotate(this.angle);
	       ctx.strokeStyle = this.color;
	       ctx.lineWidth = 2;
	       ctx.beginPath();
	       ctx.moveTo(this.radius, 0);
	       ctx.lineTo(-this.radius * 0.6, this.radius * 0.7);
	       ctx.lineTo(-this.radius * 0.6, -this.radius * 0.7);
	       ctx.closePath();
	       ctx.stroke();
	       ctx.restore();
       }
}

// --- Setup Canvas and Ship ---

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Starfield ---
const STAR_COUNT = 80;
const stars = [];
for (let i = 0; i < STAR_COUNT; i++) {
	stars.push({
		x: Math.random() * canvas.width,
		y: Math.random() * canvas.height,
		r: Math.random() * 1.2 + 0.5,
		a: Math.random() * 0.5 + 0.5 // alpha
	});
}

// --- Asteroids and Debris Fields ---
const ASTEROID_COUNT = 6;
const DEBRIS_FIELD_COUNT = 2;
const asteroids = [];
const debrisFields = [];

function randomCircle(minR, maxR) {
	return {
		x: Math.random() * canvas.width,
		y: Math.random() * canvas.height,
		r: Math.random() * (maxR - minR) + minR
	};
}

// Asteroids: big, blocky
for (let i = 0; i < ASTEROID_COUNT; i++) {
	asteroids.push(randomCircle(22, 44));
}
// Debris fields: larger, semi-transparent
for (let i = 0; i < DEBRIS_FIELD_COUNT; i++) {
	debrisFields.push(randomCircle(60, 100));
}

function drawObstacles(ctx) {
	// Debris fields (draw first, semi-transparent)
	for (const d of debrisFields) {
		ctx.save();
		ctx.globalAlpha = 0.18;
		ctx.beginPath();
		ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
		ctx.fillStyle = '#8cf';
		ctx.fill();
		ctx.restore();
	}
	// Asteroids
	for (const a of asteroids) {
		ctx.save();
		ctx.beginPath();
		ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
		ctx.fillStyle = '#888';
		ctx.strokeStyle = '#fff2';
		ctx.lineWidth = 2;
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}
}

function drawStars(ctx) {
	ctx.save();
	ctx.fillStyle = '#fff';
	for (const star of stars) {
		ctx.globalAlpha = star.a;
		ctx.beginPath();
		ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.globalAlpha = 1;
	ctx.restore();
}


let score = 0;
let scoreFlash = 0; // 0 = no flash, >0 = frames left to flash

// --- Timer ---
let timeLeft = 60; // seconds
let gameOver = false;
let timerInterval = setInterval(() => {
	if (!gameOver && timeLeft > 0) {
		timeLeft--;
		if (timeLeft === 0) {
			gameOver = true;
			gameOverReason = "time";
		}
	}
}, 1000);

const ship = new Ship(canvas.width / 2, canvas.height / 2, '#fff');

// --- Enemy Ship ---
let enemy = createEnemy();
let enemyAlive = true;
let explosion = null;
let respawnTimeout = null;

function createEnemy() {
	let e;
	let safe = false;
	while (!safe) {
		e = new Ship(Math.random() * canvas.width, Math.random() * canvas.height, '#f44');
		e.angle = Math.random() * Math.PI * 2;
		e.velocity.x = Math.cos(e.angle) * 2;
		e.velocity.y = Math.sin(e.angle) * 2;
		safe = true;
		// Check asteroids
		for (const a of asteroids) {
			const dx = e.x - a.x;
			const dy = e.y - a.y;
			if (Math.sqrt(dx * dx + dy * dy) < e.radius + a.r + 8) safe = false;
		}
		// Check debris fields
		for (const d of debrisFields) {
			const dx = e.x - d.x;
			const dy = e.y - d.y;
			if (Math.sqrt(dx * dx + dy * dy) < e.radius + d.r + 8) safe = false;
		}
	}
	return e;
}

function updateEnemy() {
	if (!enemyAlive) return;
	enemy.x += enemy.velocity.x;
	enemy.y += enemy.velocity.y;
	// Bounce off walls
	if (enemy.x < 0 || enemy.x > canvas.width) {
		enemy.velocity.x *= -1;
		enemy.angle = Math.atan2(enemy.velocity.y, enemy.velocity.x);
	}
	if (enemy.y < 0 || enemy.y > canvas.height) {
		enemy.velocity.y *= -1;
		enemy.angle = Math.atan2(enemy.velocity.y, enemy.velocity.x);
	}

      // Bounce off asteroids and debris
      function bounceOffObstacles(obj) {
        // Asteroids
        for (const a of asteroids) {
          const dx = obj.x - a.x;
          const dy = obj.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = obj.radius + a.r;
          if (dist < minDist) {
            // Push out
            const nx = dx / dist;
            const ny = dy / dist;
            obj.x = a.x + nx * minDist;
            // Reflect velocity
            const dot = obj.velocity.x * nx + obj.velocity.y * ny;
            obj.velocity.x -= 2 * dot * nx;
            obj.velocity.y -= 2 * dot * ny;
          }
        }
        // Debris fields
        for (const d of debrisFields) {
          const dx = obj.x - d.x;
          const dy = obj.y - d.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = obj.radius + d.r;
          if (dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            obj.x = d.x + nx * minDist;
            const dot = obj.velocity.x * nx + obj.velocity.y * ny;
            obj.velocity.x -= 2 * dot * nx;
            obj.velocity.y -= 2 * dot * ny;
          }
        }
      }
      bounceOffObstacles(enemy);

      // Enemy rotate to face player
      const dx = ship.x - enemy.x;
      const dy = ship.y - enemy.y;
      const angleToPlayer = Math.atan2(dy, dx);
      // Shortest angle difference
      let diff = angleToPlayer - enemy.angle;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      const ROTATE_SPEED = 0.04; // radians per frame
      if (Math.abs(diff) < ROTATE_SPEED) {
        enemy.angle = angleToPlayer;
      } else {
        enemy.angle += ROTATE_SPEED * Math.sign(diff);
      }

      // Enemy shooting logic
      if (enemyShootCooldown > 0) {
        enemyShootCooldown--;
      } else {
        if (!gameOver) {
          // Inaccuracy: random offset up to +/- 0.3 radians
          const inaccuracy = (Math.random() - 0.5) * 0.6;
          const bulletAngle = enemy.angle + inaccuracy;
          // Fire with 1/90 chance per frame (about every 1.5s on average)
          if (Math.random() < 1/90) {
            const noseX = enemy.x + Math.cos(enemy.angle) * enemy.radius;
            const noseY = enemy.y + Math.sin(enemy.angle) * enemy.radius;
            enemyBullets.push(new Bullet(noseX, noseY, bulletAngle, '#0ff', 7));
            enemyShootCooldown = 40; // longer cooldown between shots
          }
        }
      }
}

function checkBulletEnemyCollision() {
	if (!enemyAlive) return;
	for (let bullet of bullets) {
		const dx = bullet.x - enemy.x;
		const dy = bullet.y - enemy.y;
		const dist = Math.sqrt(dx * dx + dy * dy);
		if (dist < enemy.radius + bullet.radius) {
			bullet.active = false;
			triggerExplosion(enemy.x, enemy.y);
			enemyAlive = false;
			score += 1;
			scoreFlash = 36; // number of frames to flash (longer effect)
			// Respawn enemy after 2 seconds
			respawnTimeout = setTimeout(() => {
				enemy = createEnemy();
				enemyAlive = true;
				explosion = null;
			}, 2000);
			break;
		}
	}
}

function triggerExplosion(x, y) {
	// Simple explosion: expanding fading circle
	explosion = {
		x, y, radius: 10, maxRadius: 60, alpha: 1
	};
}

function updateExplosion() {
	if (!explosion) return;
	explosion.radius += 4;
	explosion.alpha -= 0.06;
	if (explosion.alpha <= 0) explosion = null;
}

function drawExplosion(ctx) {
	if (!explosion) return;
	ctx.save();
	ctx.globalAlpha = Math.max(0, explosion.alpha);
	ctx.beginPath();
	ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
	ctx.fillStyle = '#fffa';
	ctx.fill();
	ctx.restore();
}

// --- Input State ---
const keys = {
	left: false,
	right: false,
	up: false,
	space: false
};

window.addEventListener('keydown', (e) => {
	if (e.code === 'ArrowLeft') keys.left = true;
	if (e.code === 'ArrowRight') keys.right = true;
	if (e.code === 'ArrowUp') keys.up = true;
	if (e.code === 'Space') keys.space = true;
});
window.addEventListener('keyup', (e) => {
	if (e.code === 'ArrowLeft') keys.left = false;
	if (e.code === 'ArrowRight') keys.right = false;
	if (e.code === 'ArrowUp') keys.up = false;
	if (e.code === 'Space') keys.space = false;
});


// --- Bullet Class ---
class Bullet {
	constructor(x, y, angle, color = '#fff', speed = 7) {
		this.x = x;
		this.y = y;
		this.radius = 3;
		this.vx = Math.cos(angle) * speed;
		this.vy = Math.sin(angle) * speed;
		this.active = true;
		this.color = color;
	}
	update() {
		this.x += this.vx;
		this.y += this.vy;
		// Deactivate if off screen
		if (
			this.x < 0 || this.x > canvas.width ||
			this.y < 0 || this.y > canvas.height
		) {
			this.active = false;
		}
	}
	draw(ctx) {
		ctx.save();
		ctx.beginPath();
		ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
		ctx.fillStyle = this.color;
		ctx.fill();
		ctx.restore();
	}
}

let bullets = [];
let enemyBullets = [];
let canShoot = true;
let enemyShootCooldown = 0;

function updateShip() {
	const ROTATE_SPEED = 0.07; // radians per frame
	const THRUST = 0.15;
	const FRICTION = 0.99;

	if (keys.left) ship.angle -= ROTATE_SPEED;
	if (keys.right) ship.angle += ROTATE_SPEED;
	if (keys.up) {
		ship.velocity.x += Math.cos(ship.angle) * THRUST;
		ship.velocity.y += Math.sin(ship.angle) * THRUST;
	}

	// Shooting
	if (keys.space && canShoot) {
		// Bullet starts at ship nose
		const noseX = ship.x + Math.cos(ship.angle) * ship.radius;
		const noseY = ship.y + Math.sin(ship.angle) * ship.radius;
		bullets.push(new Bullet(noseX, noseY, ship.angle));
		canShoot = false;
	}
	if (!keys.space) {
		canShoot = true;
	}

	// Apply velocity and friction
	ship.x += ship.velocity.x;
	ship.y += ship.velocity.y;
	ship.velocity.x *= FRICTION;
	ship.velocity.y *= FRICTION;

       // Bounce off walls
       if (ship.x - ship.radius < 0) {
		       ship.x = ship.radius;
		       ship.velocity.x *= -1;
	       }
	       if (ship.x + ship.radius > canvas.width) {
		       ship.x = canvas.width - ship.radius;
		       ship.velocity.x *= -1;
	       }
	       if (ship.y - ship.radius < 0) {
		       ship.y = ship.radius;
		       ship.velocity.y *= -1;
	       }
	       if (ship.y + ship.radius > canvas.height) {
		       ship.y = canvas.height - ship.radius;
		       ship.velocity.y *= -1;
	       }

      // Bounce off asteroids and debris
      function bounceOffObstacles(obj) {
        // Asteroids
        for (const a of asteroids) {
          const dx = obj.x - a.x;
          const dy = obj.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = obj.radius + a.r;
          if (dist < minDist) {
            // Push out
            const nx = dx / dist;
            const ny = dy / dist;
            obj.x = a.x + nx * minDist;
            // Reflect velocity
            const dot = obj.velocity.x * nx + obj.velocity.y * ny;
            obj.velocity.x -= 2 * dot * nx;
            obj.velocity.y -= 2 * dot * ny;
          }
        }
        // Debris fields
        for (const d of debrisFields) {
          const dx = obj.x - d.x;
          const dy = obj.y - d.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = obj.radius + d.r;
          if (dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            obj.x = d.x + nx * minDist;
            const dot = obj.velocity.x * nx + obj.velocity.y * ny;
            obj.velocity.x -= 2 * dot * nx;
            obj.velocity.y -= 2 * dot * ny;
          }
        }
      }
      bounceOffObstacles(ship);
}



function updateBullets() {
	// Helper: check collision with obstacles
	function bulletBlocked(bullet) {
		// Asteroids
		for (const a of asteroids) {
			const dx = bullet.x - a.x;
			const dy = bullet.y - a.y;
			if (Math.sqrt(dx * dx + dy * dy) < a.r + bullet.radius) return true;
		}
		// Debris fields
		for (const d of debrisFields) {
			const dx = bullet.x - d.x;
			const dy = bullet.y - d.y;
			if (Math.sqrt(dx * dx + dy * dy) < d.r + bullet.radius) return true;
		}
		return false;
	}
	bullets.forEach(bullet => {
		bullet.update();
		if (bullet.active && bulletBlocked(bullet)) bullet.active = false;
	});
	bullets = bullets.filter(bullet => bullet.active);
	enemyBullets.forEach(bullet => {
		bullet.update();
		if (bullet.active && bulletBlocked(bullet)) bullet.active = false;
	});
	enemyBullets = enemyBullets.filter(bullet => bullet.active);
}

function drawBullets(ctx) {
	bullets.forEach(bullet => bullet.draw(ctx));
	enemyBullets.forEach(bullet => bullet.draw(ctx));
}




function checkShipCollision() {
	if (!enemyAlive) return;
	const dx = ship.x - enemy.x;
	const dy = ship.y - enemy.y;
	const dist = Math.sqrt(dx * dx + dy * dy);
	const minDist = ship.radius + enemy.radius;
	if (dist < minDist) {
		// Normalize
		const nx = dx / dist;
		const ny = dy / dist;
		// Push ships apart
		const overlap = minDist - dist;
		ship.x += nx * (overlap / 2);
		ship.y += ny * (overlap / 2);
		enemy.x -= nx * (overlap / 2);
		enemy.y -= ny * (overlap / 2);
		// Simple elastic bounce (swap velocity components along collision normal)
		const dvx = ship.velocity.x - enemy.velocity.x;
		const dvy = ship.velocity.y - enemy.velocity.y;
		const impact = dvx * nx + dvy * ny;
		if (impact < 0) {
			const bounce = 1.0; // 1.0 = perfectly elastic
			const impulse = (2 * impact) / 2;
			ship.velocity.x -= impulse * nx * bounce;
			ship.velocity.y -= impulse * ny * bounce;
			enemy.velocity.x += impulse * nx * bounce;
			enemy.velocity.y += impulse * ny * bounce;
		}
	}
}


function drawTimer(ctx) {
	ctx.save();
	ctx.font = '28px Arial';
	ctx.textAlign = 'left';
	ctx.textBaseline = 'top';
	ctx.fillStyle = '#fff';
	let min = Math.floor(timeLeft / 60);
	let sec = timeLeft % 60;
	let timeStr = `${min}:${sec.toString().padStart(2, '0')}`;
	ctx.fillText(timeStr, 20, 18);
	ctx.restore();
}

function drawScore(ctx) {
	ctx.save();
	// Animate size and color if flashing
	let baseSize = 36;
	let fontSize = baseSize;
	let color = '#fff';
	const totalFrames = 36;
	if (scoreFlash > 0) {
		const t = scoreFlash / totalFrames;
		// Grow then shrink: ease out
		fontSize = baseSize + 24 * Math.sin(Math.PI * t);
		// Rainbow color cycle
		const hue = (360 * (1 - t) * 2) % 360;
		color = `hsl(${hue}, 100%, 60%)`;
	}
	ctx.font = fontSize + 'px Arial';
	ctx.textAlign = 'center';
	ctx.textBaseline = 'top';
	ctx.fillStyle = color;
	ctx.fillText(score, canvas.width / 2, 18 - (fontSize - 36) / 2);
	ctx.restore();
}


function drawGameOver(ctx) {
	ctx.save();
	ctx.globalAlpha = 0.95;
	ctx.fillStyle = '#111';
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.globalAlpha = 1;
	ctx.font = '48px Arial';
	ctx.fillStyle = '#fff';
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	if (gameOverReason === "exploded") {
		ctx.fillText('You Exploded!', canvas.width / 2, canvas.height / 2 - 60);
	} else {
		ctx.fillText('Time Up!', canvas.width / 2, canvas.height / 2 - 60);
	}
	ctx.font = '36px Arial';
	ctx.fillText('Score: ' + score, canvas.width / 2, canvas.height / 2);
	ctx.font = '28px Arial';
	ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 60);
	ctx.restore();
}

function resetGame() {
	score = 0;
	scoreFlash = 0;
	timeLeft = 60;
	gameOver = false;
	gameOverReason = "time";
	enemy = createEnemy();
	enemyAlive = true;
	explosion = null;
	bullets = [];
	enemyBullets = [];
	ship.x = canvas.width / 2;
	ship.y = canvas.height / 2;
	ship.velocity.x = 0;
	ship.velocity.y = 0;
}

window.addEventListener('keydown', (e) => {
	if (gameOver && (e.key === 'r' || e.key === 'R')) {
		resetGame();
	}
});

function gameLoop() {
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	drawStars(ctx);
	drawObstacles(ctx); // Draw asteroids and debris behind ships
	if (gameOver) {
		drawGameOver(ctx);
		drawScore(ctx); // show final score in color
		drawTimer(ctx);
		drawBullets(ctx);
		drawExplosion(ctx);
		return requestAnimationFrame(gameLoop);
	}
	updateShip();
	updateEnemy();
	updateBullets();
	checkShipCollision();
	checkBulletEnemyCollision();
	checkPlayerHit();
	updateExplosion();
	if (scoreFlash > 0) scoreFlash--;
	drawScore(ctx);
	drawTimer(ctx);
	ship.draw(ctx);
	if (enemyAlive) enemy.draw(ctx);
	drawExplosion(ctx);
	drawBullets(ctx);
	requestAnimationFrame(gameLoop);
}

gameLoop();
