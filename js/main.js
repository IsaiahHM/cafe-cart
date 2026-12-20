// Entry point & 60fps animation loop for Café Venture

import { GameEngine } from './engine.js?v=6';
import { StreetRenderer } from './renderer.js?v=6';
import { UIController } from './ui.js?v=6';

const engine = new GameEngine();
const canvas = document.getElementById('street-canvas');
const renderer = new StreetRenderer(canvas, engine);
const ui = new UIController(engine);

ui.renderAll();

let lastTime = performance.now();
let prevPhase = engine.phase;

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  engine.update(dt);
  renderer.render(dt);

  if (engine.phase === 'open') {
    ui.renderLiveFrame();
  }

  if (engine.phase !== prevPhase) {
    prevPhase = engine.phase;
    ui.renderAll();
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
