import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthLayout } from './auth-layout';

describe('AuthLayout', () => {
  let fixture: ComponentFixture<AuthLayout>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthLayout],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthLayout);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders exactly one <main> and one <router-outlet>', () => {
    expect(el.querySelectorAll('main').length).toBe(1);
    expect(el.querySelectorAll('router-outlet').length).toBe(1);
    expect(el.querySelector('main router-outlet')).toBeTruthy();
  });

  it('renders the decorative photo layer hidden from assistive tech', () => {
    const photo = el.querySelector('.auth-layout__photo');
    expect(photo).toBeTruthy();
    expect(photo!.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the auth brand lockup', () => {
    const brand = el.querySelector('app-brand-lockup');
    expect(brand).toBeTruthy();
    expect(brand!.getAttribute('data-variant')).toBe('auth');
  });

  it('renders a stretched app-nav with login and signup links', () => {
    const nav = el.querySelector('app-nav nav');
    expect(nav).toBeTruthy();
    expect(nav!.getAttribute('aria-label')).toBe('Acesso');
    expect(el.querySelector('app-nav ul')!.getAttribute('data-align')).toBe('stretch');
    const links = Array.from(el.querySelectorAll('app-nav a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/auth/login', '/auth/signup']);
    expect(links.map((a) => a.textContent!.trim())).toEqual(['Entrar', 'Criar conta']);
    expect(el.querySelector('[role="tab"]')).toBeNull();
  });

  it('only links to routes that exist in the bottom region', () => {
    const links = Array.from(el.querySelectorAll('.auth-layout__links a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/']);
    expect(links[0].textContent!.trim()).toBe('Voltar ao início');
    expect(el.textContent).not.toContain('Privacidade');
    expect(el.textContent).not.toContain('Termos');
  });

  it('does not render a caption projection slot', () => {
    expect(el.querySelector('.auth-layout__caption')).toBeNull();
  });

  it('renders the nav in the on-dark tone over the glass panel', () => {
    const nav = el.querySelector('app-nav nav')!;
    expect(nav.getAttribute('data-tone')).toBe('on-dark');
    const link = el.querySelector('app-nav a')!;
    expect(link.classList).toContain('aria-[current=page]:text-text-on-dark');
  });
});
