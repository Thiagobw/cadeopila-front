import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink } from '@angular/router';

import { BrandLockup } from './brand-lockup';

describe('BrandLockup', () => {
  let component: BrandLockup;
  let fixture: ComponentFixture<BrandLockup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BrandLockup],
    }).compileComponents();

    fixture = TestBed.createComponent(BrandLockup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

@Component({ selector: 'app-brand-dummy', template: '' })
class Dummy {}

describe('BrandLockup link', () => {
  let fixture: ComponentFixture<BrandLockup>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BrandLockup],
      providers: [
        provideRouter([
          { path: '', component: Dummy },
          { path: 'auth/login', component: Dummy },
        ]),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(BrandLockup);
    el = fixture.nativeElement as HTMLElement;
  });

  async function withHref(href: string | null): Promise<void> {
    fixture.componentRef.setInput('href', href);
    await fixture.whenStable();
  }

  it('renders a span (no anchor) without href', async () => {
    await withHref(null);
    expect(el.querySelector('a')).toBeNull();
    expect(el.querySelector('span.brand')).not.toBeNull();
  });

  it('renders an internal path as a routerLink anchor that navigates via the Router', async () => {
    await withHref('/auth/login');
    const anchor = el.querySelector('a.brand') as HTMLAnchorElement;
    expect(anchor.getAttribute('href')).toBe('/auth/login');
    expect(fixture.debugElement.query((d) => d.nativeElement === anchor).injector.get(RouterLink, null)).not.toBeNull();

    const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    anchor.dispatchEvent(event);
    // RouterLink cancela a navegacao nativa (sem reload completo) e delega ao Router.
    expect(event.defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/auth/login');
  });

  it('renders "/" as an internal routerLink anchor', async () => {
    await withHref('/');
    const anchor = el.querySelector('a.brand') as HTMLAnchorElement;
    expect(anchor.getAttribute('href')).toBe('/');
    expect(fixture.debugElement.query((d) => d.nativeElement === anchor).injector.get(RouterLink, null)).not.toBeNull();
  });

  it.each(['https://example.com/x', 'http://example.com', 'mailto:oi@example.com', '//cdn.example.com/x'])(
    'keeps %s as a plain external href without routerLink',
    async (href) => {
      await withHref(href);
      const anchor = el.querySelector('a.brand') as HTMLAnchorElement;
      expect(anchor.getAttribute('href')).toBe(href);
      expect(fixture.debugElement.query((d) => d.nativeElement === anchor).injector.get(RouterLink, null)).toBeNull();
    },
  );
});

describe('BrandLockup symbol', () => {
  let fixture: ComponentFixture<BrandLockup>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BrandLockup],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(BrandLockup);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('renders the brand logo as a decorative img.brand-symbol', () => {
    const img = el.querySelector('img.brand-symbol') as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toMatch(/\/images\/brand\/cade-o-pila-mostarda-28\.svg$/);
    expect(img.getAttribute('aria-hidden')).toBe('true');
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('width')).toBe('28');
    expect(img.getAttribute('height')).toBe('28');
  });

  it('keeps the text name and no "$" glyph', () => {
    expect(el.querySelector('.brand-name')?.textContent?.trim()).toBe('Cade o pila?');
    expect(el.textContent).not.toContain('$');
  });
});
