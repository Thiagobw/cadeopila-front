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

  it('renders the footer as "Voltar ao início", Privacidade and Termos in order', () => {
    const items = Array.from(el.querySelectorAll('.auth-layout__links > li'));
    expect(items.map((li) => li.textContent!.trim())).toEqual([
      'Voltar ao início',
      'Privacidade',
      'Termos',
    ]);
  });

  it('keeps "Voltar ao início" as the only footer anchor, pointing to "/"', () => {
    const anchors = Array.from(el.querySelectorAll('.auth-layout__links a'));
    expect(anchors.length).toBe(1);
    expect(anchors[0].getAttribute('href')).toBe('/');
    expect(anchors[0].textContent!.trim()).toBe('Voltar ao início');
  });

  it('renders Privacidade and Termos as non-interactive disabled text (no route exists yet)', () => {
    const disabled = Array.from(el.querySelectorAll<HTMLElement>('.auth-layout__links li > span'));
    expect(disabled.map((s) => s.textContent!.trim())).toEqual(['Privacidade', 'Termos']);
    for (const span of disabled) {
      expect(span.tagName).toBe('SPAN');
      expect(span.getAttribute('aria-disabled')).toBe('true');
      expect(span.hasAttribute('href')).toBe(false);
      expect(span.hasAttribute('tabindex')).toBe(false);
      expect(span.closest('a')).toBeNull();
    }
  });

  it('links the brand lockup to the landing page through the SPA router', () => {
    const anchor = el.querySelector('app-brand-lockup a.brand')!;
    expect(anchor.getAttribute('href')).toBe('/');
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

describe('AuthLayout CSS contract', () => {
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthLayout],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(AuthLayout);
    document.body.appendChild(fixture.nativeElement);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => el.remove());

  it('defines the auth photo custom property on the layout', () => {
    const layout = el.querySelector('.auth-layout')!;
    const value = getComputedStyle(layout).getPropertyValue('--auth-layout-photo');
    expect(value).toContain('/images/auth/auth-photo.webp');
  });

  it('scrolls internally so content is not clipped under an overflow-hidden body', () => {
    const style = getComputedStyle(el.querySelector('.auth-layout')!);
    expect(style.overflowY).toBe('auto');
    expect(style.isolation).toBe('isolate');
  });

  it('reserves room for the brand lockup beside the panel at >=768px', () => {
    // O viewport do runner pode ser <768px: le a regra da media query direto das folhas.
    const declarations: string[] = [];
    const collect = (rules: CSSRuleList, inDesktopMedia: boolean): void => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSMediaRule) {
          collect(rule.cssRules, rule.conditionText.includes('768px'));
        } else if (
          inDesktopMedia &&
          rule instanceof CSSStyleRule &&
          rule.selectorText.includes('.auth-layout__panel') &&
          !rule.selectorText.includes('>')
        ) {
          declarations.push(rule.style.getPropertyValue('inline-size'));
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        collect(sheet.cssRules, false);
      } catch {
        // folha cross-origin: ignora
      }
    }
    const inlineSize = declarations.find((d) => d.length > 0) ?? '';
    expect(inlineSize).toContain('554px');
    expect(inlineSize.replace(/\s+/g, '')).toContain('calc(100%-280px)');
  });

  it('gives the footer links a visible on-dark focus ring', () => {
    // :focus-visible nao e simulavel de forma confiavel: le a regra direto das folhas.
    let outline = '';
    let offset = '';
    const collect = (rules: CSSRuleList): void => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSMediaRule) {
          collect(rule.cssRules);
        } else if (
          rule instanceof CSSStyleRule &&
          rule.selectorText.includes('.auth-layout__links') &&
          rule.selectorText.includes(':focus-visible')
        ) {
          outline = rule.style.getPropertyValue('outline');
          offset = rule.style.getPropertyValue('outline-offset');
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
    expect(outline.replace(/\s+/g, ' ')).toContain('2px solid');
    expect(outline).toContain('var(--color-text-on-dark)');
    expect(offset).toBe('2px');
  });

  it('keeps the photo pinned behind the content', () => {
    const style = getComputedStyle(el.querySelector('.auth-layout__photo')!);
    expect(style.position).toBe('fixed');
    expect(style.zIndex).toBe('-1');
  });

  describe('glass panel contract', () => {
    type Rule = { selector: string; media: string; style: CSSStyleDeclaration; text: string };

    function rules(): Rule[] {
      const out: Rule[] = [];
      const collect = (list: CSSRuleList, media: string): void => {
        for (const rule of Array.from(list)) {
          if (rule instanceof CSSMediaRule) collect(rule.cssRules, rule.conditionText);
          else if (rule instanceof CSSSupportsRule) collect(rule.cssRules, media);
          else if (rule instanceof CSSStyleRule) {
            out.push({ selector: rule.selectorText, media, style: rule.style, text: rule.cssText });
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

    const desktopPanel = () =>
      rules().filter(
        (r) =>
          r.media.includes('768px') &&
          r.selector.includes('.auth-layout__panel') &&
          !r.selector.includes('>'),
      );

    it('draws a 1px off-white border on the inline-start edge at >=768px', () => {
      const text = desktopPanel().map((r) => r.text.replace(/\s+/g, ' ')).join(' ');
      expect(text).toMatch(/border-inline-start:\s*1px solid var\(--color-brand-off-white\)/);
    });

    it('rounds only the start-side corners by 22px at >=768px', () => {
      const text = desktopPanel().map((r) => r.text.replace(/\s+/g, ' ')).join(' ');
      expect(text).toMatch(/border-start-start-radius:\s*22px/);
      expect(text).toMatch(/border-end-start-radius:\s*22px/);
    });

    it('keeps the 46% frost with blur(27px) and a 92% opaque fallback', () => {
      const all = rules()
        .filter((r) => r.selector.includes('.auth-layout__panel') && !r.selector.includes('>'))
        .map((r) => r.text.replace(/\s+/g, ' '));
      expect(all.some((t) => t.includes('92%'))).toBe(true);
      expect(all.some((t) => t.includes('46%') && t.includes('blur(27px)'))).toBe(true);
    });

    it('scrolls inside the glass panel (not the layout) at >=768px so the glass stays flush right', () => {
      const text = (sel: (r: Rule) => boolean) =>
        rules().filter(sel).map((r) => r.text.replace(/\s+/g, ' ')).join(' ');
      const panel = text(
        (r) =>
          r.media.includes('768px') &&
          r.selector.includes('.auth-layout__panel') &&
          !r.selector.includes('>'),
      );
      expect(panel).toMatch(/overflow-y:\s*auto/);
      expect(panel).toMatch(/overflow-x:\s*hidden/);
      expect(panel).toMatch(/align-self:\s*stretch/);
      expect(panel).not.toMatch(/align-self:\s*flex-start/);
      expect(panel).toMatch(/scrollbar-width:\s*thin/);
      const layout = text(
        (r) => r.media.includes('768px') && /^\.auth-layout(\[[^\]]*\])?$/.test(r.selector),
      );
      expect(layout).toMatch(/overflow:\s*hidden/);
    });

    it('keeps the whole layout as the scroll container below 768px', () => {
      const base = rules().find(
        (r) => r.media === '' && /^\.auth-layout(\[[^\]]*\])?$/.test(r.selector),
      )!;
      expect(base.style.getPropertyValue('overflow-y')).toBe('auto');
      const panelBase = rules().filter(
        (r) => r.media === '' && /^\.auth-layout__panel(\[[^\]]*\])?$/.test(r.selector),
      );
      expect(panelBase.some((r) => r.style.getPropertyValue('overflow-y'))).toBe(false);
    });

    it('lays the footer out centred with an 11px gap, 12px/18px and no default underline', () => {
      const links = rules().filter(
        (r) => r.media === '' && /^\.auth-layout__links(\[[^\]]*\])?$/.test(r.selector),
      );
      const list = links.find((r) => r.style.getPropertyValue('justify-content'))!;
      expect(list.style.getPropertyValue('justify-content')).toBe('center');
      expect(list.style.getPropertyValue('gap')).toBe('11px');
      expect(list.style.getPropertyValue('font-size')).toBe('12px');
      expect(list.style.getPropertyValue('line-height')).toBe('18px');
      const link = rules().find(
        (r) => r.media === '' && /^\.auth-layout__link(\[|$)/.test(r.selector) && r.style.getPropertyValue('text-decoration'),
      )!;
      expect(link.style.getPropertyValue('text-decoration')).toBe('none');
    });
  });
});
