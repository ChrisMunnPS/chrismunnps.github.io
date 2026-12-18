import './style.css';
import { GameApp } from './app/GameApp';
import { logger } from './core/logger';

const root = document.getElementById('app');
if (root) {
  try {
    const app = new GameApp(root);
    app.start();
  } catch (error) {
    logger.error('boot', 'Could not start the game', { error: String(error) });
    root.textContent =
      'NETHERFORGE could not start in this browser. Canvas 2D is required. Try a current version of Chrome, Edge, Firefox or Safari.';
    root.className = 'boot-error';
  }
} else {
  logger.error('boot', 'Missing #app mount point');
}
