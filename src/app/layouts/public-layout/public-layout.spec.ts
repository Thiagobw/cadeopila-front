import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterLink } from '@angular/router';
import { By } from '@angular/platform-browser';

import { PublicLayout } from './public-layout';

describe('PublicLayout', () => {
  let fixture: ComponentFixture<PublicLayout>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicLayout],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicLayout);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('does not render a navbar, brand lockup in a header or site navigation', () => {
    expect(el.querySelector('app-navbar')).toBeNull();
    expect(el.querySelector('header')).toBeNull();
    expect(el.querySelector('nav[aria-label="Navegação do site"]')).toBeNull();
    expect(el.querySelector('.public-layout__login')).toBeNull();
  });

  it('is not a nested scroll container (the window scrolls, so anchor scrolling works)', () => {
    const root = el.querySelector('.public-layout')!;
    const style = getComputedStyle(root);
    expect(['auto', 'scroll']).not.toContain(style.overflowY);
    expect(['auto', 'scroll']).not.toContain(style.overflowX);
  });

  it('renders exactly one <main> with one <router-outlet>', () => {
    expect(el.querySelectorAll('main').length).toBe(1);
    expect(el.querySelector('main router-outlet')).toBeTruthy();
    expect(el.querySelectorAll('router-outlet').length).toBe(1);
  });

  it('renders main before the site footer', () => {
    const main = el.querySelector('main')!;
    const footer = el.querySelector('app-site-footer')!;
    expect(main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('renders the site footer with login route and internal anchor links via RouterLink', () => {
    expect(el.querySelector('app-site-footer footer')).toBeTruthy();
    const anchors = fixture.debugElement.queryAll(By.css('app-site-footer .site-footer__link'));
    expect(anchors.map((a) => a.nativeElement.getAttribute('href'))).toEqual([
      '/#inicio', '/#recursos', '/#demonstracao', '/#sobre', '/#faq',
    ]);
    expect(anchors.every((a) => a.injector.get(RouterLink, null) !== null)).toBe(true);
    expect(el.querySelector('app-site-footer .site-footer__login')!.getAttribute('href')).toBe(
      '/auth/login',
    );
  });

  it('does not instantiate home sections', () => {
    expect(el.querySelector('app-hero-section, app-feature-grid, app-faq-section, app-cta-banner')).toBeNull();
  });
});
