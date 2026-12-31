import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Badge, BadgeVariant } from './badge';

describe('Badge', () => {
  let component: Badge;
  let fixture: ComponentFixture<Badge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Badge],
    }).compileComponents();

    fixture = TestBed.createComponent(Badge);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('variant', 'draft');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  async function render(variant: BadgeVariant) {
    const f = TestBed.createComponent(Badge);
    f.componentRef.setInput('variant', variant);
    await f.whenStable();
    const root = f.nativeElement as HTMLElement;
    const el = root.querySelector('span') as HTMLElement;
    return { root, el, dot: el.querySelector('span') as HTMLElement | null };
  }

  describe('approved', () => {
    it('renders the default label "Aprovada"', async () => {
      const { el } = await render('approved');
      expect(el.textContent?.trim()).toBe('Aprovada');
    });

    it('uses token classes from the Figma spec', async () => {
      const { el } = await render('approved');
      const cls = el.className.split(/\s+/);
      for (const c of [
        'bg-surface-tint', 'text-text-main', 'rounded-full', 'gap-[5px]',
        'px-[7px]', 'py-[3px]', 'text-[12px]', 'leading-[16px]',
      ]) {
        expect(cls).toContain(c);
      }
    });

    it('lets font-medium win over the base font-semibold', async () => {
      const { el } = await render('approved');
      const cls = el.className.split(/\s+/);
      expect(cls).toContain('font-medium');
      expect(cls).not.toContain('font-semibold');
    });

    it('renders an aria-hidden dot sized 4px with the secondary color', async () => {
      const { dot } = await render('approved');
      expect(dot).toBeTruthy();
      expect(dot!.getAttribute('aria-hidden')).toBe('true');
      const cls = dot!.className.split(/\s+/);
      expect(cls).toContain('size-[4px]');
      expect(cls).not.toContain('size-[6px]');
      expect(cls).toContain('bg-secondary');
      expect(cls).toContain('rounded-full');
    });
  });

  describe('rejected', () => {
    it('renders the default label "Rejeitada"', async () => {
      const { el } = await render('rejected');
      expect(el.textContent?.trim()).toBe('Rejeitada');
    });

    it('uses the same structure as approved with accent-soft background', async () => {
      const { el } = await render('rejected');
      const cls = el.className.split(/\s+/);
      for (const c of [
        'bg-accent-soft', 'text-text-main', 'font-medium', 'rounded-full', 'gap-[5px]',
        'px-[7px]', 'py-[3px]', 'text-[12px]', 'leading-[16px]',
      ]) {
        expect(cls).toContain(c);
      }
      expect(cls).not.toContain('font-semibold');
    });

    it('renders an aria-hidden 4px dot with the accent color', async () => {
      const { dot } = await render('rejected');
      expect(dot).toBeTruthy();
      expect(dot!.getAttribute('aria-hidden')).toBe('true');
      const cls = dot!.className.split(/\s+/);
      expect(cls).toContain('size-[4px]');
      expect(cls).not.toContain('size-[6px]');
      expect(cls).toContain('bg-accent');
      expect(cls).toContain('rounded-full');
    });
  });

  describe('existing variants (regression)', () => {
    it('in-progress keeps dark body, primary dot and semibold', async () => {
      const { el, dot } = await render('in-progress');
      const cls = el.className.split(/\s+/);
      expect(el.textContent?.trim()).toBe('Em andamento');
      expect(cls).toContain('bg-surface-dark');
      expect(cls).toContain('text-text-on-dark');
      expect(cls).toContain('font-semibold');
      expect(cls).toContain('text-[11px]');
      expect(dot!.className.split(/\s+/)).toEqual(
        expect.arrayContaining(['size-[6px]', 'bg-primary']),
      );
    });

    it('draft keeps trilho body and secondary dot', async () => {
      const { el, dot } = await render('draft');
      expect(el.textContent?.trim()).toBe('Rascunho');
      expect(el.className.split(/\s+/)).toContain('bg-neutral-trilho');
      expect(dot!.className.split(/\s+/)).toEqual(
        expect.arrayContaining(['size-[6px]', 'bg-secondary']),
      );
    });

    it('priority keeps primary body and dark dot', async () => {
      const { el, dot } = await render('priority');
      expect(el.textContent?.trim()).toBe('Prioridade');
      expect(el.className.split(/\s+/)).toContain('bg-primary');
      expect(dot!.className.split(/\s+/)).toEqual(
        expect.arrayContaining(['size-[6px]', 'bg-surface-dark']),
      );
    });

    it('environment keeps its pill and has no dot', async () => {
      const { el, dot } = await render('environment');
      expect(el.textContent?.trim()).toBe('Ambiente');
      expect(el.className.split(/\s+/)).toContain('uppercase');
      expect(dot).toBeNull();
    });
  });
});
