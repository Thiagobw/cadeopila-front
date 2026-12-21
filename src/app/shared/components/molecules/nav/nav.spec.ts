import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Nav, type NavLinkItem } from './nav';

const ITEMS: readonly NavLinkItem[] = [
  { label: 'Entrar', route: '/auth/login', exact: true },
  { label: 'Criar conta', route: '/auth/signup', exact: true },
];

describe('Nav', () => {
  let fixture: ComponentFixture<Nav>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Nav],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Nav);
    fixture.componentRef.setInput('items', ITEMS);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('tone default', () => {
    it('keeps the light-surface look', () => {
      const nav = el.querySelector('nav')!;
      const list = el.querySelector('ul')!;
      const link = el.querySelector('a')!;
      expect(nav.getAttribute('data-tone')).toBe('default');
      expect(list.classList).toContain('border-border');
      expect(link.classList).toContain('text-text-muted');
      expect(link.classList).toContain('hover:text-text-main');
      expect(link.classList).toContain('aria-[current=page]:text-text-main');
      expect(link.classList).not.toContain('text-text-on-dark');
    });
  });

  describe('tone on-dark', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('tone', 'on-dark');
      await fixture.whenStable();
    });

    it('marks the nav and uses on-dark text, hover and active classes', () => {
      const link = el.querySelector('a')!;
      expect(el.querySelector('nav')!.getAttribute('data-tone')).toBe('on-dark');
      expect(link.classList).toContain('text-text-on-dark/70');
      expect(link.classList).toContain('hover:text-text-on-dark');
      expect(link.classList).toContain('aria-[current=page]:text-text-on-dark');
      expect(link.classList).toContain('aria-[current=page]:border-primary');
      expect(link.classList).not.toContain('text-text-muted');
      expect(link.classList).not.toContain('hover:text-text-main');
      expect(link.classList).not.toContain('aria-[current=page]:text-text-main');
    });

    it('uses a light border for the bottom rule instead of the light-surface border', () => {
      const list = el.querySelector('ul')!;
      expect(list.classList).toContain('border-brand-off-white/30');
      expect(list.classList).not.toContain('border-border');
    });
  });
});
