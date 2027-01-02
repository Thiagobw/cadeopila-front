import { ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { formatCurrencyBRL } from '../../shared/utils/format';
import { Dashboard } from './dashboard';

const NBSP = String.fromCharCode(0xa0);

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;
  let component: Dashboard;
  let root: HTMLElement;

  const all = <T extends Element = HTMLElement>(sel: string) =>
    Array.from(root.querySelectorAll<T>(sel));
  const one = <T extends Element = HTMLElement>(sel: string) => {
    const el = root.querySelector<T>(sel);
    if (!el) throw new Error(`nao encontrado: ${sel}`);
    return el;
  };
  const text = (el: Element) => (el.textContent ?? '').replace(/[ \t\r\n]+/g, ' ').trim();
  const button = (name: string) => {
    const el = all<HTMLButtonElement>('button').find((b) => text(b) === name);
    if (!el) throw new Error(`botao nao encontrado: ${name}`);
    return el;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('usa OnPush e host block', () => {
    const def = (Dashboard as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp;
    expect(def.onPush).toBe(true);
    expect(ChangeDetectionStrategy.OnPush).toBeDefined();
    expect(root.classList.contains('block')).toBe(true);
  });

  it('centraliza o donut verticalmente no card', () => {
    const parent = one('app-donut-chart').parentElement!;
    for (const c of ['flex', 'min-w-0', 'flex-1', 'items-center']) {
      expect(parent.classList.contains(c)).toBe(true);
    }
  });

  describe('cabecalho', () => {
    it('tem um unico h1 "Visão geral" e eyebrow', () => {
      const h1s = all('h1');
      expect(h1s).toHaveLength(1);
      expect(text(h1s[0])).toBe('Visão geral');
      expect(text(one('header'))).toContain('GESTÃO FINANCEIRA');
    });

    it('seletor de mes com icone calendario e opcao unica', () => {
      const sel = one<HTMLSelectElement>('select[aria-label="Mês de referência"]');
      expect(Array.from(sel.options).map((o) => o.textContent?.trim())).toEqual(['Dezembro de 2026']);
      expect(sel.closest('app-select')?.querySelector('svg')).not.toBeNull();
      expect(sel.className).toContain('pl-[32px]');
    });

    it('"Nova transacao" clica sem erro, sem navegacao e chama o handler', () => {
      const router = TestBed.inject(Router);
      const nav = vi.spyOn(router, 'navigateByUrl');
      const spy = vi.spyOn(component, 'onNewTransaction');
      const btn = button('Nova transação');
      expect(() => btn.click()).not.toThrow();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(nav).not.toHaveBeenCalled();
      expect(btn.querySelector('svg')).not.toBeNull();
      // icone `plus` fica a esquerda do texto (Figma: left 12px)
      expect(btn.innerHTML.indexOf('<svg')).toBeGreaterThanOrEqual(0);
      expect(btn.innerHTML.indexOf('<svg')).toBeLessThan(btn.innerHTML.indexOf('Nova transação'));
      expect(btn.className).toContain('bg-primary');
    });
  });

  describe('resumo', () => {
    const cards = () => all('app-stat-card');

    it('grid com classes literais', () => {
      const grid = cards()[0].parentElement as HTMLElement;
      expect(grid.className).toContain('grid');
      expect(grid.className).toContain('gap-[18px]');
      expect(grid.className).toContain('grid-cols-[repeat(auto-fit,minmax(240px,1fr))]');
    });

    it('3 stat-cards com titulos e valores', () => {
      expect(cards()).toHaveLength(3);
      const rows = cards().map((c) => [
        text(c.querySelector('[role="heading"]')!),
        text(c.querySelector('[data-value]')!),
      ]);
      expect(rows).toEqual([
        ['Saldo disponível', formatCurrencyBRL(12450.9)],
        ['Depósitos', formatCurrencyBRL(9980)],
        ['Saídas', formatCurrencyBRL(5280)],
      ]);
      expect(rows[0][1]).toBe(`R$${NBSP}12.450,90`);
      for (const c of cards()) {
        expect(c.querySelector('[role="heading"]')?.getAttribute('aria-level')).toBe('2');
      }
    });

    it('saldo: variante dark, olho decorativo, curvas e "Ver limites"', () => {
      const card = cards()[0];
      expect(card.querySelector('article')?.className).toContain('bg-surface-dark');
      expect(card.querySelector('[data-title-end] svg')).not.toBeNull();
      const img = card.querySelector<HTMLImageElement>('[data-bg] img')!;
      expect(img.getAttribute('alt')).toBe('');
      expect(img.getAttribute('aria-hidden')).toBe('true');
      expect(img.className).toContain('pointer-events-none');
      expect(img.className).toContain('right-[-1.19px]');
      expect(img.getAttribute('src')).toMatch(/balance-card-curves\.svg$/);

      const spy = vi.spyOn(component, 'onViewLimits');
      const btn = card.querySelector<HTMLButtonElement>('[data-footer] button')!;
      expect(text(btn)).toBe('Ver limites');
      expect(btn.type).toBe('button');
      expect(btn.className).toContain('text-primary');
      btn.click();
      expect(spy).toHaveBeenCalledTimes(1);
      fixture.detectChanges();
      expect(one('app-balance-limits-modal')).toBeTruthy();
    });

    it('depositos e saidas: trend-delta e sparkline', () => {
      const [, dep, sai] = cards();
      expect(text(dep.querySelector('app-trend-delta')!)).toContain('12,1%');
      expect(text(dep.querySelector('app-trend-delta')!)).toContain('vs. mês anterior');
      expect(dep.querySelector('app-trend-delta svg')).not.toBeNull();
      expect(text(sai.querySelector('app-trend-delta')!)).toContain('8,7%');
      expect(text(sai.querySelector('app-trend-delta')!)).toContain('vs. mês anterior');
      expect(dep.querySelector('[data-icon-chip]')?.className).toContain('bg-surface-tint');
      expect(sai.querySelector('[data-icon-chip]')?.className).toContain('bg-accent-soft');
    });

    it('2 sparklines sem NaN, decorativos', () => {
      const sparks = all('app-sparkline');
      expect(sparks).toHaveLength(2);
      for (const s of sparks) {
        const svg = s.querySelector('svg')!;
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        for (const p of Array.from(svg.querySelectorAll('path'))) {
          expect(p.getAttribute('d')).not.toContain('NaN');
        }
        expect(svg.querySelectorAll('path').length).toBeGreaterThan(0);
      }
      expect(sparks[0].querySelector('svg')?.getAttribute('class')).toContain('text-secondary');
      expect(sparks[1].querySelector('svg')?.getAttribute('class')).toContain('text-accent');
    });
  });

  describe('graficos', () => {
    it('linha de graficos com grid literal e 3 molduras de card', () => {
      const row = one('app-grouped-bar-chart').closest('.grid') as HTMLElement;
      expect(row.className).toContain('grid-cols-1');
      expect(row.className).toContain('min-[1200px]:grid-cols-[486fr_392fr]');
      expect(row.className).toContain('gap-[18px]');

      const frames = all('section');
      expect(frames).toHaveLength(3);
      for (const f of frames) {
        expect(f.className).toContain('rounded-[14px]');
        expect(f.className).toContain('border-border');
        expect(f.className).toContain('bg-surface');
        expect(f.className).toContain('min-w-0');
      }
      expect(frames[0].className).toContain('pt-[18px]');
      expect(frames[0].className).toContain('pb-[17px]');
      expect(frames[2].className).toContain('pb-[7px]');
    });

    it('titulos dos cards em nivel 2', () => {
      const titles = all('app-card-header [role="heading"]').map((h) => [
        text(h),
        h.getAttribute('aria-level'),
      ]);
      expect(titles).toEqual([
        ['Fluxo de caixa', '2'],
        ['Distribuição das despesas', '2'],
        ['Últimas transações', '2'],
      ]);
    });

    it('fluxo de caixa: select compacto e grafico de barras', () => {
      const sel = one<HTMLSelectElement>('select[aria-label="Período do gráfico"]');
      expect(Array.from(sel.options).map((o) => o.textContent?.trim())).toEqual(['Últimos 6 meses']);
      expect(sel.className).toContain('h-[32px]');

      const chart = one('app-grouped-bar-chart');
      const t = text(chart);
      for (const m of ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']) expect(t).toContain(m);
      for (const tick of ['0', `3${NBSP}mil`, `6${NBSP}mil`, `9${NBSP}mil`, `12${NBSP}mil`]) {
        expect(chart.textContent).toContain(tick);
      }
      expect(t).toContain('Depósitos');
      expect(t).toContain('Saídas');
      expect(chart.querySelector('table')).not.toBeNull();
      expect(chart.textContent).toContain(formatCurrencyBRL(6919));
    });

    it('despesas: donut com legenda, centro e acao desabilitada', () => {
      const donut = one('app-donut-chart');
      const t = donut.textContent ?? '';
      for (const p of ['66,1%', '14,1%', '11,2%', '8,5%']) expect(t).toContain(p);
      expect(t).toContain('Total gasto');
      expect(t).toContain(formatCurrencyBRL(5280));
      for (const l of ['Essencial', 'Dívidas e imprevistos', 'Estilo de vida', 'Saúde financeira']) {
        expect(t).toContain(l);
      }

      const open = one('button[aria-label="Abrir análise de despesas"]');
      expect(open.getAttribute('aria-disabled')).toBe('true');
      expect(open.getAttribute('title')).toBe('Em breve');
      expect(open.querySelector('svg')).not.toBeNull();
    });
  });

  describe('ultimas transacoes', () => {
    it('tabela com 5 linhas e valores', () => {
      const rt = one('app-recent-transactions');
      expect(rt.querySelectorAll('tbody tr')).toHaveLength(5);
      const t = rt.textContent ?? '';
      expect(t).toContain('Supermercado Central');
      expect(t).toContain('Cinema');
      expect(t).toContain(`R$${NBSP}1.200,00`);
    });

    it('"Ver todas" chama handler vazio', () => {
      const spy = vi.spyOn(component, 'onViewAllTransactions');
      const btn = button('Ver todas');
      expect(btn.type).toBe('button');
      expect(btn.className).toContain('text-secondary');
      expect(btn.querySelector('svg')).not.toBeNull();
      expect(() => btn.click()).not.toThrow();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('modal de saldo e limites', () => {
    const limitsButton = () => button('Ver limites');
    const dialog = () => root.querySelector('dialog');
    const modal = () => root.querySelector('app-balance-limits-modal');

    async function settle(): Promise<void> {
      fixture.detectChanges();
      await fixture.whenStable();
    }
    async function openModal(): Promise<void> {
      limitsButton().click();
      await settle();
    }

    const closers: Record<string, () => void> = {
      X: () => one<HTMLButtonElement>('dialog button[data-close]').click(),
      Escape: () => {
        dialog()!.dispatchEvent(new Event('cancel', { cancelable: true }));
      },
      backdrop: () => {
        dialog()!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        dialog()!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      },
    };

    // foco so e observavel em document.activeElement com o host anexado ao documento
    beforeEach(() => {
      document.body.appendChild(root);
    });
    afterEach(() => {
      document.body.removeChild(root);
    });

    it('inicia fechado, sem modal nem dialog', () => {
      expect(modal()).toBeNull();
      expect(dialog()).toBeNull();
    });

    it('"Ver limites" monta o modal com dialog aberto', async () => {
      await openModal();
      expect(modal()).not.toBeNull();
      expect(dialog()!.open).toBe(true);
      expect(text(one('dialog h2'))).toBe('Saldo e limites');
    });

    it('recebe saldo e limites do mock', async () => {
      await openModal();
      expect(all('dialog dd').map(text)).toEqual([
        `R$${NBSP}12.450,90`,
        `R$${NBSP}5.000,00`,
        `R$${NBSP}8.000,00`,
        `R$${NBSP}7.751,10`,
      ]);
    });

    for (const [name, close] of Object.entries(closers)) {
      it(`fechar via ${name} desmonta o modal e devolve o foco ao "Ver limites"`, async () => {
        await openModal();
        close();
        await settle();
        expect(modal()).toBeNull();
        expect(dialog()).toBeNull();
        expect(document.activeElement).toBe(limitsButton());
      });
    }

    it('reabre depois de fechar', async () => {
      await openModal();
      closers['X']();
      await settle();
      expect(modal()).toBeNull();
      await openModal();
      expect(modal()).not.toBeNull();
      expect(dialog()!.open).toBe(true);
    });
  });

  describe('estrutura e saneamento', () => {
    it('container raiz com gap de 22px', () => {
      const container = root.firstElementChild as HTMLElement;
      expect(container.className).toContain('flex-col');
      expect(container.className).toContain('gap-[22px]');
    });

    it('donut e tabela sem margem via class; wrappers com min-w-0', () => {
      for (const sel of ['app-donut-chart', 'app-recent-transactions', 'app-grouped-bar-chart']) {
        expect(one(sel).className).not.toMatch(/(^|\s)-?m[trblxy]?-/);
      }
      expect(one('app-recent-transactions').parentElement?.className).toContain('min-w-0');
      expect(one('app-recent-transactions').parentElement?.className).toContain('pt-[10px]');
      expect(one('app-grouped-bar-chart').parentElement?.className).toContain('min-w-0');
    });

    it('sem NaN/undefined/Infinity/[object e sem routerLink', () => {
      const html = root.innerHTML;
      for (const bad of ['NaN', 'undefined', 'Infinity', '[object']) expect(html).not.toContain(bad);
      expect(all('a[href]')).toHaveLength(0);
    });

    it('nao ha hex hardcoded em atributos style', () => {
      expect(root.innerHTML).not.toMatch(/style="[^"]*#[0-9a-f]{3,8}/i);
    });
  });
});
