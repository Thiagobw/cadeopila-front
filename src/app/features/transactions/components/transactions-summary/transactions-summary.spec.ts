import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { formatCurrencyBRL } from '../../../../shared/utils/format';
import type { TransactionsSummary } from '../../../../shared/models/transaction';
import { TransactionsSummaryView } from './transactions-summary';

const calibrated: TransactionsSummary = {
  approvedVolume: 15260,
  approvedCount: 17,
  rejectedCount: 1,
  largestApproved: 8780,
  smallestApproved: 32.4,
  rejectedVolume: 6200,
};
const empty: TransactionsSummary = {
  approvedVolume: 0,
  approvedCount: 0,
  rejectedCount: 0,
  largestApproved: null,
  smallestApproved: null,
  rejectedVolume: 0,
};
const onlyRejected: TransactionsSummary = { ...empty, rejectedCount: 2, rejectedVolume: 540 };

const EXPLANATION =
  'O volume soma valores aprovados sem sinal. Inclui tanto os depósitos quanto as saídas que atendem aos filtros.';
const EM_DASH = String.fromCharCode(0x2014);

@Component({
  imports: [TransactionsSummaryView],
  template: `<app-transactions-summary class="mt-4" [summary]="summary" />`,
})
class Host {
  summary = calibrated;
}

