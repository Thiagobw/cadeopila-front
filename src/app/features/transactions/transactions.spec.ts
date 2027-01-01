import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { Transactions } from './transactions';

const EN_DASH = '\u2013';
const norm = (text: string | null | undefined) =>
  (text ?? '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();

describe('Transactions page', () => {
  let fixture: ComponentFixture<Transactions>;
  let el: HTMLElement;

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }
  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Transactions);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    el = fixture.nativeElement;
  }

  const q = <T extends HTMLElement = HTMLElement>(sel: string) => el.querySelector(sel) as T | null;
  const qa = <T extends HTMLElement = HTMLElement>(sel: string) =>
    Array.from(el.querySelectorAll(sel)) as T[];
  const range = () => norm(q('[data-testid="range"]')!.textContent);
  const rows = () => qa('app-transactions-table tbody tr');
  const summaryValues = () => qa('app-transactions-summary [data-root] > button [data-value]').map((e) => norm(e.textContent));
  const button = (text: string) =>
    qa<HTMLButtonElement>('button').find((b) => norm(b.textContent) === text)!;
  const byLabel = (label: string) => q<HTMLButtonElement>(`button[aria-label="${label}"]`)!;

  async function next() {
    byLabel('Pr\u00F3xima p\u00E1gina').click();
    await settle();
  }
  async function typeInto(input: HTMLInputElement, value: string) {
    input.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, inputType: 'insertText' }));
    input.value = value;
    input.setSelectionRange(value.length, value.length);
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
    await settle();
  }
  async function pick(select: HTMLSelectElement, value: string) {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  }
  const filterSelects = () => qa<HTMLSelectElement>('app-transactions-filters select');
  const filterInputs = () => qa<HTMLInputElement>('app-transactions-filters input');

  describe('estado inicial', () => {
    beforeEach(render);

    it('mostra o cabecalho da pagina', () => {
      expect(norm(q('app-header')!.textContent)).toContain('GEST\u00C3O FINANCEIRA');
      expect(norm(q('h1')!.textContent)).toBe('Transa\u00E7\u00F5es');
      expect(button('Nova transa\u00E7\u00E3o')).toBeTruthy();
      const month = q<HTMLSelectElement>('app-header select[aria-label="M\u00EAs de refer\u00EAncia"]')!;
      expect(month.options.length).toBe(1);
      expect(norm(month.options[0].textContent)).toBe('Dezembro de 2026');
    });

    it('renderiza o card Extrato', () => {
      expect(norm(q('h2')!.textContent)).toBe('Extrato');
    });

    it('pagina 1 de 18 itens com 10 linhas', () => {
      expect(range()).toBe(`1${EN_DASH}10 de 18`);
      expect(rows().length).toBe(10);
    });

    it('sumario recolhido mostra volume e contagens', () => {
      expect(summaryValues()).toEqual(['R$ 15.260,00', '17', '1']);
    });

    it('ultima linha usa border-border e Compra on-line aparece como Rejeitada', () => {
      const all = rows();
      expect(all[all.length - 1].classList.contains('border-border')).toBe(true);
      const rejected = all.find((r) => norm(r.textContent).includes('Compra on-line'))!;
      expect(norm(rejected.textContent)).toContain('Rejeitada');
    });

    it('nao exibe DEMONSTRACAO', () => {
      expect(el.textContent).not.toContain('DEMONSTRA\u00C7\u00C3O');
    });
  });

  describe('paginacao', () => {
    beforeEach(render);

    it('avanca para a pagina 2 com 8 linhas', async () => {
      await next();
      expect(range()).toBe(`11${EN_DASH}18 de 18`);
      expect(rows().length).toBe(8);
    });

    it('mudar um filtro na pagina 2 volta para a pagina 1', async () => {
      await next();
      await pick(filterSelects()[0], 'expense');
      expect(range().startsWith(`1${EN_DASH}`)).toBe(true);
      await pick(filterSelects()[0], 'all');
      await next();
      expect(range()).toBe(`11${EN_DASH}18 de 18`);
    });

    it('Limpar tambem reseta a pagina', async () => {
      await next();
      expect(range()).toBe(`11${EN_DASH}18 de 18`);
      button('Limpar').click();
      await settle();
      expect(range()).toBe(`1${EN_DASH}10 de 18`);
    });
  });

  describe('filtros', () => {
    beforeEach(render);

    it('status Rejeitada mostra 1 linha e sumario coerente', async () => {
      await pick(filterSelects()[1], 'rejected');
      expect(rows().length).toBe(1);
      expect(range()).toBe(`1${EN_DASH}1 de 1`);
      expect(summaryValues()[0]).toBe('R$ 0,00');
      q<HTMLButtonElement>('app-transactions-summary button[aria-expanded]')!.click();
      await settle();
      const detail = qa('app-transactions-summary [data-row]').map((r) => norm(r.textContent));
      expect(detail[0]).toContain('\u2014');
      expect(detail[1]).toContain('\u2014');
      expect(detail[2]).toContain('R$ 6.200,00');
    });

    it('De maior que Ate esvazia a tabela', async () => {
      await typeInto(filterInputs()[0], '31/12/2026');
      await typeInto(filterInputs()[1], '01/12/2026');
      expect(rows().length).toBe(0);
      expect(q('app-transactions-table table')).toBeNull();
      expect(range()).toBe('0 de 0');
    });

    it('Limpar restaura 18 itens e campos vazios', async () => {
      await pick(filterSelects()[1], 'rejected');
      button('Limpar').click();
      await settle();
      expect(range()).toBe(`1${EN_DASH}10 de 18`);
      expect(filterInputs().map((i) => i.value)).toEqual(['', '']);
    });
  });

  describe('acoes sem efeito', () => {
    beforeEach(render);

    it('botao olho e acessivel e sem aria-pressed', () => {
      const eye = byLabel('Ocultar valores');
      expect(eye.getAttribute('type')).toBe('button');
      expect(eye.hasAttribute('aria-pressed')).toBe(false);
    });

    it('botao olho usa a cor ardosia (text-secondary) e nao text-text-muted', () => {
      const eye = byLabel('Ocultar valores');
      expect(eye.classList.contains('text-secondary')).toBe(true);
      expect(eye.classList.contains('text-text-muted')).toBe(false);
    });

    it('cliques em olho, Exportar periodo e Nova transacao nao lancam nem navegam', async () => {
      const router = TestBed.inject(Router);
      const before = router.url;
      const before18 = range();
      expect(() => {
        byLabel('Ocultar valores').click();
        button('Exportar per\u00EDodo').click();
        button('Nova transa\u00E7\u00E3o').click();
      }).not.toThrow();
      await settle();
      expect(router.url).toBe(before);
      expect(range()).toBe(before18);
    });
  });
});
