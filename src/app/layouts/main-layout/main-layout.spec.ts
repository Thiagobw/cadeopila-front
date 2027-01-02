import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { MainLayout } from './main-layout';
import { MOCK_PROFILE, SIDEBAR_FOOTER_ITEMS, SIDEBAR_GROUPS } from './main-layout.config';
import { routes as appRoutes } from '../../app.routes';

@Component({ selector: 'app-dummy', template: '<p class="dummy">page</p>' })
class Dummy {}

const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: 'plain', component: Dummy },
      { path: 'analise-despesas', component: Dummy },
      { path: 'relatorios', component: Dummy },
      { path: 'perfil', component: Dummy },
      {
        path: 'crumbs',
        component: Dummy,
        data: {
          breadcrumb: [
            { label: 'Inicio', route: '/dashboard', icon: 'home' },
            { label: 'Secao', route: '/usuarios' },
            { label: 'Atual' },
          ],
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

  const allItems = [...SIDEBAR_GROUPS.flatMap((g) => g.items), ...SIDEBAR_FOOTER_ITEMS];
  const routeOf = (i: (typeof allItems)[number]): string | undefined => ('route' in i ? i.route : undefined);

  function existingPaths(): string[] {
    const out: string[] = [];
    const walk = (list: readonly { path?: string; children?: readonly unknown[] }[], prefix: string): void => {
      for (const r of list) {
        const full = [prefix, r.path].filter(Boolean).join('/');
        if (r.path) out.push('/' + full);
        if (r.children) walk(r.children as never, full);
      }
    };
    walk(appRoutes as never, '');
    return out;
  }

  it('renders a single sidebar whose only hrefs are the real routes', async () => {
    const el = await root('/plain');
    expect(el.querySelectorAll('app-sidebar').length).toBe(1);
    const hrefs = Array.from(el.querySelectorAll('app-sidebar a')).map((a) => a.getAttribute('href'));
    expect(hrefs.filter((h) => h !== null)).toEqual([
      '/dashboard',
      '/transacoes',
      '/analise-despesas',
      '/relatorios',
      '/usuarios',
      '/perfil',
    ]);
    expect(allItems.map(routeOf).filter(Boolean)).toEqual([
      '/dashboard',
      '/transacoes',
      '/analise-despesas',
      '/relatorios',
      '/usuarios',
      '/perfil',
    ]);
  });

  it('uses only routes that exist in app.routes', () => {
    const paths = existingPaths();
    for (const route of allItems.map(routeOf).filter((r): r is string => !!r)) {
      expect(paths).toContain(route);
    }
  });

  it('has no disabled items and declares the logout action without href', async () => {
    const el = await root('/plain');
    expect(el.querySelectorAll('app-sidebar [aria-disabled="true"]').length).toBe(0);
    const logout = el.querySelector('app-sidebar .sidebar__footer button')!;
    expect(logout.textContent!.trim()).toBe('Sair');
    expect(logout.hasAttribute('href')).toBe(false);
    expect(el.querySelector('app-sidebar .sidebar__group-title')!.textContent!.trim()).toBe('Administração');
  });

  it('enables Análise de despesas as the active link on /analise-despesas', async () => {
    const el = await root('/analise-despesas');
    const link = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-sidebar a')).find(
      (a) => a.textContent!.trim() === 'Análise de despesas',
    )!;
    expect(link.getAttribute('href')).toBe('/analise-despesas');
    expect(link.getAttribute('aria-disabled')).toBeNull();
    expect(link.getAttribute('aria-current')).toBe('page');
    expect(el.textContent).not.toContain('DEMONSTRAÇÃO');
  });

  it('habilita Relatórios como link ativo em /relatorios', async () => {
    const el = await root('/relatorios');
    const link = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-sidebar a')).find(
      (a) => a.textContent!.trim() === 'Relatórios',
    )!;
    expect(link.getAttribute('href')).toBe('/relatorios');
    expect(link.getAttribute('aria-disabled')).toBeNull();
    expect(link.getAttribute('aria-current')).toBe('page');
    expect(el.textContent).not.toContain('DEMONSTRAÇÃO');
  });

  it('habilita Meu perfil como link ativo em /perfil', async () => {
    const el = await root('/perfil');
    const link = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-sidebar a')).find(
      (a) => a.textContent!.trim() === 'Meu perfil',
    )!;
    expect(link.getAttribute('href')).toBe('/perfil');
    expect(link.getAttribute('aria-disabled')).toBeNull();
    expect(link.getAttribute('aria-current')).toBe('page');
    expect(el.textContent).not.toContain('DEMONSTRAÇÃO');
  });

  it('keeps Meu perfil as an enabled link that is not current outside /perfil', async () => {
    const el = await root('/plain');
    const link = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-sidebar a')).find(
      (a) => a.textContent!.trim() === 'Meu perfil',
    )!;
    expect(link.getAttribute('href')).toBe('/perfil');
    expect(link.getAttribute('aria-disabled')).toBeNull();
    expect(link.getAttribute('aria-current')).toBeNull();
  });

  it('clicking Sair is a no-op (does not navigate)', async () => {
    const el = await root('/plain');
    const router = TestBed.inject(Router);
    el.querySelector<HTMLButtonElement>('app-sidebar .sidebar__footer button')!.click();
    expect(router.url).toBe('/plain');
  });

  it('uses the chart and users icons', () => {
    const icons = Object.fromEntries(allItems.filter((i) => 'route' in i).map((i) => [routeOf(i), i.icon]));
    expect(icons['/usuarios']).toBe('users');
    expect(icons['/dashboard']).toBe('chart');
    expect(icons['/transacoes']).toBe('swap');
  });

  describe('scroll contract (body is overflow-hidden)', () => {
    type Rule = { selector: string; media: string; style: CSSStyleDeclaration };

    function rules(): Rule[] {
      const out: Rule[] = [];
      const collect = (list: CSSRuleList, media: string): void => {
        for (const rule of Array.from(list)) {
          if (rule instanceof CSSMediaRule) collect(rule.cssRules, rule.conditionText);
          else if (rule instanceof CSSStyleRule) {
            out.push({
              selector: rule.selectorText.replace(/\[[^\]]*\]/g, '').trim(),
              media,
              style: rule.style,
            });
          }
        }
      };
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          collect(sheet.cssRules, '');
        } catch {
          // folha cross-origin: ignora
        }
      }
      return out;
    }

    const find = (selector: string, media: 'base' | 'desktop') =>
      rules().filter(
        (r) => r.selector === selector && (media === 'desktop' ? r.media.includes('768px') : r.media === ''),
      );

    beforeEach(async () => {
      await root('/plain'); // garante que o CSS do componente esteja nas folhas
    });

    it('fills the viewport and scrolls the whole layout when the sidebar is stacked (<768px)', () => {
      const [base] = find('.main-layout', 'base');
      expect(base.style.getPropertyValue('block-size')).toBe('100dvh');
      expect(base.style.getPropertyValue('overflow-y')).toBe('auto');
    });

    it('keeps the sidebar fixed and scrolls only the work area at >=768px', () => {
      const desktop = find('.main-layout', 'desktop');
      expect(desktop.length).toBeGreaterThan(0);
      expect(desktop.some((r) => r.style.getPropertyValue('overflow-y') === 'hidden')).toBe(true);
      const workarea = find('.main-layout__workarea', 'desktop');
      expect(workarea.some((r) => r.style.getPropertyValue('min-block-size') === '0px')).toBe(true);
      const main = find('.main-layout__main', 'desktop');
      expect(main.some((r) => r.style.getPropertyValue('overflow-y') === 'auto')).toBe(true);
      expect(main.some((r) => r.style.getPropertyValue('min-block-size') === '0px')).toBe(true);
    });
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
    expect(items.map((li) => li.textContent!.trim())).toEqual(['Inicio', 'Secao', 'Atual']);
    expect(items[0].querySelector('a')!.getAttribute('href')).toBe('/dashboard');
    expect(items[2].querySelector('[aria-current="page"]')).toBeTruthy();
    expect(nav!.querySelectorAll('[aria-current]').length).toBe(1);
  });

  it('renders the home icon on the first crumb and chevron-right separators (aria-hidden)', async () => {
    const el = await root('/crumbs');
    const items = Array.from(el.querySelectorAll('nav[aria-label="Caminho da página"] li'));
    const firstIcon = items[0].querySelector('app-icon')!;
    expect(firstIcon.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(firstIcon.querySelector('svg')!.getAttribute('width')).toBe('14');
    expect(items[1].querySelector('app-icon')!.querySelector('svg')).toBeTruthy();
    const separators = el.querySelectorAll('nav[aria-label="Caminho da página"] .main-layout__crumb-separator');
    expect(separators.length).toBe(2);
    for (const sep of Array.from(separators)) {
      expect(sep.getAttribute('aria-hidden')).toBe('true');
      expect(sep.querySelector('svg')!.getAttribute('width')).toBe('12');
    }
    expect(separators[0].querySelector('path')!.getAttribute('d')).toBe('M6 4L10 8L6 12');
  });

  it('renders no breadcrumb when route data is absent or malformed', async () => {
    expect((await root('/plain')).querySelector('nav[aria-label="Caminho da página"]')).toBeNull();
    TestBed.resetTestingModule();
    expect((await root('/badcrumbs')).querySelector('nav[aria-label="Caminho da página"]')).toBeNull();
  });

  it('never renders an environment badge, even when route data provides environment', async () => {
    expect((await root('/plain')).querySelector('app-badge')).toBeNull();
    TestBed.resetTestingModule();
    const el = await root('/env');
    expect(el.querySelector('app-badge')).toBeNull();
    expect(el.textContent).not.toContain('Homologação');
    expect(el.textContent).not.toContain('DEMONSTRAÇÃO');
  });

  it('renders only the profile menu with the mock name in the navbar actions', async () => {
    const el = await root('/plain');
    const menu = el.querySelector('app-navbar app-profile-menu')!;
    expect(menu).toBeTruthy();
    expect(MOCK_PROFILE.name).toBe('Camila Martins');
    expect(menu.textContent).toContain('Camila Martins');
    expect(el.querySelectorAll('app-navbar app-profile-menu').length).toBe(1);
  });

  it('profile menu activation is a no-op (does not navigate)', async () => {
    const el = await root('/plain');
    const router = TestBed.inject(Router);
    el.querySelector<HTMLButtonElement>('app-navbar app-profile-menu button')!.click();
    expect(router.url).toBe('/plain');
  });

  describe('scroll reset on navigation', () => {
    /** jsdom nao rola: substitui scrollTop por um valor armazenado e rastreavel. */
    function stubScrollTop(element: HTMLElement, initial: number): void {
      let value = initial;
      Object.defineProperty(element, 'scrollTop', {
        configurable: true,
        get: () => value,
        set: (next: number) => {
          value = next;
        },
      });
    }

    it('resets both scroll containers (main and layout root) to the top after NavigationEnd', async () => {
      TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
      const harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/plain');
      harness.detectChanges();
      const host = (harness.fixture.nativeElement as HTMLElement).querySelector('app-main-layout')!;
      const main = host.querySelector<HTMLElement>('main.main-layout__main')!;
      const rootEl = host.querySelector<HTMLElement>('.main-layout')!;
      stubScrollTop(main, 480);
      stubScrollTop(rootEl, 320);
      expect(main.scrollTop).toBe(480);
      expect(rootEl.scrollTop).toBe(320);

      await harness.navigateByUrl('/crumbs');
      harness.detectChanges();

      expect(main.scrollTop).toBe(0);
      expect(rootEl.scrollTop).toBe(0);
    });
  });
});