describe('TransactionsSummaryView', () => {
  let fixture: ComponentFixture<TransactionsSummaryView>;
  let el: HTMLElement;

  async function render(summary: TransactionsSummary = calibrated) {
    fixture = TestBed.createComponent(TransactionsSummaryView);
    fixture.componentRef.setInput('summary', summary);
    await fixture.whenStable();
    el = fixture.nativeElement;
    return el;
  }
  async function update(summary: TransactionsSummary) {
    fixture.componentRef.setInput('summary', summary);
    await fixture.whenStable();
  }
  const q = (sel: string, root: ParentNode = el) => root.querySelector(sel) as HTMLElement | null;
  const qa = (sel: string, root: ParentNode = el) => Array.from(root.querySelectorAll(sel)) as HTMLElement[];
  const cls = (e: Element) => (e.getAttribute('class') ?? '').split(/\s+/);
  const text = (e: Element | null) => e?.textContent?.trim() ?? '';
  const button = () => q('button') as HTMLButtonElement;
  const panel = () => q('[role="region"]') as HTMLElement;
  const rows = () => qa('[data-row]', panel());
  async function click() {
    button().click();
    await fixture.whenStable();
  }

  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [TransactionsSummaryView, Host] }).compileComponents(),
  );

  describe('estado inicial recolhido', () => {
    beforeEach(() => render());

    it('botao com aria-expanded false e painel hidden', () => {
      expect(button().getAttribute('aria-expanded')).toBe('false');
      expect(button().getAttribute('type')).toBe('button');
      expect(panel().hasAttribute('hidden')).toBe(true);
    });

    it('exibe rotulos e valores da barra', () => {
      const t = text(button());
      expect(t).toContain('Volume aprovado');
      expect(t).toContain(formatCurrencyBRL(15260));
      expect(t).toContain('R$\u00A015.260,00');
      expect(t).toContain('Aprovadas');
      expect(t).toContain('17');
      expect(t).toContain('Rejeitadas');
      expect(t).toContain('1');
    });

    it('apenas um botao, sem interativos aninhados', () => {
      expect(qa('button').length).toBe(1);
      expect(qa('a, input, select, textarea, [tabindex]', button()).length).toBe(0);
    });
  });

  describe('alternancia', () => {
    beforeEach(() => render());

    it('clique expande: aria-expanded true, painel sem hidden, aria-controls aponta para o painel', async () => {
      await click();
      expect(button().getAttribute('aria-expanded')).toBe('true');
      expect(panel().hasAttribute('hidden')).toBe(false);
      const id = button().getAttribute('aria-controls')!;
      expect(id).toMatch(/^app-transactions-summary-panel-\d+$/);
      expect(panel().id).toBe(id);
      expect(document.body.contains(el) ? document.querySelector('#' + id) : el.querySelector('#' + id)).not.toBeNull();
    });

    it('aria-controls existe mesmo recolhido', () => {
      const id = button().getAttribute('aria-controls')!;
      expect(el.querySelector('#' + id)).toBe(panel());
    });

    it('painel com role region e aria-label, sem classes de display no raiz', () => {
      expect(panel().getAttribute('aria-label')).toBe('Detalhes do sumário');
      expect(cls(panel())).not.toContain('flex');
      expect(cls(panel())).not.toContain('grid');
      expect(cls(panel())).not.toContain('block');
    });

    it('texto explicativo literal exato', async () => {
      await click();
      const p = q('p', panel())!;
      expect(text(p)).toBe(EXPLANATION);
      expect(cls(p)).toEqual(expect.arrayContaining(['text-[12px]', 'leading-[18px]', 'text-text-muted']));
    });

    it('3 linhas com rotulos e valores sem sinal', async () => {
      await click();
      const r = rows();
      expect(r.length).toBe(3);
      const labels = r.map((x) => text(q('[data-label]', x)));
      expect(labels).toEqual(['Maior valor aprovado', 'Menor valor aprovado', 'Valor rejeitado']);
      const values = r.map((x) => text(q('[data-value]', x)));
      expect(values).toEqual([
        'R$\u00A08.780,00',
        'R$\u00A032,40',
        'R$\u00A06.200,00',
      ]);
      for (const v of values) {
        expect(v).not.toContain('\u2212');
        expect(v).not.toContain('+');
      }
    });

    it('chevron gira ao expandir e volta ao recolher; segundo clique recolhe', async () => {
      const wrap = () => q('app-icon', button())!.parentElement as HTMLElement;
      expect(wrap().tagName).toBe('SPAN');
      expect(cls(wrap())).toContain('inline-flex');
      expect(cls(wrap())).not.toContain('rotate-180');
      await click();
      expect(cls(wrap())).toContain('rotate-180');
      await click();
      expect(cls(wrap())).not.toContain('rotate-180');
      expect(button().getAttribute('aria-expanded')).toBe('false');
      expect(panel().hasAttribute('hidden')).toBe(true);
    });
  });

  describe('classes e medidas literais', () => {
    beforeEach(() => render());

    it('container', () => {
      const root = q('[data-root]')!;
      expect(cls(root)).toEqual(
        expect.arrayContaining(['rounded-[9px]', 'bg-background', 'flex', 'flex-col']),
      );
    });

    it('botao', () => {
      expect(cls(button())).toEqual(
        expect.arrayContaining([
          'h-[46px]', 'w-full', 'flex', 'items-center', 'gap-[10px]', 'px-[14px]', 'cursor-pointer',
          'focus-visible:outline-2', 'focus-visible:outline-offset-2', 'focus-visible:outline-focus',
        ]),
      );
    });

    it('foco nao e cortado: raiz sem overflow-hidden/clip e botao com raio e outline de foco', () => {
      const root = cls(q('[data-root]')!);
      expect(root).not.toContain('overflow-hidden');
      expect(root).not.toContain('overflow-clip');
      expect(cls(button())).toEqual(
        expect.arrayContaining([
          'rounded-[9px]', 'focus-visible:outline-2', 'focus-visible:outline-offset-2', 'focus-visible:outline-focus',
        ]),
      );
    });

    it('colunas', () => {
      const cols = qa('[data-col]', button());
      expect(cols.length).toBe(3);
      expect(cls(cols[0])).toContain('w-[328px]');
      expect(cls(cols[1])).toContain('w-[232px]');
      expect(cls(cols[2])).toEqual(expect.arrayContaining(['flex-1', 'min-w-0']));
      for (const c of cols) {
        expect(cls(c)).toEqual(
          expect.arrayContaining(['flex', 'items-center', 'gap-[8px]', 'whitespace-nowrap', 'text-[12px]', 'leading-[18px]']),
        );
        expect(cls(q('[data-label]', c)!)).toContain('text-text-muted');
        const v = q('[data-value]', c)!;
        expect(cls(v)).toEqual(expect.arrayContaining(['font-semibold', 'text-text-main', 'tabular-nums']));
      }
    });

    it('chevron size 12 e aria-hidden', () => {
      const svg = q('app-icon svg', button())!;
      expect(svg.getAttribute('width')).toBe('12');
      expect(svg.getAttribute('height')).toBe('12');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    });

    it('painel e linhas', async () => {
      await click();
      expect(cls(panel().firstElementChild!)).toEqual(expect.arrayContaining(['px-[14px]', 'pb-[5px]']));
      const r = rows();
      expect(r.length).toBe(3);
      for (const row of r) {
        expect(cls(row)).toEqual(
          expect.arrayContaining(['h-[39px]', 'border-b', 'border-border', 'flex', 'items-center', 'justify-between']),
        );
        expect(cls(q('[data-label]', row)!)).toContain('text-text-muted');
        expect(cls(q('[data-value]', row)!)).toEqual(
          expect.arrayContaining(['font-semibold', 'text-text-main', 'tabular-nums', 'whitespace-nowrap']),
        );
      }
    });

    it('host block min-w-0', () => {
      expect(cls(el)).toEqual(expect.arrayContaining(['block', 'min-w-0']));
    });
  });

  describe('estados nulos', () => {
    for (const [name, summary] of [['lista vazia', empty], ['so rejeitadas', onlyRejected]] as const) {
      describe(name, () => {
        beforeEach(async () => {
          await render(summary);
          await click();
        });

        it('maior e menor mostram travessao com sr-only', () => {
          for (const row of rows().slice(0, 2)) {
            const value = q('[data-value]', row)!;
            const dash = q('[aria-hidden="true"]', value)!;
            expect(dash.textContent!.length).toBe(1);
            expect(dash.textContent!.charCodeAt(0)).toBe(0x2014);
            expect(dash.textContent).toBe(EM_DASH);
            expect(text(q('.sr-only', value))).toBe('Indisponível');
            expect(value.textContent).not.toContain('NaN');
            expect(value.textContent).not.toContain('R$');
          }
        });

        it('volume aprovado R$ 0,00 e contagem 0', () => {
          const t = text(button());
          expect(t).toContain('R$\u00A00,00');
          const approvedCol = qa('[data-col]', button())[1];
          expect(text(q('[data-label]', approvedCol))).toBe('Aprovadas');
          expect(text(q('[data-value]', approvedCol))).toBe('0');
          expect(t).not.toContain('NaN');
        });
      });
    }

    describe('zero e valor valido, nao ausente', () => {
      const zeroCases = [
        ['largestApproved 0', { ...calibrated, largestApproved: 0 }, 0],
        ['smallestApproved 0', { ...calibrated, smallestApproved: 0 }, 1],
      ] as const;
      for (const [name, summary, idx] of zeroCases) {
        it(`${name} exibe R$ 0,00 sem travessao nem Indisponivel`, async () => {
          await render(summary);
          await click();
          const value = q('[data-value]', rows()[idx])!;
          expect(text(value)).toBe(formatCurrencyBRL(0));
          expect(text(value)).toBe('R$\u00A00,00');
          expect(value.textContent).not.toContain(EM_DASH);
          expect(q('[aria-hidden="true"]', value)).toBeNull();
          expect(q('.sr-only', value)).toBeNull();
          expect(value.textContent).not.toContain('Indisponível');
        });
      }
    });

    it('so rejeitadas exibe contagem e valor rejeitado', async () => {
      await render(onlyRejected);
      await click();
      const rejectedCol = qa('[data-col]', button())[2];
      expect(text(q('[data-label]', rejectedCol))).toBe('Rejeitadas');
      expect(text(q('[data-value]', rejectedCol))).toBe('2');
      expect(text(q('[data-value]', rows()[2]))).toBe('R$\u00A0540,00');
    });
  });

  describe('dinamico', () => {
    it('atualiza DOM ao mudar summary preservando expandido', async () => {
      await render();
      await click();
      await update({ ...calibrated, approvedCount: 20, largestApproved: 9000, rejectedVolume: 100 });
      expect(button().getAttribute('aria-expanded')).toBe('true');
      expect(text(button())).toContain('20');
      expect(text(q('[data-value]', rows()[0]))).toBe('R$\u00A09.000,00');
      expect(text(q('[data-value]', rows()[2]))).toBe('R$\u00A0100,00');
      await update(empty);
      expect(button().getAttribute('aria-expanded')).toBe('true');
      expect(q('[data-value] .sr-only', rows()[0])).not.toBeNull();
    });

    it('ids distintos entre duas instancias', async () => {
      await render();
      const a = { panel: panel().id, ctrl: button().getAttribute('aria-controls') };
      const first = el;
      await render();
      const b = { panel: panel().id, ctrl: button().getAttribute('aria-controls') };
      expect(first).not.toBe(el);
      expect(a.panel).not.toBe(b.panel);
      expect(a.ctrl).toBe(a.panel);
      expect(b.ctrl).toBe(b.panel);
    });
  });

  describe('sem input class', () => {
    it('class do consumidor aparece so no host', async () => {
      const f = TestBed.createComponent(Host);
      await f.whenStable();
      const host = f.nativeElement.querySelector('app-transactions-summary') as HTMLElement;
      expect(cls(host)).toContain('mt-4');
      expect(cls(host)).toEqual(expect.arrayContaining(['block', 'min-w-0']));
      expect(host.querySelectorAll('.mt-4').length).toBe(0);
    });

    it('host sem atributo title', async () => {
      await render();
      expect(el.hasAttribute('title')).toBe(false);
    });
  });
});
