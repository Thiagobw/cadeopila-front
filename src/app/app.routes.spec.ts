import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { MainLayout } from './layouts/main-layout/main-layout';
import { PublicLayout } from './layouts/public-layout/public-layout';

describe('app routes', () => {
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  it('renders the landing page inside the public layout at /', async () => {
    await harness.navigateByUrl('/');
    const el = harness.routeNativeElement as HTMLElement;
    expect(router.url).toBe('/');
    expect(el.querySelector('app-public-layout app-landing-page')).not.toBeNull();
    expect(el.querySelector('app-main-layout')).toBeNull();
  });

  it('does not redirect / to /dashboard', async () => {
    await harness.navigateByUrl('/');
    expect(router.url).not.toContain('dashboard');
  });

  it('keeps /dashboard under the main layout', async () => {
    await harness.navigateByUrl('/dashboard');
    const el = harness.routeNativeElement as HTMLElement;
    expect(router.url).toBe('/dashboard');
    expect(el.querySelector('app-main-layout app-dashboard')).not.toBeNull();
    expect(el.querySelector('app-public-layout')).toBeNull();
  });

  it('keeps /auth/login routable', async () => {
    await harness.navigateByUrl('/auth/login');
    expect(router.url).toBe('/auth/login');
    expect(harness.routeNativeElement?.querySelector('app-public-layout')).toBeNull();
  });

  it('titles the landing route', () => {
    const publicRoute = routes.find((r) => r.component === PublicLayout);
    expect(publicRoute?.children?.[0].title).toBe('Cade o pila?');
  });

  describe('/projetos/novo', () => {
    function newProjectRoute() {
      const main = routes.find((r) => r.component === MainLayout);
      return main?.children?.find((r) => r.path === 'projetos/novo');
    }

    it('declares the route as a MainLayout child with title and leaf data', () => {
      const route = newProjectRoute();
      expect(route).toBeDefined();
      expect(route?.title).toBe('Novo projeto');
      expect(route?.data).toEqual({
        breadcrumb: [{ label: 'Projetos' }, { label: 'Novo projeto' }],
        environment: 'Demonstração',
      });
    });

    it('renders the page under the main layout with breadcrumb and environment badge', async () => {
      await harness.navigateByUrl('/projetos/novo');
      harness.detectChanges();
      const el = harness.routeNativeElement as HTMLElement;
      expect(router.url).toBe('/projetos/novo');
      expect(el.querySelector('app-main-layout main app-new-project-page')).not.toBeNull();
      expect(el.querySelector('app-public-layout')).toBeNull();
      const crumbs = Array.from(el.querySelectorAll('app-navbar nav[aria-label="Caminho da página"] li'));
      expect(crumbs.map((li) => li.textContent!.trim())).toEqual(['Projetos', 'Novo projeto']);
      expect(el.querySelector('app-navbar app-badge')!.textContent!.trim()).toBe('Demonstração');
    });

    it('does not fall through to the not-found route', async () => {
      await harness.navigateByUrl('/projetos/novo');
      expect((harness.routeNativeElement as HTMLElement).querySelector('app-not-found')).toBeNull();
    });
  });
});
