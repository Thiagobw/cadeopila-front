import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Reports } from './reports';

const EM_DASH = String.fromCharCode(0x2014);

const norm = (text: string | null | undefined) =>
  (text ?? '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

describe('Reports page', () => {
  let fixture: ComponentFixture<Reports>;
  let el: HTMLElement;

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Reports);
    await settle();
    el = fixture.nativeElement;
  }

  const q = <T extends HTMLElement = HTMLElement>(sel: string) => el.querySelector(sel) as T | null;
  const qa = <T extends HTMLElement = HTMLElement>(sel: string) =>
    Array.from(el.querySelectorAll(sel)) as T[];
  const fromInput = () => q<HTMLInputElement>('#reports-from')!;
  const toInput = () => q<HTMLInputElement>('#reports-to')!;
  const fromError = () => q('#reports-from-error');
  const toError = () => q('#reports-to-error');
  const downloadButton = () =>
    qa<HTMLButtonElement>('button').find((b) => norm(b.textContent) === 'Baixar relatório')!;
  const values = () => qa('[data-value]').map((v) => norm(v.textContent));
  const radio = (label: string) =>
    qa<HTMLInputElement>('input[type="radio"]').find(
      (r) => norm(r.closest('label')?.textContent) === label,
    )!;

  async function typeInto(
    input: HTMLInputElement,
    value: string,
    options: { caret?: number; inputType?: string } = {},
  ) {
    const inputType = options.inputType ?? 'insertText';
    input.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, inputType }));
    input.value = value;
    const caret = options.caret ?? value.length;
    input.setSelectionRange(caret, caret);
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType }));
    await settle();
  }
  async function blur(input: HTMLInputElement) {
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await settle();
  }
  async function pick(select: HTMLSelectElement, value: string) {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  }

  beforeEach(render);

  describe('estado inicial', () => {
    it('mostra eyebrow e um unico h1', () => {
      expect(qa('h1').length).toBe(1);
      expect(norm(q('h1')!.textContent)).toBe('Relatórios');
      expect(norm(q('app-header')!.textContent)).toContain('GESTÃO FINANCEIRA');
    });

    it('seletor de mes com dezembro de 2026 e sem botao de olho', () => {
      const select = q<HTMLSelectElement>('select[aria-label="Mês de referência"]')!;
      expect(select.value).toBe('2026-12');
      expect(norm(select.selectedOptions[0].textContent)).toBe('Dezembro de 2026');
      expect(q('button[aria-label="Ocultar valores"]')).toBeNull();
    });

    it('nao contem texto de demonstracao', () => {
      expect(el.textContent).not.toContain('DEMONSTRAÇÃO');
    });

    it('De e Ate vem preenchidos com o mes inteiro', () => {
      expect(fromInput().value).toBe('01/12/2026');
      expect(toInput().value).toBe('31/12/2026');
    });

    it('resumo mostra 17 aprovadas e 1 rejeitada', () => {
      expect(values()).toEqual(['17', '1']);
    });

    it('formato PDF marcado com a dica exata', () => {
      expect(radio('PDF').checked).toBe(true);
      expect(norm(q('#report-format-hint')!.textContent)).toBe(
        'Documento pronto para leitura e impressão.',
      );
    });

    it('botao Baixar relatorio habilitado, type=button e sem aria-pressed', () => {
      expect(downloadButton().disabled).toBe(false);
      expect(downloadButton().getAttribute('type')).toBe('button');
      expect(qa('[aria-pressed]').length).toBe(0);
    });

    it('sem mensagens de erro e sem aria-invalid', () => {
      expect(fromError()).toBeNull();
      expect(toError()).toBeNull();
      expect(qa('[aria-invalid="true"]').length).toBe(0);
      expect(qa('[aria-describedby="reports-from-error"], [aria-describedby="reports-to-error"]').length).toBe(0);
    });
  });

  describe('estrutura', () => {
    it('grid com colunas 655fr/223fr e gap 18', () => {
      const grid = q('div.grid-cols-\\[655fr_223fr\\]')!;
      expect(grid).not.toBeNull();
      expect(grid.classList.contains('gap-[18px]')).toBe(true);
    });

    it('card principal tem duas divisorias marinho', () => {
      const card = q('section[aria-labelledby="reports-export-title"]')!;
      expect(card.querySelectorAll('div.h-px.bg-surface-dark[aria-hidden="true"]').length).toBe(2);
    });

    it('sections apontam para h2 existentes', () => {
      const sections = qa('[aria-labelledby]');
      expect(sections.length).toBe(3);
      for (const s of sections) {
        const h = el.querySelector(`#${s.getAttribute('aria-labelledby')}`);
        expect(h?.tagName).toBe('H2');
      }
    });

    it('ids unicos no DOM', () => {
      const ids = qa('[id]').map((n) => n.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of [
        'report-format-hint',
        'report-content-summary-title',
        'report-privacy-notice-title',
        'reports-export-title',
        'reports-from',
        'reports-to',
      ]) {
        expect(ids).toContain(id);
      }
    });

    it('textos dos cards', () => {
      expect(norm(q('#reports-export-title')!.textContent)).toBe('Exportar transações');
      expect(norm(el.textContent)).toContain('CONTEÚDO DO RELATÓRIO');
      expect(norm(el.textContent)).toContain('Privacidade');
    });

    it('sem text-danger', () => {
      expect(qa('.text-danger').length).toBe(0);
    });
  });

  describe('formato', () => {
    it('trocar para Excel e CSV atualiza a dica e mantem o restante', async () => {
      radio('Excel').click();
      await settle();
      expect(radio('Excel').checked).toBe(true);
      expect(norm(q('#report-format-hint')!.textContent)).toBe('Planilha compatível com Excel.');
      radio('CSV').click();
      await settle();
      expect(norm(q('#report-format-hint')!.textContent)).toBe(
        'Arquivo de texto separado por vírgulas.',
      );
      expect(fromInput().value).toBe('01/12/2026');
      expect(values()).toEqual(['17', '1']);
    });
  });

  describe('mascara de datas', () => {
    it('mascara incremental em De e Ate', async () => {
      for (const get of [fromInput, toInput]) {
        await typeInto(get(), '');
        await typeInto(get(), '3', { caret: 1 });
        await typeInto(get(), '301', { caret: 3 });
        expect(get().value).toBe('30/1');
        await typeInto(get(), '30/122026');
        expect(get().value).toBe('30/12/2026');
      }
    });

    it('Backspace sobre "/" remove o digito anterior em ambos os campos', async () => {
      for (const get of [fromInput, toInput]) {
        await typeInto(get(), '3012');
        expect(get().value).toBe('30/12');
        await typeInto(get(), '3012', { caret: 2, inputType: 'deleteContentBackward' });
        expect(get().value).toBe('31/2');
        expect(get().selectionStart).toBe(1);
      }
    });

    it('Delete sobre "/" remove o digito seguinte em ambos os campos', async () => {
      for (const get of [fromInput, toInput]) {
        await typeInto(get(), '3012');
        await typeInto(get(), '3012', { caret: 2, inputType: 'deleteContentForward' });
        expect(get().value).toBe('30/2');
        expect(get().selectionStart).toBe(2);
      }
    });
  });

  describe('erros e totais', () => {
    it('data completa invalida mostra erro, aria, botao desabilitado e totais indisponiveis', async () => {
      await typeInto(fromInput(), '31022026');
      expect(fromInput().value).toBe('31/02/2026');
      const msg = fromError()!;
      expect(norm(msg.textContent)).toBe('Data inválida');
      expect(msg.classList.contains('text-negative')).toBe(true);
      expect(msg.classList.contains('text-danger')).toBe(false);
      expect(fromInput().getAttribute('aria-invalid')).toBe('true');
      expect(fromInput().getAttribute('aria-describedby')).toBe('reports-from-error');
      expect(toInput().getAttribute('aria-invalid')).toBeNull();
      expect(downloadButton().disabled).toBe(true);
      expect(values()).toEqual([EM_DASH + 'Indisponível', EM_DASH + 'Indisponível']);
      expect(qa('[data-value] [aria-hidden="true"]').map((n) => n.textContent)).toEqual([
        EM_DASH,
        EM_DASH,
      ]);
      expect(qa('[data-value] .sr-only').map((n) => n.textContent)).toEqual([
        'Indisponível',
        'Indisponível',
      ]);
    });

    it('parcial nao mostra erro ate o focusout', async () => {
      await typeInto(fromInput(), '');
      await typeInto(fromInput(), '0', { caret: 1 });
      await typeInto(fromInput(), '01/01', { caret: 5 });
      expect(fromInput().value).toBe('01/01');
      expect(fromError()?.textContent?.trim() ?? '').toBe('');
      expect(fromInput().getAttribute('aria-invalid')).toBeNull();
      await blur(fromInput());
      expect(norm(fromError()!.textContent)).toBe('Data inválida');
      expect(fromInput().getAttribute('aria-invalid')).toBe('true');
    });

    it('De maior que Ate mostra erro sob Ate, so o Ate fica aria-invalid', async () => {
      await typeInto(fromInput(), '01012027');
      expect(norm(toError()!.textContent)).toBe('Fim antes do início');
      expect(fromError()).toBeNull();
      expect(toInput().getAttribute('aria-invalid')).toBe('true');
      expect(toInput().getAttribute('aria-describedby')).toBe('reports-to-error');
      expect(fromInput().getAttribute('aria-invalid')).toBeNull();
      expect(downloadButton().disabled).toBe(true);
      expect(values()[0]).toContain(EM_DASH);
    });

    it('campo esvaziado mostra erro apos focusout', async () => {
      await typeInto(toInput(), '', { inputType: 'deleteContentBackward' });
      expect(toError()).toBeNull();
      await blur(toInput());
      expect(norm(toError()!.textContent)).toBe('Data inválida');
      expect(downloadButton().disabled).toBe(true);
    });

    it('erros independentes em De e Ate', async () => {
      await typeInto(fromInput(), '31022026');
      await typeInto(toInput(), '32132026');
      expect(norm(fromError()!.textContent)).toBe('Data inválida');
      expect(norm(toError()!.textContent)).toBe('Data inválida');
      expect(fromInput().getAttribute('aria-invalid')).toBe('true');
      expect(toInput().getAttribute('aria-invalid')).toBe('true');
    });

    it('intervalo valido sem transacoes mostra 0 e 0 com botao habilitado', async () => {
      await typeInto(fromInput(), '01012025');
      await typeInto(toInput(), '31012025');
      expect(values()).toEqual(['0', '0']);
      expect(downloadButton().disabled).toBe(false);
      expect(qa('[aria-invalid="true"]').length).toBe(0);
    });

    it('recorte parcial conta 9 aprovadas e 0 rejeitadas', async () => {
      await typeInto(toInput(), '20122026');
      expect(values()).toEqual(['9', '0']);
    });

    it('voltar a valido limpa erros e reabilita', async () => {
      await typeInto(fromInput(), '31022026');
      expect(downloadButton().disabled).toBe(true);
      await typeInto(fromInput(), '01122026');
      expect(fromError()).toBeNull();
      expect(fromInput().getAttribute('aria-invalid')).toBeNull();
      expect(fromInput().getAttribute('aria-describedby')).toBeNull();
      expect(downloadButton().disabled).toBe(false);
      expect(values()).toEqual(['17', '1']);
    });
  });

  describe('troca de periodo', () => {
    it('restaura o mes inteiro e zera as flags de erro', async () => {
      await typeInto(fromInput(), '31022026');
      await typeInto(toInput(), '');
      await blur(toInput());
      expect(fromError()).not.toBeNull();
      await pick(q<HTMLSelectElement>('select[aria-label="Mês de referência"]')!, '2026-12');
      expect(fromInput().value).toBe('01/12/2026');
      expect(toInput().value).toBe('31/12/2026');
      expect(fromError()).toBeNull();
      expect(toError()).toBeNull();
      expect(qa('[aria-invalid="true"]').length).toBe(0);
      expect(downloadButton().disabled).toBe(false);
      expect(values()).toEqual(['17', '1']);
    });
  });

  describe('download', () => {
    it('clicar com range valido nao lanca e nada muda', async () => {
      expect(() => downloadButton().click()).not.toThrow();
      await settle();
      expect(fromInput().value).toBe('01/12/2026');
      expect(values()).toEqual(['17', '1']);
    });

    it('com range invalido o botao nativo esta disabled', async () => {
      await typeInto(fromInput(), '31022026');
      expect(downloadButton().disabled).toBe(true);
      expect(() => downloadButton().click()).not.toThrow();
    });
  });
});
