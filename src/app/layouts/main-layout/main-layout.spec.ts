import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { MainLayout } from './main-layout';
import { SIDEBAR_GROUPS } from './main-layout.config';

@Component({ selector: 'app-dummy', template: '<p class="dummy">page</p>' })
class Dummy {}

const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: 'plain', component: Dummy },
      {
        path: 'crumbs',
        component: Dummy,
        data: {
          breadcrumb: [{ label: 'Projetos', route: '/dashboard' }, { label: 'Atual' }],
        },
      },
      { path: 'env', component: Dummy, data: { environment: 'Homologação' } },
      { path: 'badcrumbs', component: Dummy, data: { breadcrumb: 'nope' } },
    ],
  },
];

describe('MainLayout', () => {

  async function root(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    harness.detectChanges();
    return (harness.fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('app-main-layout')!;
  }

  it('renders a single sidebar with only real routes and valid config', async () => {
    const el = await root('/plain');
    expect(el.querySelectorAll('app-sidebar').length).toBe(1);
    const hrefs = Array.from(el.querySelectorAll('app-sidebar a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/dashboard', '/usuarios']);
    expect(SIDEBAR_GROUPS.flatMap((g) => g.items.map((i) => i.route))).toEqual([
      '/dashboard',
      '/usuarios',
    ]);
  });

  it('uses the users icon for Usuários', () => {
    const icons = Object.fromEntries(
      SIDEBAR_GROUPS.flatMap((g) => g.items.map((i) => [i.route, i.icon])),
    );
    expect(icons['/usuarios']).toBe('users');
    expect(icons['/dashboard']).toBe('chart');
  });

  it('renders a surface navbar, one main and one router-outlet inside main', async () => {
    const el = await root('/plain');
    expect(el.querySelector('app-navbar header.navbar--surface')).toBeTruthy();
    expect(el.querySelectorAll('main').length).toBe(1);
    expect(el.querySelectorAll('router-outlet').length).toBe(1);
    expect(el.querySelector('main router-outlet')).toBeTruthy();
    expect(el.querySelector('main .dummy')).toBeTruthy();
  });

  it('renders the breadcrumb from route data with aria-current on the last item', async () => {
    const el = await root('/crumbs');
    const nav = el.querySelector('nav[aria-label="Caminho da página"]');
    expect(nav).toBeTruthy();
    const items = Array.from(nav!.querySelectorAll('li'));
    expect(items.map((li) => li.textContent!.trim())).toEqual(['Projetos', 'Atual']);
    expect(items[0].querySelector('a')!.getAttribute('href')).toBe('/dashboard');
    expect(items[1].querySelector('[aria-current="page"]')).toBeTruthy();
    expect(nav!.querySelectorAll('[aria-current]').length).toBe(1);
  });

  it('renders no breadcrumb when route data is absent or malformed', async () => {
    expect((await root('/plain')).querySelector('nav[aria-label="Caminho da página"]')).toBeNull();
    TestBed.resetTestingModule();
    expect((await root('/badcrumbs')).querySelector('nav[aria-label="Caminho da página"]')).toBeNull();
  });

  it('renders the environment badge only when route data provides it', async () => {
    expect((await root('/plain')).querySelector('app-badge')).toBeNull();
    TestBed.resetTestingModule();
    const el = await root('/env');
    const badge = el.querySelector('app-navbar app-badge');
    expect(badge!.textContent!.trim()).toBe('Homologação');
  });
});
