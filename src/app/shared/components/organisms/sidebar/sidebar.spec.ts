import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Sidebar, type SidebarGroup, type SidebarNavItem } from './sidebar';

@Component({ selector: 'app-dummy', template: '' })
class Dummy {}

@Component({
  imports: [Sidebar],
  template: `
    <app-sidebar
      [groups]="groups()"
      [footerItems]="footerItems()"
      (actionSelected)="actions.push($event)"
    >
      <span sidebar-footer class="projected">extra</span>
    </app-sidebar>
  `,
})
class Host {
  readonly groups = signal<readonly SidebarGroup[]>([]);
  readonly footerItems = signal<readonly SidebarNavItem[]>([]);
  readonly actions: string[] = [];
}

describe('Sidebar', () => {
  async function setup(
    groups: readonly SidebarGroup[],
    footerItems: readonly SidebarNavItem[] = [],
    url = '/dashboard',
  ) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'dashboard', component: Dummy },
          { path: 'usuarios', component: Dummy },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.groups.set(groups);
    fixture.componentInstance.footerItems.set(footerItems);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  const legacy: readonly SidebarGroup[] = [
    {
      items: [
        { label: 'Visao geral', route: '/dashboard', icon: 'chart' },
        { label: 'Transacoes', icon: 'swap', disabled: true },
      ],
    },
    { title: 'Administração', items: [{ label: 'Usuarios', route: '/usuarios', icon: 'users' }] },
  ];

  afterEach(() => {
    document.body.querySelectorAll('app-host, ng-component').forEach((n) => n.remove());
  });

  it('renders real links with correct hrefs and aria-current on the active one', async () => {
    const { el } = await setup(legacy);
    const links = Array.from(el.querySelectorAll('a[href]'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/dashboard', '/usuarios']);
    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[1].hasAttribute('aria-current')).toBe(false);
  });

  it('keeps legacy items {label, route, icon} working', async () => {
    const { el } = await setup([{ items: [{ label: 'Antigo', route: '/usuarios', icon: 'users' }] }]);
    expect(el.querySelector('a')!.getAttribute('href')).toBe('/usuarios');
    expect(el.querySelector('a')!.textContent).toContain('Antigo');
  });

  it('shows group title and renders dividers only from the second group on', async () => {
    const { el } = await setup(legacy);
    expect(el.querySelector('.sidebar__group-title')!.textContent!.trim()).toBe('Administração');
    const dividers = el.querySelectorAll('.sidebar__group-divider');
    expect(dividers.length).toBe(1);
    expect(dividers[0].getAttribute('aria-hidden')).toBe('true');
    const groups = Array.from(el.querySelectorAll('.sidebar__group'));
    expect(groups[0].previousElementSibling?.classList.contains('sidebar__group-divider')).toBeFalsy();
    expect(groups[1].previousElementSibling).toBe(dividers[0]);
  });

  it('renders disabled items without href, with aria-disabled and title, and clicking does not navigate', async () => {
    const { el } = await setup(legacy);
    const disabled = el.querySelector<HTMLElement>('[aria-disabled="true"]')!;
    expect(disabled.tagName).toBe('A');
    expect(disabled.hasAttribute('href')).toBe(false);
    expect(disabled.getAttribute('title')).toBe('Em breve');
    expect(disabled.textContent).toContain('Transacoes');
    const router = TestBed.inject((await import('@angular/router')).Router);
    const before = router.url;
    disabled.click();
    disabled.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await TestBed.inject((await import('@angular/core')).ApplicationRef).whenStable();
    expect(router.url).toBe(before);
  });

  it('honors a custom hint on disabled items', async () => {
    const { el } = await setup([
      { items: [{ label: 'X', icon: 'docs', disabled: true, hint: 'Chega logo' }] },
    ]);
    expect(el.querySelector('[aria-disabled="true"]')!.getAttribute('title')).toBe('Chega logo');
  });

  it('renders action items as buttons and emits actionSelected with the action id', async () => {
    const { el, host } = await setup([], [{ label: 'Sair', icon: 'exit', action: 'logout' }]);
    const button = el.querySelector<HTMLButtonElement>('.sidebar__footer button')!;
    expect(button.getAttribute('type')).toBe('button');
    expect(button.textContent).toContain('Sair');
    button.click();
    expect(host.actions).toEqual(['logout']);
  });

  it('renders footerItems inside the footer, before the projected footer slot', async () => {
    const { el } = await setup(
      [],
      [
        { label: 'Meu perfil', icon: 'user', disabled: true },
        { label: 'Sair', icon: 'exit', action: 'logout' },
      ],
    );
    const footer = el.querySelector('.sidebar__footer')!;
    expect(footer.textContent).toContain('Meu perfil');
    expect(footer.textContent).toContain('Sair');
    expect(footer.querySelector('[aria-disabled="true"]')).toBeTruthy();
    expect(footer.querySelector('.projected')).toBeTruthy();
    const nodes = Array.from(footer.querySelectorAll('ul, .projected'));
    expect(nodes.at(-1)!.classList.contains('projected')).toBe(true);
  });

  it('filters out empty groups', async () => {
    const { el } = await setup([{ title: 'Vazio', items: [] }, ...legacy]);
    expect(el.textContent).not.toContain('Vazio');
    expect(el.querySelectorAll('.sidebar__group-divider').length).toBe(1);
  });

  it('hides the footer when there are no footer items nor projected content', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Sidebar);
    fixture.componentRef.setInput('groups', []);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.sidebar__footer-items')).toBeNull();
  });
});
