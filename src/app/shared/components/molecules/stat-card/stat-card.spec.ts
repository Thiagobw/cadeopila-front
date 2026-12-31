import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { IconName } from '../../atoms/icon/icon';
import { StatCard } from './stat-card';

@Component({
  imports: [StatCard],
  template: `
    <app-stat-card
      [title]="title"
      [value]="value"
      [variant]="variant()"
      [icon]="icon()"
      [iconTone]="iconTone()"
      [iconClass]="iconClass()"
      [headingLevel]="level()"
      [class]="extra()"
    >
      @if (slots()) { <img stat-card-bg alt="" data-testid="bg" /> }
      @if (slots()) { <span stat-card-title-end data-testid="title-end">olho</span> }
      @if (slots()) { <span stat-card-footer data-testid="footer">rodape</span> }
      @if (slots()) { <span stat-card-chart data-testid="chart">grafico</span> }
    </app-stat-card>
  `,
})
class Host {
  readonly title = 'Saldo total';
  readonly value = 'R$ 12.450,90';
  readonly variant = signal<'dark' | 'light'>('light');
  readonly icon = signal<IconName | undefined>(undefined);
  readonly iconTone = signal<'plain' | 'tint' | 'accent-soft'>('plain');
  readonly iconClass = signal('');
  readonly level = signal<2 | 3 | 4>(3);
  readonly extra = signal('');
  readonly slots = signal(false);
}

@Component({
  imports: [StatCard],
  template: `
    <app-stat-card title="Algo" value="1" />
    <app-stat-card title="Outro" value="2" />
  `,
})
class StaticHost {}

