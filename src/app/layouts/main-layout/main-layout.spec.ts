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
      { path: 'projetos/novo', component: Dummy },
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
    expect(hrefs).toEqual(['/dashboard', '/usuarios', '/projetos/novo']);
    expect(SIDEBAR_GROUPS.flatMap((g) => g.items.map((i) => i.route))).toEqual([
      '/dashboard',
      '/usuarios',
      '/projetos/novo',
    ]);
  });

  it('uses the users icon for Usuários', () => {
    const icons = Object.fromEntries(
      SIDEBAR_GROUPS.flatMap((g) => g.items.map((i) => [i.route, i.icon])),
    );
    expect(icons['/usuarios']).toBe('users');
    expect(icons['/dashboard']).toBe('chart');
  });

  it('lists Projetos with the folder icon and marks it active on /projetos/novo', async () => {
    const icons = Object.fromEntries(
      SIDEBAR_GROUPS.flatMap((g) => g.items.map((i) => [i.route, i.icon])),
    );
    expect(icons['/projetos/novo']).toBe('folder');
    const el = await root('/projetos/novo');
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-sidebar a'));
    const active = links.filter((a) => a.getAttribute('aria-current') === 'page');
    expect(active.map((a) => a.getAttribute('href'))).toEqual(['/projetos/novo']);
    expect(active[0].textContent).toContain('Projetos');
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
