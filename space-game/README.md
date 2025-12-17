# ⚠️ Experimental Project — AI Generated

This project is an experiment. The entirety of the repository was written by AI (GitHub Copilot).

# SpaceDust

A browser-based arcade space shooter game. Pilot your ship, dodge asteroids and debris, battle enemy ships, and rack up the highest score before time runs out!

## Features
- Player and enemy ships with bouncing physics
- Asteroids and debris fields that block shots and movement
- Score, timer, and game over logic
- Space-themed SVG logo and starfield background
- Dockerized for easy deployment

## How to Play
- **Move:** Arrow keys (Left/Right to rotate, Up to thrust)
- **Shoot:** Spacebar
- **Bounce:** Ships bounce off walls, asteroids, debris, and each other
- **Obstacles:** Asteroids and debris fields block shots and movement
- **Enemy:** Avoid enemy fire and destroy the enemy ship for points
- **Score:** +1 point for each enemy destroyed
- **Timer:** Survive and score as much as you can before time runs out
- **Game Over:** If you are shot, you explode! If time runs out, the game ends
- **Restart:** Press `R` to play again

## Running Locally with Docker

1. **Build the Docker image:**
   ```sh
   docker build -t spacedust-game -f /Users/tacyd/src/fun/space-game/Dockerfile /Users/tacyd/src/fun/space-game/
   ```

2. **Run the container:**
   ```sh
   docker run -d -p 8080:8080 spacedust-game
   ```

3. **Open your browser and visit:**
   [http://localhost:8080](http://localhost:8080)

4. **To stop the container:**
   ```sh
   docker ps   # Find the container ID for spacedust-game
   docker stop <container_id>
   ```

## Project Structure
- `index.html` — Main HTML file
- `game.js` — Game logic and rendering
- `style.css` — Styles
- `spacedust-logo.svg` — Space-themed logo
- `Dockerfile` — Container build instructions
- `package.json` — For static server dependency

---
Enjoy the game!
