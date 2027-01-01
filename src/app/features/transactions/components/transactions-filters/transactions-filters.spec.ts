import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type {
  TransactionFilters,
  TransactionStatusFilter,
  TransactionTypeFilter,
} from '../../../../shared/models/transaction';
import { TransactionsFiltersView } from './transactions-filters';

@Component({
  imports: [TransactionsFiltersView],
  template: `
    <app-transactions-filters
      [initialFrom]="initialFrom"
      [initialTo]="initialTo"
      [initialType]="initialType"
      [initialStatus]="initialStatus"
      (filtersChange)="emitted.push($event)"
    />
  `,
})
class Host {
  initialFrom = '';
  initialTo = '';
  initialType: TransactionTypeFilter = 'all';
  initialStatus: TransactionStatusFilter = 'all';
  emitted: TransactionFilters[] = [];
}

@Component({
  imports: [TransactionsFiltersView],
  template: `<app-transactions-filters /><app-transactions-filters />`,
})
class TwoHost {}

const INVALID = 'Data inv\u00E1lida';
const REVERSED = 'Fim antes do in\u00EDcio';

describe('TransactionsFiltersView', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  async function render(seed: Partial<Host> = {}) {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    Object.assign(host, seed);
    fixture.detectChanges();
    await fixture.whenStable();
    el = fixture.nativeElement;
  }
  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
  }
  const q = (sel: string) => el.querySelector(sel) as HTMLElement | null;
  const qa = (sel: string) => Array.from(el.querySelectorAll(sel)) as HTMLElement[];
  const cls = (e: Element) => (e.getAttribute('class') ?? '').split(/\s+/);
  const inputs = () => qa('input') as HTMLInputElement[];
  const fromInput = () => inputs()[0];
  const toInput = () => inputs()[1];
  const selects = () => qa('select') as HTMLSelectElement[];
  const clearButton = () => q('button') as HTMLButtonElement;
  const last = () => host.emitted[host.emitted.length - 1];
  const errorSpan = (suffix: 'from' | 'to') =>
    q(`span[id$="-${suffix}-error"]`) as HTMLElement;

  async function typeInto(
    input: HTMLInputElement,
    value: string,
    options: { caret?: number; inputType?: string } = {},
  ) {
    // Como o navegador: `beforeinput` dispara antes da mutacao do DOM.
    input.dispatchEvent(
      new InputEvent('beforeinput', { bubbles: true, inputType: options.inputType ?? 'insertText' }),
    );
    input.value = value;
    const caret = options.caret ?? value.length;
    input.setSelectionRange(caret, caret);
    input.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: options.inputType ?? 'insertText',
      }),
    );
    await settle();
  }
  async function pick(select: HTMLSelectElement, value: string) {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  }

  describe('estrutura e host', () => {
    it('host block min-w-0 sem atributo title', async () => {
      await render();
      const root = q('app-transactions-filters')!;
      expect(cls(root)).toEqual(expect.arrayContaining(['block', 'min-w-0']));
      expect(root.hasAttribute('title')).toBe(false);
    });

    it('nao expoe input class', () => {
      const probe = TestBed.createComponent(TransactionsFiltersView);
      const inputsMeta = Object.keys(probe.componentInstance);
      expect(inputsMeta).not.toContain('userClass');
      expect(inputsMeta).not.toContain('class');
    });

    it('form role=search, aria-label, novalidate e classes do Figma', async () => {
      await render();
      const form = q('form')!;
      expect(form.getAttribute('role')).toBe('search');
      expect(form.getAttribute('aria-label')).toBe('Filtros do extrato');
      expect(form.hasAttribute('novalidate')).toBe(true);
      expect(cls(form)).toEqual(expect.arrayContaining(['flex', 'items-end', 'gap-[10px]']));
    });

    it('submit nao recarrega a pagina (preventDefault)', async () => {
      await render();
      const event = new Event('submit', { bubbles: true, cancelable: true });
      q('form')!.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    });

    it('inputs de data com inputmode numeric e maxlength 10', async () => {
      await render();
      for (const input of [fromInput(), toInput()]) {
        expect(input.getAttribute('inputmode')).toBe('numeric');
        expect(input.getAttribute('maxlength')).toBe('10');
        expect(input.getAttribute('placeholder')).toBe('dd/mm/aaaa');
        expect(input.getAttribute('autocomplete')).toBe('off');
        expect(cls(input)).toContain('pr-[35px]');
      }
    });

    it('labels De e Ate ligados aos inputs', async () => {
      await render();
      const labels = qa('label');
      const de = labels.find((l) => l.textContent?.trim() === 'De')!;
      const ate = labels.find((l) => l.textContent?.trim() === 'At\u00E9')!;
      expect(de.getAttribute('for')).toBe(fromInput().id);
      expect(ate.getAttribute('for')).toBe(toInput().id);
    });

    it('icone calendar decorativo com pointer-events-none', async () => {
      await render();
      const wrappers = qa('span[aria-hidden="true"]').filter((s) =>
        s.querySelector('app-icon[name="calendar"]'),
      );
      expect(wrappers).toHaveLength(2);
      for (const wrapper of wrappers) {
        expect(cls(wrapper)).toEqual(
          expect.arrayContaining(['pointer-events-none', 'absolute', 'right-[12.7px]']),
        );
      }
    });

    it('linha do label com erro: h-4 justify-between', async () => {
      await render();
      const row = errorSpan('from').parentElement!;
      expect(cls(row)).toEqual(
        expect.arrayContaining(['flex', 'h-4', 'items-baseline', 'justify-between']),
      );
    });

    it('Limpar: classes do Figma e sempre habilitado', async () => {
      await render();
      const button = clearButton();
      expect(button.textContent?.trim()).toBe('Limpar');
      expect(button.getAttribute('type')).toBe('button');
      expect(button.hasAttribute('disabled')).toBe(false);
      expect(cls(button)).toEqual(
        expect.arrayContaining(['w-[47px]', 'h-[38px]', 'justify-end', 'shrink-0']),
      );
    });

    it('ids distintos entre duas instancias', () => {
      const two = TestBed.createComponent(TwoHost);
      two.detectChanges();
      const ids = Array.from(two.nativeElement.querySelectorAll('[id]') as NodeListOf<Element>).map(
        (e) => e.id,
      );
      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe('estado inicial e emissao', () => {
    it('padrao vazio e emite uma vez', async () => {
      await render();
      expect(fromInput().value).toBe('');
      expect(toInput().value).toBe('');
      expect(selects()[0].value).toBe('all');
      expect(selects()[1].value).toBe('all');
      expect(host.emitted).toEqual([{ type: 'all', status: 'all', from: null, to: null }]);
    });

    it('semeado emite ISO uma vez', async () => {
      await render({
        initialFrom: '01/12/2026',
        initialTo: '31/12/2026',
        initialType: 'deposit',
        initialStatus: 'rejected',
      });
      expect(fromInput().value).toBe('01/12/2026');
      expect(toInput().value).toBe('31/12/2026');
      expect(selects()[0].value).toBe('deposit');
      expect(selects()[1].value).toBe('rejected');
      expect(host.emitted).toEqual([
        { type: 'deposit', status: 'rejected', from: '2026-12-01', to: '2026-12-31' },
      ]);
    });

    it.each([
      ['1/2/2026', 'nao canonico'],
      ['31/02/2026', 'data inexistente'],
      [' 01/12/2026', 'com espaco'],
      ['01122026', 'sem barras'],
    ])('semente "%s" (%s) vira vazio', async (seed) => {
      await render({ initialFrom: seed, initialTo: seed });
      expect(fromInput().value).toBe('');
      expect(toInput().value).toBe('');
      expect(host.emitted).toEqual([{ type: 'all', status: 'all', from: null, to: null }]);
    });

    it('mudancas posteriores nos inputs de semeadura nao sobrescrevem o usuario', async () => {
      const direct = TestBed.createComponent(TransactionsFiltersView);
      direct.componentRef.setInput('initialFrom', '01/12/2026');
      direct.detectChanges();
      await direct.whenStable();
      const input = direct.nativeElement.querySelector('input') as HTMLInputElement;
      expect(input.value).toBe('01/12/2026');
      input.value = '15122026';
      input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
      direct.componentRef.setInput('initialFrom', '02/01/2027');
      direct.detectChanges();
      await direct.whenStable();
      expect(input.value).toBe('15/12/2026');
    });

    it('parcial nao emite de novo (sem duplicatas)', async () => {
      await render();
      await typeInto(fromInput(), '3');
      await typeInto(fromInput(), '30');
      await typeInto(fromInput(), '301');
      await typeInto(fromInput(), '3012');
      expect(host.emitted).toHaveLength(1);
    });

    it('data completa valida emite ISO', async () => {
      await render();
      await typeInto(fromInput(), '30122026');
      expect(host.emitted).toHaveLength(2);
      expect(last().from).toBe('2026-12-30');
    });

    it('voltar para parcial emite from null', async () => {
      await render({ initialFrom: '01/12/2026' });
      await typeInto(fromInput(), '01/12/202', { inputType: 'deleteContentBackward' });
      expect(last().from).toBeNull();
      expect(host.emitted).toHaveLength(2);
    });

    it('selecionar o mesmo valor nao duplica', async () => {
      await render();
      await pick(selects()[0], 'all');
      expect(host.emitted).toHaveLength(1);
    });
  });

  describe('mascara no campo', () => {
    it('digitacao incremental', async () => {
      await render();
      await typeInto(fromInput(), '30');
      expect(fromInput().value).toBe('30');
      await typeInto(fromInput(), '301');
      expect(fromInput().value).toBe('30/1');
    });

    it('letra e rejeitada e target.value sincroniza com o controle', async () => {
      await render();
      await typeInto(fromInput(), '30');
      await typeInto(fromInput(), '30a');
      expect(fromInput().value).toBe('30');
    });

    it('apenas letras deixam o campo vazio', async () => {
      await render();
      await typeInto(fromInput(), 'abc');
      expect(fromInput().value).toBe('');
    });

    it('colagens', async () => {
      await render();
      await typeInto(fromInput(), '30122026', { inputType: 'insertFromPaste' });
      expect(fromInput().value).toBe('30/12/2026');
      await typeInto(toInput(), '30/12/2026', { inputType: 'insertFromPaste' });
      expect(toInput().value).toBe('30/12/2026');
      await typeInto(toInput(), '30/12/2026999', { inputType: 'insertFromPaste' });
      expect(toInput().value).toBe('30/12/2026');
    });

    it('backspace no fim: "30/1" -> "30/" -> "30"', async () => {
      await render();
      await typeInto(fromInput(), '301');
      expect(fromInput().value).toBe('30/1');
      await typeInto(fromInput(), '30/', { inputType: 'deleteContentBackward' });
      expect(fromInput().value).toBe('30');
    });

    it('backspace sobre "/" no meio remove tambem o digito anterior', async () => {
      await render();
      await typeInto(fromInput(), '3012');
      expect(fromInput().value).toBe('30/12');
      // caret logo apos "/" (posicao 3); Backspace remove "/" => "3012" com caret 2.
      await typeInto(fromInput(), '3012', { caret: 2, inputType: 'deleteContentBackward' });
      expect(fromInput().value).toBe('31/2');
      expect(fromInput().selectionStart).toBe(1);
    });

    it('backspace sobre digito no meio preserva o caret', async () => {
      await render();
      await typeInto(fromInput(), '30122026');
      // remove o "2" de "12" (caret apos "1", posicao 4): "30/1/2026" => digitos 3012026.
      await typeInto(fromInput(), '30/1/2026', { caret: 4, inputType: 'deleteContentBackward' });
      expect(fromInput().value).toBe('30/12/026');
      expect(fromInput().selectionStart).toBe(4);
    });

    it('Delete sobre "/" remove tambem o digito seguinte', async () => {
      await render();
      await typeInto(fromInput(), '3012');
      expect(fromInput().value).toBe('30/12');
      // caret em 2 (antes da "/"); Delete remove "/" => "3012" com caret 2.
      await typeInto(fromInput(), '3012', { caret: 2, inputType: 'deleteContentForward' });
      expect(fromInput().value).toBe('30/2');
      expect(fromInput().selectionStart).toBe(2);
    });

    it('Delete sobre digito no meio preserva o caret', async () => {
      await render();
      await typeInto(fromInput(), '3012');
      // caret em 1; Delete remove "0" => "3/12".
      await typeInto(fromInput(), '3/12', { caret: 1, inputType: 'deleteContentForward' });
      expect(fromInput().value).toBe('31/2');
      expect(fromInput().selectionStart).toBe(1);
    });

    it('Delete no fim da string nao altera nada', async () => {
      await render();
      await typeInto(fromInput(), '3012');
      await typeInto(fromInput(), '30/12', { caret: 5, inputType: 'deleteContentForward' });
      expect(fromInput().value).toBe('30/12');
      expect(fromInput().selectionStart).toBe(5);
    });

    it('sem beforeinput previo: Backspace sobre "/" nao corrompe o valor', async () => {
      await render();
      await typeInto(fromInput(), '3012');
      const input = fromInput();
      // Apenas `input` (sem `beforeinput`): "anterior" fica obsoleto/desconhecido.
      input.value = '3012';
      input.setSelectionRange(2, 2);
      expect(() =>
        input.dispatchEvent(
          new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }),
        ),
      ).not.toThrow();
      await settle();
      expect(input.value).toBe('30/12');
      expect(last().from).toBeNull();
    });

    it('insercao no meio preserva o caret apos os digitos', async () => {
      await render();
      await typeInto(fromInput(), '3012');
      // insere "9" depois de "30/1" (caret 5 no texto "30/192").
      await typeInto(fromInput(), '30/192', { caret: 5 });
      expect(fromInput().value).toBe('30/19/2');
      expect(fromInput().selectionStart).toBe(5);
    });

    it('digitar o terceiro digito empurra o caret para depois da barra', async () => {
      await render();
      await typeInto(fromInput(), '301');
      expect(fromInput().selectionStart).toBe(4);
    });
  });

  describe('erros', () => {
    it('parcial nunca mostra erro', async () => {
      await render();
      await typeInto(fromInput(), '31022');
      expect(errorSpan('from').textContent?.trim()).toBe('');
      expect(fromInput().hasAttribute('aria-invalid')).toBe(false);
      expect(fromInput().hasAttribute('aria-describedby')).toBe(false);
    });

    it('De invalida: mensagem, aria-invalid, aria-describedby e from null', async () => {
      await render();
      await typeInto(fromInput(), '31022026');
      expect(errorSpan('from').textContent?.trim()).toBe(INVALID);
      expect(errorSpan('from').parentElement!.getAttribute('aria-live') ??
        errorSpan('from').getAttribute('aria-live')).toBe('polite');
      expect(fromInput().getAttribute('aria-invalid')).toBe('true');
      expect(fromInput().getAttribute('aria-describedby')).toBe(errorSpan('from').id);
      expect(last().from).toBeNull();
    });

    it('Ate invalida mostra a mensagem no Ate', async () => {
      await render();
      await typeInto(toInput(), '31022026');
      expect(errorSpan('to').textContent?.trim()).toBe(INVALID);
      expect(toInput().getAttribute('aria-invalid')).toBe('true');
      expect(toInput().getAttribute('aria-describedby')).toBe(errorSpan('to').id);
      expect(last().to).toBeNull();
    });

    it('De maior que Ate: erro no Ate e emite ambas ISO', async () => {
      await render();
      await typeInto(fromInput(), '31122026');
      await typeInto(toInput(), '01122026');
      expect(errorSpan('to').textContent?.trim()).toBe(REVERSED);
      expect(errorSpan('from').textContent?.trim()).toBe('');
      expect(toInput().getAttribute('aria-invalid')).toBe('true');
      expect(last()).toEqual({ type: 'all', status: 'all', from: '2026-12-31', to: '2026-12-01' });
    });

    it('precedencia: Data invalida sobre intervalo invertido', async () => {
      await render({ initialFrom: '31/12/2026', initialTo: '01/12/2026' });
      expect(errorSpan('to').textContent?.trim()).toBe(REVERSED);
      await typeInto(toInput(), '31022026');
      expect(errorSpan('to').textContent?.trim()).toBe(INVALID);
    });

    it('mensagens de erro usam text-negative e nao text-danger', async () => {
      await render();
      await typeInto(fromInput(), '31022026');
      await typeInto(toInput(), '31022026');
      for (const suffix of ['from', 'to'] as const) {
        const span = errorSpan(suffix);
        expect(span.textContent?.trim()).toBe(INVALID);
        expect(cls(span)).toContain('text-negative');
        expect(cls(span)).not.toContain('text-danger');
      }
    });

    it('erro some ao corrigir', async () => {
      await render({ initialFrom: '31/12/2026', initialTo: '01/12/2026' });
      await typeInto(toInput(), '31122026');
      expect(errorSpan('to').textContent?.trim()).toBe('');
      expect(toInput().hasAttribute('aria-invalid')).toBe(false);
      expect(toInput().hasAttribute('aria-describedby')).toBe(false);
    });
  });

  describe('selects', () => {
    it('opcoes e labels exatos', async () => {
      await render();
      const labelsOf = (select: HTMLSelectElement) =>
        Array.from(select.options)
          .filter((o) => o.value !== '')
          .map((o) => [o.value, o.textContent?.trim()]);
      expect(labelsOf(selects()[0])).toEqual([
        ['all', 'Todos os tipos'],
        ['deposit', 'Dep\u00F3sitos'],
        ['expense', 'Sa\u00EDdas'],
      ]);
      expect(labelsOf(selects()[1])).toEqual([
        ['all', 'Todos os status'],
        ['approved', 'Aprovada'],
        ['rejected', 'Rejeitada'],
      ]);
      const labelTexts = qa('label').map((l) => l.textContent?.trim());
      expect(labelTexts).toEqual(expect.arrayContaining(['Tipo', 'Status']));
    });

    it('Tipo emite o valor escolhido', async () => {
      await render();
      await pick(selects()[0], 'expense');
      expect(last()).toEqual({ type: 'expense', status: 'all', from: null, to: null });
    });

    it('Status emite o valor escolhido', async () => {
      await render();
      await pick(selects()[1], 'approved');
      expect(last()).toEqual({ type: 'all', status: 'approved', from: null, to: null });
    });
  });

  describe('valores desconhecidos nos selects', () => {
    it('Tipo desconhecido emite all', async () => {
      await render();
      await pick(selects()[0], 'expense');
      expect(last().type).toBe('expense');
      await pick(selects()[0], 'xyz');
      expect(last().type).toBe('all');
    });

    it('Status desconhecido emite all', async () => {
      await render();
      await pick(selects()[1], 'approved');
      expect(last().status).toBe('approved');
      await pick(selects()[1], 'xyz');
      expect(last().status).toBe('all');
    });
  });

  describe('Limpar', () => {
    it('reseta os 4 campos, apaga erros e emite estado limpo', async () => {
      await render({
        initialFrom: '01/12/2026',
        initialTo: '31/12/2026',
        initialType: 'deposit',
        initialStatus: 'approved',
      });
      await typeInto(toInput(), '31022026');
      expect(errorSpan('to').textContent?.trim()).toBe(INVALID);

      clearButton().focus();
      clearButton().click();
      await settle();

      expect(fromInput().value).toBe('');
      expect(toInput().value).toBe('');
      expect(selects()[0].value).toBe('all');
      expect(selects()[1].value).toBe('all');
      expect(errorSpan('to').textContent?.trim()).toBe('');
      expect(toInput().hasAttribute('aria-invalid')).toBe(false);
      expect(last()).toEqual({ type: 'all', status: 'all', from: null, to: null });
      expect(document.activeElement).toBe(clearButton());
      expect(clearButton().hasAttribute('disabled')).toBe(false);
    });

    it('com estado ja limpo nao emite de novo', async () => {
      await render();
      clearButton().click();
      await settle();
      expect(host.emitted).toHaveLength(1);
    });
  });
});
