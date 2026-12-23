import './styles/main.css';
import { EncryptionService } from './core/EncryptionService';
import { Router } from './core/Router';
import { HomeController } from './controllers/HomeController';
import { registerWebRoutes } from './routes/web';
import { PwaInstallService } from './services/PwaInstallService';
import { RsvpApiService } from './services/RsvpApiService';
import { SqliteService } from './services/SqliteService';
import { StoryService } from './services/StoryService';
import { HomeView } from './views/HomeView';

function registerServiceWorker(): void {
  if (
    !('serviceWorker' in navigator) ||
    (window.location.protocol !== 'https:' &&
      window.location.protocol !== 'http:')
  ) {
    return;
  }

  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration is progressive; fail silently if blocked.
    });
  });
}

function bootstrap(): void {
  const root = document.getElementById('app');
  if (!root) {
    throw new Error('Root element #app was not found in index.html.');
  }

  const router = new Router();
  const encryptionService = new EncryptionService();
  const sqliteService = new SqliteService(encryptionService);
  const rsvpApiService = new RsvpApiService();
  const storyService = new StoryService();
  const pwaInstallService = new PwaInstallService();
  const homeView = new HomeView(root, pwaInstallService);
  const homeController = new HomeController(
    sqliteService,
    encryptionService,
    homeView,
    rsvpApiService,
    storyService
  );

  pwaInstallService.init();
  registerWebRoutes(router, homeController);
  router.start();
  registerServiceWorker();
}

bootstrap();
