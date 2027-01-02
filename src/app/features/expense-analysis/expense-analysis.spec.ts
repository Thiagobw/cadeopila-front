import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ExpenseAnalysis } from './expense-analysis';

const norm = (text: string | null | undefined) =>
  (text ?? '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();

describe('ExpenseAnalysis page', () => {
  let fixture: ComponentFixture<ExpenseAnalysis>;
  let el: HTMLElement;

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ExpenseAnalysis);
    await settle();
    el = fixture.nativeElement;
  }

  const q = <T extends HTMLElement = HTMLElement>(sel: string) => el.querySelector(sel) as T | null;
  const qa = <T extends HTMLElement = HTMLElement>(sel: string) =>
    Array.from(el.querySelectorAll(sel)) as T[];
  const text = (sel: string) => norm(q(sel)?.textContent);
  const section = (title: string) =>
    qa('section').find((s) => norm(s.querySelector('h2')?.textContent) === title)!;
  const button = (label: string) =>
    qa<HTMLButtonElement>('button').find((b) => norm(b.textContent) === label)!;
  const daySelect = () => q<HTMLSelectElement>('select[aria-label="Dia selecionado"]')!;
  const bar = (day: number) => el.querySelector(`g[data-day="${day}"]`)!;
  const pressedDays = () =>
    qa<HTMLElement>('g[data-day]')
      .filter((g) => g.getAttribute('aria-pressed') === 'true')
      .map((g) => g.getAttribute('data-day'));
  const totalText = () => norm(q('[data-testid="selected-total"]')?.textContent);

  async function clickBar(day: number) {
    bar(day).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle();
  }
  async function pick(select: HTMLSelectElement, value: string) {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  }

  beforeEach(render);

  it('mostra eyebrow e um unico h1', () => {
    expect(qa('h1').length).toBe(1);
    expect(text('h1')).toBe('Análise de despesas');
    expect(norm(q('app-header')!.textContent)).toContain('GESTÃO FINANCEIRA');
  });

  it('nao contem texto de demonstracao', () => {
    expect(el.textContent).not.toContain('DEMONSTRAÇÃO');
  });

  describe('KPIs', () => {
    it('Resultado do mes', () => {
      const s = section('Resultado do mês');
      expect(norm(s.textContent)).toContain('R$ 4.700,00');
      expect(norm(s.textContent)).toContain('Como é calculado');
    });

    it('Receita utilizada', () => {
      const s = norm(section('Receita utilizada').textContent);
      expect(s).toContain('52,9%');
      expect(s).toContain('Saídas');
      expect(s).toContain('R$ 5.280,00');
      expect(s).toContain('Depósitos');
      expect(s).toContain('R$ 9.980,00');
    });

    it('Despesas fixas', () => {
      const s = norm(section('Despesas fixas').textContent);
      expect(s).toContain('R$ 3.015,00');
      expect(s).toContain('57,1% das saídas aprovadas');
    });
  });

  describe('Raio-X dos gastos', () => {
    it('lista 4 grupos na ordem com valores e percentuais', () => {
      const rows = qa('app-share-row').map((r) => ({
        label: norm(r.querySelector('[data-label]')!.textContent),
        value: norm(r.querySelector('[data-value]')!.textContent),
        percent: norm(r.querySelector('[data-percent]')!.textContent),
      }));
      expect(rows).toEqual([
        { label: 'Essencial', value: 'R$ 3.491,30', percent: '66,12%' },
        { label: 'Dívidas e imprevistos', value: 'R$ 746,00', percent: '14,13%' },
        { label: 'Estilo de vida', value: 'R$ 592,70', percent: '11,23%' },
        { label: 'Saúde financeira', value: 'R$ 450,00', percent: '8,52%' },
      ]);
    });

    it('tem subtitulo e select de base de comparacao', () => {
      const s = section('Raio-X dos gastos');
      expect(norm(s.textContent)).toContain('Participação de cada grupo nas saídas do mês.');
      const sel = s.querySelector<HTMLSelectElement>('select[aria-label="Base de comparação"]')!;
      expect(sel.value).toBe('percent-of-expenses');
      expect(norm(sel.options[sel.selectedIndex].textContent)).toBe('% das saídas');
    });
  });

  describe('Onde revisar gastos', () => {
    it('ranking top 5 em lista ordenada', () => {
      const s = section('Onde revisar gastos');
      const items = Array.from(s.querySelectorAll('ol > li')).map((li) =>
        Array.from(li.querySelectorAll('span')).map((sp) => norm(sp.textContent)).join(' '),
      );
      expect(items).toEqual([
        '1 Empréstimo R$ 420,00',
        '2 Reparos R$ 326,00',
        '3 Presentes R$ 239,00',
        '4 Academia R$ 149,00',
        '5 Restaurantes R$ 146,70',
      ]);
      expect(
        Array.from(s.querySelectorAll('ol > li > div:first-child > span:first-child')).every(
          (c) => c.getAttribute('aria-hidden') === 'true',
        ),
      ).toBe(true);
    });
  });

  describe('Saidas por dia', () => {
    it('renderiza 31 dias e o cabecalho do maior gasto', () => {
      expect(qa('g[data-day]').length).toBe(31);
      const s = section('Saídas por dia');
      expect(norm(s.textContent)).toContain('Maior gasto em 06/12 · R$ 2.115,00');
      expect(q('svg[data-chart]')!.getAttribute('aria-label')).toBe('Saídas por dia em dezembro de 2026');
    });

    it('estado inicial: dia 6 selecionado em barra, select e total', () => {
      expect(pressedDays()).toEqual(['6']);
      expect(daySelect().value).toBe('6');
      expect(norm(daySelect().options[daySelect().selectedIndex].textContent)).toBe('06/12/2026');
      expect(totalText()).toBe('R$ 2.115,00');
    });

    it('select tem 13 dias + opcao vazia', () => {
      const opts = Array.from(daySelect().options);
      expect(opts.length).toBe(14);
      expect(opts[0].value).toBe('');
      expect(norm(opts[0].textContent)).toBe('Selecionar dia');
      const days = opts.slice(1).map((o) => o.value);
      expect(days).toEqual(['6', '9', '12', '14', '16', '18', '20', '21', '23', '25', '27', '29', '30']);
    });

    it('barra -> select', async () => {
      await clickBar(9);
      expect(daySelect().value).toBe('9');
      expect(totalText()).toBe('R$ 435,67');
      expect(pressedDays()).toEqual(['9']);
    });

    it('select -> barra', async () => {
      await pick(daySelect(), '12');
      expect(pressedDays()).toEqual(['12']);
      expect(totalText()).toBe('R$ 217,83');
    });

    it('toggle na barra selecionada limpa select e total', async () => {
      await clickBar(6);
      expect(pressedDays()).toEqual([]);
      expect(daySelect().value).toBe('');
      expect(totalText()).toBe('—');
    });

    it('voltar a opcao vazia limpa a selecao', async () => {
      await pick(daySelect(), '');
      expect(pressedDays()).toEqual([]);
      expect(totalText()).toBe('—');
    });

    it('dia sem saida vira opcao extra com total zero', async () => {
      await clickBar(1);
      expect(daySelect().value).toBe('1');
      const opts = Array.from(daySelect().options);
      expect(opts.length).toBe(15);
      expect(opts[1].value).toBe('1');
      expect(norm(opts[1].textContent)).toBe('01/12/2026');
      expect(totalText()).toBe('R$ 0,00');
    });
  });

  describe('acoes sem efeito e acessibilidade', () => {
    it('nenhum botao usa aria-pressed', () => {
      expect(qa('button[aria-pressed]').length).toBe(0);
      expect(button('Simular')).toBeTruthy();
      expect(q('button[aria-label="Ocultar valores"]')!.hasAttribute('aria-pressed')).toBe(false);
    });

    it('CTAs tem area minima de 24px', () => {
      for (const label of ['Simular', 'Ver aprovadas do dia', 'Como é calculado']) {
        expect(button(label).className).toContain('min-h-[24px]');
      }
    });

    it('botoes nativos sao type=button', () => {
      const buttons = qa<HTMLButtonElement>('button');
      expect(buttons.length).toBeGreaterThanOrEqual(4);
      expect(buttons.every((b) => b.getAttribute('type') === 'button')).toBe(true);
    });

    it('aria-labelledby aponta para h2 existentes e unicos', () => {
      const sections = qa('section[aria-labelledby]');
      expect(sections.length).toBe(6);
      const ids = sections.map((s) => s.getAttribute('aria-labelledby')!);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) {
        const target = el.querySelector(`#${id}`);
        expect(target?.tagName).toBe('H2');
      }
    });

    it('nao ha ids duplicados no DOM', () => {
      const ids = qa('[id]').map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe('modal "Resultado do mês"', () => {
    const trigger = () => button('Como é calculado');
    const dialog = () => q<HTMLDialogElement>('dialog');
    const modal = () => q('app-month-result-modal');

    async function openModal() {
      trigger().click();
      await settle();
    }

    const closers: Record<string, () => void> = {
      X: () => q<HTMLButtonElement>('dialog button[data-close]')!.click(),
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
      document.body.appendChild(el);
    });
    afterEach(() => {
      document.body.removeChild(el);
    });

    it('inicia fechado, sem modal nem dialog', () => {
      expect(modal()).toBeNull();
      expect(dialog()).toBeNull();
    });

    it('"Como é calculado" monta o modal com dialog aberto e os numeros da pagina', async () => {
      await openModal();
      expect(modal()).not.toBeNull();
      expect(dialog()!.open).toBe(true);
      expect(norm(q('dialog h2')!.textContent)).toBe('Resultado do mês');
      expect(qa('dialog dd').map((d) => norm(d.textContent))).toEqual([
        'R$ 9.980,00',
        'R$ 5.280,00',
        'R$ 4.700,00',
      ]);
    });

    it('o modal fica fora do container raiz e nao adiciona sections', async () => {
      await openModal();
      expect(qa('section[aria-labelledby]').length).toBe(6);
      expect(modal()!.parentElement).toBe(el);
    });

    for (const [name, close] of Object.entries(closers)) {
      it(`fechar via ${name} desmonta o modal e devolve o foco ao "Como é calculado"`, async () => {
        await openModal();
        close();
        await settle();
        expect(modal()).toBeNull();
        expect(dialog()).toBeNull();
        expect(document.activeElement).toBe(trigger());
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

    it('"Simular" continua presente', () => {
      expect(button('Simular')).toBeTruthy();
    });
  });
  describe('modal "Simular redução de gastos"', () => {
    const trigger = () => button('Simular');
    const dialog = () => q<HTMLDialogElement>('dialog');
    const modal = () => q('app-simulate-reduction-modal');
    const dds = () => qa('dialog dd').map((d) => norm(d.textContent));
    const range = () => q<HTMLInputElement>('dialog input[type="range"]')!;
    const select = () => q<HTMLSelectElement>('dialog select')!;

    async function openSimulate() {
      trigger().click();
      await settle();
    }

    const closers: Record<string, () => void> = {
      X: () => q<HTMLButtonElement>('dialog button[data-close]')!.click(),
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
      document.body.appendChild(el);
    });
    afterEach(() => {
      document.body.removeChild(el);
    });

    it('inicia fechado, sem modal nem dialog', () => {
      expect(modal()).toBeNull();
      expect(dialog()).toBeNull();
    });

    it('"Simular" monta o modal com os numeros da pagina nos valores padrao', async () => {
      await openSimulate();
      expect(modal()).not.toBeNull();
      expect(dialog()!.open).toBe(true);
      expect(norm(q('dialog h2')!.textContent)).toBe('Simular redução de gastos');
      expect(dds()).toEqual(['R$ 4.700,00', 'R$ 128,07', 'R$ 4.828,07']);
    });

    it('o modal fica fora do container raiz e nao adiciona sections', async () => {
      await openSimulate();
      expect(qa('section[aria-labelledby]').length).toBe(6);
      expect(modal()!.parentElement).toBe(el);
    });

    for (const [name, close] of Object.entries(closers)) {
      it(`fechar via ${name} desmonta o modal e devolve o foco ao "Simular"`, async () => {
        await openSimulate();
        close();
        await settle();
        expect(modal()).toBeNull();
        expect(dialog()).toBeNull();
        expect(document.activeElement).toBe(trigger());
      });
    }

    it('reabrir depois de alterar select e slider restaura "Todos os itens da lista" e 10%', async () => {
      await openSimulate();
      await pick(select(), 'Empréstimo');
      range().value = '50';
      range().dispatchEvent(new Event('input', { bubbles: true }));
      await settle();
      expect(dds()).toEqual(['R$ 4.700,00', 'R$ 210,00', 'R$ 4.910,00']);
      closers['X']();
      await settle();
      await openSimulate();
      expect(select().value).toBe('all');
      expect(range().value).toBe('10');
      expect(dds()).toEqual(['R$ 4.700,00', 'R$ 128,07', 'R$ 4.828,07']);
    });

    it('"Como é calculado" continua funcionando e os modais nao coexistem', async () => {
      await openSimulate();
      closers['X']();
      await settle();
      button('Como é calculado').click();
      await settle();
      expect(q('app-month-result-modal')).not.toBeNull();
      expect(modal()).toBeNull();
      expect(qa('dialog').length).toBe(1);
      q<HTMLButtonElement>('dialog button[data-close]')!.click();
      await settle();
      await openSimulate();
      expect(q('app-month-result-modal')).toBeNull();
      expect(qa('dialog').length).toBe(1);
    });
  });
});
