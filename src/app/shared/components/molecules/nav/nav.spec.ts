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

    it('marks the nav and uses full on-dark text on both tabs (no dimming)', () => {
      const link = el.querySelector('a')!;
      expect(el.querySelector('nav')!.getAttribute('data-tone')).toBe('on-dark');
      expect(link.classList).toContain('text-text-on-dark');
      expect(link.classList).toContain('font-semibold');
      expect(link.classList).not.toContain('text-text-on-dark/70');
      expect(link.classList).toContain('hover:text-text-on-dark');
      expect(link.classList).toContain('aria-[current=page]:text-text-on-dark');
      expect(link.classList).not.toContain('text-text-muted');
      expect(link.classList).not.toContain('hover:text-text-main');
      expect(link.classList).not.toContain('aria-[current=page]:text-text-main');
    });

    it('draws a 2px bottom line: off-white when inactive, primary (mostarda) when active', () => {
      const link = el.querySelector('a')!;
      expect(link.classList).toContain('border-b-2');
      expect(link.classList).toContain('border-brand-off-white');
      expect(link.classList).not.toContain('border-transparent');
      expect(link.classList).toContain('aria-[current=page]:border-primary');
    });

    it('has no 1px list border', () => {
      const list = el.querySelector('ul')!;
      expect(list.classList).not.toContain('border-b');
      expect(list.classList).not.toContain('border-brand-off-white/30');
      expect(list.classList).not.toContain('border-border');
    });

    it('keeps a focus ring in the current (off-white) colour', () => {
      const link = el.querySelector('a')!;
      expect(link.classList).toContain('focus-visible:outline-2');
      expect(link.classList).toContain('focus-visible:outline-current');
    });

    it('sizes tabs 23px/30px with 12px between text and line via the on-dark CSS rule', () => {
      const found: CSSStyleDeclaration[] = [];
      const collect = (list: CSSRuleList): void => {
        for (const rule of Array.from(list)) {
          if (rule instanceof CSSMediaRule) collect(rule.cssRules);
          else if (
            rule instanceof CSSStyleRule &&
            rule.selectorText.includes("data-tone") &&
            rule.selectorText.includes('on-dark') &&
            rule.selectorText.includes('.nav-link')
          ) {
            found.push(rule.style);
          }
        }
      };
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          collect(sheet.cssRules);
        } catch {
          // folha cross-origin: ignora
        }
      }
      expect(found.length).toBeGreaterThan(0);
      const style = found[0];
      expect(style.getPropertyValue('font-size')).toBe('23px');
      expect(style.getPropertyValue('line-height')).toBe('30px');
      expect(style.getPropertyValue('padding-bottom')).toBe('12px');
      expect(style.getPropertyValue('padding-top')).toBe('0px');
    });
  });

  describe('tone default keeps the list border', () => {
    it('applies border-b to the list by default', () => {
      expect(el.querySelector('ul')!.classList).toContain('border-b');
    });
  });
});
