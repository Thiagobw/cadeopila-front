import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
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

  it('titles /dashboard "Visão geral" with a home breadcrumb', async () => {
    await harness.navigateByUrl('/dashboard');
    const route = TestBed.inject(Router).routerState.snapshot.root.firstChild!.firstChild!;
    expect(route.title).toBe('Visão geral');
    expect(route.data['breadcrumb']).toEqual([
      { label: 'Início', route: '/dashboard', icon: 'home' },
      { label: 'Visão geral' },
    ]);
  });

  it('renders /transacoes under the main layout', async () => {
    await harness.navigateByUrl('/transacoes');
    const el = harness.routeNativeElement as HTMLElement;
    expect(router.url).toBe('/transacoes');
    expect(el.querySelector('app-main-layout app-transactions')).not.toBeNull();
    expect(el.querySelector('app-public-layout')).toBeNull();
  });

  it('titles /transacoes "Transações" with a home breadcrumb', async () => {
    await harness.navigateByUrl('/transacoes');
    const route = TestBed.inject(Router).routerState.snapshot.root.firstChild!.firstChild!;
    expect(route.title).toBe('Transações');
    expect(route.data['breadcrumb']).toEqual([
      { label: 'Início', route: '/dashboard', icon: 'home' },
      { label: 'Transações' },
    ]);
  });

  it('renders /analise-despesas under the main layout', async () => {
    await harness.navigateByUrl('/analise-despesas');
    const el = harness.routeNativeElement as HTMLElement;
    expect(router.url).toBe('/analise-despesas');
    expect(el.querySelector('app-main-layout app-expense-analysis')).not.toBeNull();
    expect(el.querySelector('app-public-layout')).toBeNull();
  });

  it('titles /analise-despesas "Análise de despesas" with a home breadcrumb', async () => {
    await harness.navigateByUrl('/analise-despesas');
    const route = TestBed.inject(Router).routerState.snapshot.root.firstChild!.firstChild!;
    expect(route.title).toBe('Análise de despesas');
    expect(route.data['breadcrumb']).toEqual([
      { label: 'Início', route: '/dashboard', icon: 'home' },
      { label: 'Análise de despesas' },
    ]);
  });

  it('renders /relatorios under the main layout', async () => {
    await harness.navigateByUrl('/relatorios');
    const el = harness.routeNativeElement as HTMLElement;
    expect(router.url).toBe('/relatorios');
    expect(el.querySelector('app-main-layout app-reports')).not.toBeNull();
    expect(el.querySelector('app-public-layout')).toBeNull();
  });

  it('titles /relatorios "Relatórios" with a home breadcrumb', async () => {
    await harness.navigateByUrl('/relatorios');
    const route = TestBed.inject(Router).routerState.snapshot.root.firstChild!.firstChild!;
    expect(route.title).toBe('Relatórios');
    expect(route.data['breadcrumb']).toEqual([
      { label: 'Início', route: '/dashboard', icon: 'home' },
      { label: 'Relatórios' },
    ]);
  });

  it('renders /usuarios under the main layout', async () => {
    await harness.navigateByUrl('/usuarios');
    const el = harness.routeNativeElement as HTMLElement;
    expect(router.url).toBe('/usuarios');
    expect(el.querySelector('app-main-layout app-user-list')).not.toBeNull();
    expect(el.querySelector('app-public-layout')).toBeNull();
  });

  it('titles /usuarios "Usuários" with a home breadcrumb', async () => {
    await harness.navigateByUrl('/usuarios');
    let route = TestBed.inject(Router).routerState.snapshot.root;
    while (route.firstChild) route = route.firstChild;
    expect(route.title).toBe('Usuários');
    expect(route.data['breadcrumb']).toEqual([
      { label: 'Início', route: '/dashboard', icon: 'home' },
      { label: 'Usuários' },
    ]);
  });

  it('renders /perfil under the main layout', async () => {
    await harness.navigateByUrl('/perfil');
    const el = harness.routeNativeElement as HTMLElement;
    expect(router.url).toBe('/perfil');
    expect(el.querySelector('app-main-layout app-profile')).not.toBeNull();
    expect(el.querySelector('app-public-layout')).toBeNull();
  });

  it('titles /perfil "Meu perfil" with a home breadcrumb', async () => {
    await harness.navigateByUrl('/perfil');
    let route = TestBed.inject(Router).routerState.snapshot.root;
    while (route.firstChild) route = route.firstChild;
    expect(route.title).toBe('Meu perfil');
    expect(route.data['breadcrumb']).toEqual([
      { label: 'Início', route: '/dashboard', icon: 'home' },
      { label: 'Meu perfil' },
    ]);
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
});
