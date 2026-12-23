import { Router } from '../core/Router';
import { HomeController } from '../controllers/HomeController';

/**
 * Register all application web routes in Laravel-style syntax.
 */
export function registerWebRoutes(
  router: Router,
  controller: HomeController
): void {
  router.get('/', () => controller.index());
  router.get('/events', () => controller.events());
  router.get('/events/:id', ({ params }) =>
    controller.showEvent(params.id ?? '')
  );
  router.get('/stories', () => controller.stories());
  router.get('/garis-panduan', () => controller.guidelines());
  router.get('/daftar-peserta', () => controller.participantForm());
  router.get('/daftar-penonton', () => controller.audienceForm());
  router.get('/admin', () => controller.admin('dashboard'));
  router.get('/admin/:section', ({ params }) =>
    controller.admin(params.section ?? 'dashboard')
  );
  router.get('/features', () => controller.features());
  router.get('/records', ({ query }) =>
    controller.records(query.get('q') ?? '')
  );
  router.get('/records/:id', ({ params }) =>
    controller.showRecord(params.id ?? '')
  );
  router.get('/security', () => controller.security());

  router.notFound(({ path }) => controller.notFound(path));
}
