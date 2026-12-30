import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { NavItem } from './nav-item';

describe('NavItem', () => {
  let component: NavItem;
  let fixture: ComponentFixture<NavItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavItem],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NavItem);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('route', '/dashboard');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

@Component({
  imports: [NavItem],
  template: `
    <app-nav-item
      [route]="route()"
      [disabled]="disabled()"
      [hint]="hint()"
      (activated)="activations.set(activations() + 1)"
      >Rotulo</app-nav-item
    >
  `,
})
class Host {
  readonly route = signal<string | undefined>('/dashboard');
  readonly disabled = signal(false);
  readonly hint = signal<string | undefined>(undefined);
  readonly activations = signal(0);
}

describe('NavItem modes', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([{ path: 'dashboard', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('link mode renders an anchor with href and projected label', () => {
    const a = el.querySelector('a')!;
    expect(a.getAttribute('href')).toBe('/dashboard');
    expect(a.textContent).toContain('Rotulo');
    expect(el.querySelector('button')).toBeNull();
  });

  it('disabled mode renders no href, aria-disabled, default hint and does not emit', async () => {
    host.disabled.set(true);
    await fixture.whenStable();
    const a = el.querySelector('a')!;
    expect(a.hasAttribute('href')).toBe(false);
    expect(a.getAttribute('aria-disabled')).toBe('true');
    expect(a.getAttribute('role')).toBe('link');
    expect(a.getAttribute('title')).toBe('Em breve');
    expect(a.hasAttribute('tabindex')).toBe(false);
    a.click();
    expect(host.activations()).toBe(0);
  });

  it('disabled mode uses a custom hint', async () => {
    host.disabled.set(true);
    host.hint.set('Disponivel em breve');
    await fixture.whenStable();
    expect(el.querySelector('a')!.getAttribute('title')).toBe('Disponivel em breve');
  });

  it('action mode (no route) renders a button that emits activated', async () => {
    host.route.set(undefined);
    await fixture.whenStable();
    const button = el.querySelector('button')!;
    expect(button.getAttribute('type')).toBe('button');
    expect(el.querySelector('a')).toBeNull();
    expect(button.textContent).toContain('Rotulo');
    button.click();
    expect(host.activations()).toBe(1);
  });
});