describe('StatCard title nativo e nome acessivel', () => {
  async function setupStatic() {
    await TestBed.configureTestingModule({ imports: [StaticHost] }).compileComponents();
    const fixture = TestBed.createComponent(StaticHost);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('title estatico nao permanece como atributo no host e o titulo renderiza', async () => {
    const el = await setupStatic();
    const hosts = Array.from(el.querySelectorAll('app-stat-card'));
    expect(hosts.length).toBe(2);
    for (const h of hosts) expect(h.hasAttribute('title')).toBe(false);
    expect(el.querySelector('[role="heading"]')!.textContent?.trim()).toBe('Algo');
  });

  it('dois stat-cards tem aria-labelledby distintos que resolvem para o titulo', async () => {
    const el = await setupStatic();
    const articles = Array.from(el.querySelectorAll('article'));
    const ids = articles.map((a) => a.getAttribute('aria-labelledby'));
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBeTruthy();
    expect(ids[0]).not.toBe(ids[1]);
    const texts = ids.map((id) => el.querySelector(`#${id}`)?.textContent?.trim());
    expect(texts).toEqual(['Algo', 'Outro']);
  });
});

describe('StatCard', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const q = <T extends Element = HTMLElement>(s: string) => el.querySelector(s) as T;
    return { fixture, host: fixture.componentInstance, el, q };
  }
  const cls = (e: Element) => (e.getAttribute('class') ?? '').split(/\s+/);

  it('title por binding nao deixa atributo title no host', async () => {
    const { el } = await setup();
    expect(el.querySelector('app-stat-card')!.hasAttribute('title')).toBe(false);
  });

  it('article tem aria-labelledby igual ao id do heading com o titulo', async () => {
    const { el, q } = await setup();
    const id = q('article').getAttribute('aria-labelledby');
    expect(id).toBeTruthy();
    const heading = q('[role="heading"]');
    expect(heading.id).toBe(id);
    expect(el.querySelector(`#${id}`)).toBe(heading);
    expect(heading.textContent?.trim()).toBe('Saldo total');
  });

  it('raiz e article e host e block', async () => {
    const { q } = await setup();
    const root = q('article');
    expect(root.parentElement!.tagName.toLowerCase()).toBe('app-stat-card');
    expect(cls(q('app-stat-card'))).toContain('block');
    expect(cls(root)).toEqual(
      expect.arrayContaining([
        'relative', 'overflow-hidden', 'rounded-[14px]', 'min-h-[127px]',
        'pt-[18px]', 'px-[20px]', 'pb-[21px]',
      ]),
    );
    expect(cls(root).some((c) => /^w-/.test(c))).toBe(false);
  });

  it('titulo com role heading e nivel 3 por padrao', async () => {
    const { q } = await setup();
    const h = q('[role="heading"]');
    expect(h.textContent?.trim()).toBe('Saldo total');
    expect(h.getAttribute('aria-level')).toBe('3');
    expect(cls(h)).toEqual(expect.arrayContaining(['text-[14px]', 'leading-[18px]', 'font-semibold']));
  });

  it('aplica headingLevel', async () => {
    const { fixture, host, q } = await setup();
    host.level.set(2);
    await fixture.whenStable();
    expect(q('[role="heading"]').getAttribute('aria-level')).toBe('2');
  });

  it('valor formatado com tipografia e sem estourar', async () => {
    const { q } = await setup();
    const v = q('[data-value]');
    expect(v.textContent?.trim()).toBe('R$ 12.450,90');
    expect(cls(v)).toEqual(
      expect.arrayContaining([
        'text-[28px]', 'leading-[35px]', 'font-bold', 'tracking-[-0.0286em]', 'tabular-nums',
        'whitespace-nowrap', 'max-w-full', 'overflow-hidden', 'text-ellipsis',
      ]),
    );
  });

  describe('variantes', () => {
    it('light (padrao): surface + border + text-text-main', async () => {
      const { q } = await setup();
      const c = cls(q('article'));
      expect(c).toEqual(expect.arrayContaining(['bg-surface', 'border', 'border-border', 'text-text-main']));
      expect(c).not.toContain('bg-surface-dark');
      expect(c).not.toContain('text-neutral-branco');
    });

    it('dark: surface-dark sem borda + text-neutral-branco', async () => {
      const { fixture, host, q } = await setup();
      host.variant.set('dark');
      await fixture.whenStable();
      const c = cls(q('article'));
      expect(c).toEqual(expect.arrayContaining(['bg-surface-dark', 'text-neutral-branco']));
      expect(c).not.toContain('bg-surface');
      expect(c).not.toContain('border');
      expect(c).not.toContain('border-border');
      expect(c).not.toContain('text-text-main');
    });
  });

  describe('icone', () => {
    it('sem icon nao renderiza icone', async () => {
      const { el } = await setup();
      expect(el.querySelector('svg')).toBeNull();
      expect(el.querySelector('[data-icon-chip]')).toBeNull();
    });

    it('plain: icone 15 direto, aria-hidden, sem circulo', async () => {
      const { fixture, host, el, q } = await setup();
      host.icon.set('wallet');
      await fixture.whenStable();
      const svg = el.querySelector('svg')!;
      expect(svg.getAttribute('width')).toBe('15');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(q('[data-icon-chip]')).toBeNull();
    });

    it('tint: circulo 22.75px bg-surface-tint com icone 13', async () => {
      const { fixture, host, el, q } = await setup();
      host.icon.set('arrow-in');
      host.iconTone.set('tint');
      await fixture.whenStable();
      const chip = q('[data-icon-chip]');
      expect(cls(chip)).toEqual(
        expect.arrayContaining(['size-[22.75px]', 'rounded-full', 'bg-surface-tint', 'inline-flex', 'items-center', 'justify-center', 'shrink-0']),
      );
      expect(cls(chip)).not.toContain('bg-accent-soft');
      expect(chip.querySelector('svg')!.getAttribute('width')).toBe('13');
      expect(el.querySelectorAll('svg').length).toBe(1);
    });

    it('accent-soft: circulo bg-accent-soft e iconClass aplicado ao icone', async () => {
      const { fixture, host, q } = await setup();
      host.icon.set('arrow-out');
      host.iconTone.set('accent-soft');
      host.iconClass.set('text-accent');
      await fixture.whenStable();
      const chip = q('[data-icon-chip]');
      expect(cls(chip)).toContain('bg-accent-soft');
      expect(cls(chip)).not.toContain('bg-surface-tint');
      expect(cls(chip.querySelector('svg')!)).toContain('text-accent');
    });

    it('iconClass tambem se aplica ao tom plain', async () => {
      const { fixture, host, el } = await setup();
      host.icon.set('wallet');
      host.iconClass.set('text-primary');
      await fixture.whenStable();
      expect(cls(el.querySelector('svg')!)).toContain('text-primary');
    });
  });

  describe('slots', () => {
    it('vazios: wrappers :empty e sem conteudo', async () => {
      const { q } = await setup();
      for (const s of ['[data-bg]', '[data-title-end]', '[data-footer]', '[data-chart]']) {
        expect(q(s).matches(':empty')).toBe(true);
      }
    });

    it('projeta cada slot no wrapper correto', async () => {
      const { fixture, host, q } = await setup();
      host.slots.set(true);
      await fixture.whenStable();
      expect(q('[data-bg]').querySelector('[data-testid="bg"]')).toBeTruthy();
      expect(q('[data-title-end]').querySelector('[data-testid="title-end"]')).toBeTruthy();
      expect(q('[data-footer]').querySelector('[data-testid="footer"]')).toBeTruthy();
      expect(q('[data-chart]').querySelector('[data-testid="chart"]')).toBeTruthy();
    });

    it('rodape e flex para eliminar o line box herdado e mantem o slot projetado', async () => {
      const { fixture, host, q } = await setup();
      host.slots.set(true);
      await fixture.whenStable();
      expect(q('[data-footer]').classList.contains('flex')).toBe(true);
      expect(q('[data-footer]').querySelector('[data-testid="footer"]')).toBeTruthy();
    });

    it('fundo: decorativo, aria-hidden, sem eventos, cobre o cartao e fica abaixo do texto', async () => {
      const { q } = await setup();
      const bg = q('[data-bg]');
      expect(bg.getAttribute('aria-hidden')).toBe('true');
      expect(cls(bg)).toEqual(expect.arrayContaining(['pointer-events-none', 'absolute', 'inset-0']));
      expect(cls(q('[data-content]'))).toEqual(expect.arrayContaining(['relative', 'z-10']));
    });

    it('chart: posicionado no canto inferior direito sem eventos', async () => {
      const { q } = await setup();
      expect(cls(q('[data-chart]'))).toEqual(
        expect.arrayContaining(['absolute', 'right-[18px]', 'bottom-[21px]', 'pointer-events-none']),
      );
    });
  });

  it('coluna com gap 7px e linha de titulo com gap 8px / min-h 22.75px', async () => {
    const { q } = await setup();
    expect(cls(q('[data-content]'))).toEqual(expect.arrayContaining(['flex', 'flex-col', 'gap-[7px]']));
    expect(cls(q('[data-title-row]'))).toEqual(
      expect.arrayContaining(['flex', 'items-center', 'gap-[8px]', 'min-h-[22.75px]']),
    );
  });

  it('aplica class do usuario na raiz', async () => {
    const { fixture, host, q } = await setup();
    host.extra.set('h-full');
    await fixture.whenStable();
    expect(cls(q('article'))).toContain('h-full');
  });
});
