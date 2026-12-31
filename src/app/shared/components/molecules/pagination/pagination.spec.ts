import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Pagination } from './pagination';

@Component({
  imports: [Pagination],
  template: `
    <app-pagination
      class="mt-4"
      [totalItems]="totalItems()"
      [pageSize]="pageSize()"
      [currentPage]="currentPage()"
      [ariaLabel]="ariaLabel()"
      (pageChange)="emitted.push($event)"
    />
  `,
})
class TestHost {
  readonly totalItems = signal<number>(18);
  readonly pageSize = signal<number>(10);
  readonly currentPage = signal<number>(1);
  readonly ariaLabel = signal<string>('Paginação');
  readonly emitted: number[] = [];
}

describe('Pagination', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  const nav = () => el.querySelector('nav')!;
  const prev = () => el.querySelector('button[aria-label="Página anterior"]') as HTMLButtonElement;
  const next = () => el.querySelector('button[aria-label="Próxima página"]') as HTMLButtonElement;
  const spans = () => Array.from(nav().querySelectorAll(':scope > span, :scope > div > span'));
  const rangeText = () => nav().querySelector('[data-testid="range"]')!.textContent!.trim();
  const pageText = () => nav().querySelector('[data-testid="page"]')!.textContent!.trim();

  async function setup(total: number, page = 1, size = 10): Promise<void> {
    host.totalItems.set(total);
    host.currentPage.set(page);
    host.pageSize.set(size);
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  describe('total vazio ou inválido', () => {
    for (const total of [0, -4, NaN, Infinity, -Infinity]) {
      it(`total=${total}: "0 de 0", "Página 1", ambos disabled, clique não emite`, async () => {
        await setup(total);
        expect(rangeText()).toBe('0 de 0');
        expect(pageText()).toBe('Página 1');
        expect(prev().disabled).toBe(true);
        expect(next().disabled).toBe(true);
        prev().click();
        next().click();
        expect(host.emitted).toEqual([]);
      });
    }
  });

  describe('intervalos', () => {
    it('total 1: "1–1 de 1"', async () => {
      await setup(1);
      expect(rangeText()).toBe('1–1 de 1');
    });

    it('página única (5): "1–5 de 5", ambos disabled', async () => {
      await setup(5);
      expect(rangeText()).toBe('1–5 de 5');
      expect(prev().disabled).toBe(true);
      expect(next().disabled).toBe(true);
    });

    it('18, página 1: "1–10 de 18", anterior disabled, próxima emite 2', async () => {
      await setup(18, 1);
      expect(rangeText()).toBe('1–10 de 18');
      expect(pageText()).toBe('Página 1');
      expect(prev().disabled).toBe(true);
      expect(next().disabled).toBe(false);
      next().click();
      expect(host.emitted).toEqual([2]);
    });

    it('25, página 2: "11–20 de 25", ambas habilitadas; emite 1 e 3', async () => {
      await setup(25, 2);
      expect(rangeText()).toBe('11–20 de 25');
      expect(pageText()).toBe('Página 2');
      expect(prev().disabled).toBe(false);
      expect(next().disabled).toBe(false);
      prev().click();
      next().click();
      expect(host.emitted).toEqual([1, 3]);
    });

    it('18, página 2: "11–18 de 18", próxima disabled, anterior emite 1', async () => {
      await setup(18, 2);
      expect(rangeText()).toBe('11–18 de 18');
      expect(next().disabled).toBe(true);
      next().click();
      expect(host.emitted).toEqual([]);
      prev().click();
      expect(host.emitted).toEqual([1]);
    });

    it('total fracionário é truncado (18.9 => 18)', async () => {
      await setup(18.9);
      expect(rangeText()).toBe('1–10 de 18');
    });

    it('separador é exatamente EN DASH U+2013', async () => {
      await setup(18);
      const text = rangeText();
      expect(text.charCodeAt(1)).toBe(0x2013);
      expect(text).not.toContain('-');
    });
  });

  describe('pageSize inválido', () => {
    for (const size of [0, -5, NaN, Infinity]) {
      it(`pageSize=${size} => 10`, async () => {
        await setup(18, 1, size);
        expect(rangeText()).toBe('1–10 de 18');
      });
    }

    it('5.7 => 5', async () => {
      await setup(18, 1, 5.7);
      expect(rangeText()).toBe('1–5 de 18');
    });

    it('0.5 => 1', async () => {
      await setup(18, 1, 0.5);
      expect(rangeText()).toBe('1–1 de 18');
    });
  });

  describe('currentPage fora de faixa', () => {
    for (const page of [0, -3]) {
      it(`currentPage=${page} => clamp em 1`, async () => {
        await setup(25, page);
        expect(rangeText()).toBe('1–10 de 25');
        expect(pageText()).toBe('Página 1');
        expect(prev().disabled).toBe(true);
      });
    }

    it('99 => clamp na última página', async () => {
      await setup(25, 99);
      expect(rangeText()).toBe('21–25 de 25');
      expect(pageText()).toBe('Página 3');
      expect(next().disabled).toBe(true);
      prev().click();
      expect(host.emitted).toEqual([2]);
    });

    for (const page of [NaN, Infinity, -Infinity]) {
      it(`currentPage=${page} => 1`, async () => {
        await setup(25, page);
        expect(pageText()).toBe('Página 1');
        expect(rangeText()).toBe('1–10 de 25');
      });
    }

    it('sem NaN/Infinity/Página 0 no DOM com entradas hostis', async () => {
      await setup(NaN, NaN, NaN);
      const text = nav().textContent!;
      expect(text).not.toMatch(/NaN|Infinity|undefined|Página 0/);
    });
  });

  describe('estrutura e acessibilidade', () => {
    it('nav com aria-label padrão e customizado', async () => {
      expect(nav().getAttribute('aria-label')).toBe('Paginação');
      host.ariaLabel.set('Extrato');
      await fixture.whenStable();
      expect(nav().getAttribute('aria-label')).toBe('Extrato');
    });

    it('botões nativos type=button com aria-label', () => {
      expect(prev().getAttribute('type')).toBe('button');
      expect(next().getAttribute('type')).toBe('button');
    });

    it('ícones são aria-hidden, tamanho 13 e chevron-left', () => {
      const icons = Array.from(el.querySelectorAll('app-icon svg'));
      expect(icons.length).toBe(2);
      for (const svg of icons) {
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        expect(svg.getAttribute('width')).toBe('13');
        expect(svg.getAttribute('height')).toBe('13');
        expect(svg.getAttribute('viewBox')).toBe('0 0 13 13');
        expect(svg.querySelector('path')!.getAttribute('d')).toBe(
          'M8.125 2.70833L4.33333 6.5L8.125 10.2917',
        );
      }
    });

    it('rotate-180 apenas no wrapper da seta próxima', () => {
      const wrapPrev = prev().querySelector('span')!;
      const wrapNext = next().querySelector('span')!;
      expect(wrapPrev.classList).not.toContain('rotate-180');
      expect(wrapNext.classList).toContain('rotate-180');
      expect(wrapNext.classList).toContain('inline-flex');
      expect(wrapNext.querySelector('app-icon')).not.toBeNull();
      expect(next().querySelector('app-icon')!.classList).not.toContain('rotate-180');
    });

    it('classes literais de layout e tipografia', () => {
      expect(nav().classList).toContain('flex');
      expect(nav().classList).toContain('h-[30px]');
      expect(nav().classList).toContain('items-center');
      expect(nav().classList).toContain('justify-between');
      for (const id of ['range', 'page']) {
        const node = nav().querySelector(`[data-testid="${id}"]`)!;
        expect(node.classList).toContain('text-text-muted');
        expect(node.classList).toContain('text-[13px]');
        expect(node.classList).toContain('leading-[18px]');
        expect(node.classList).toContain('tabular-nums');
      }
      expect(spans().length).toBeGreaterThan(0);
    });

    it('botões: sem chrome, cor, opacidade disabled e foco', () => {
      for (const btn of [prev(), next()]) {
        expect(btn.classList).toContain('text-secondary');
        expect(btn.classList).toContain('p-0');
        expect(btn.classList).toContain('border-0');
        expect(btn.classList).toContain('bg-transparent');
        expect(btn.classList).toContain('disabled:opacity-[0.62]');
        expect(btn.classList).toContain('disabled:cursor-not-allowed');
        expect(btn.classList).toContain('focus-visible:outline-2');
        expect(btn.classList).toContain('focus-visible:outline-offset-2');
        expect(btn.classList).toContain('focus-visible:outline-focus');
      }
    });

    it('sem aria-live', () => {
      expect(el.querySelector('[aria-live]')).toBeNull();
    });

    it('class do consumidor aparece só no host, sem duplicar no nav', () => {
      const hostEl = el.querySelector('app-pagination')!;
      expect(hostEl.classList).toContain('mt-4');
      expect(hostEl.classList).toContain('block');
      expect(nav().classList).not.toContain('mt-4');
      expect(el.querySelectorAll('.mt-4').length).toBe(1);
    });
  });

  describe('atualização dinâmica', () => {
    it('reage a totalItems, currentPage e pageSize', async () => {
      expect(rangeText()).toBe('1–10 de 18');
      host.totalItems.set(25);
      await fixture.whenStable();
      expect(rangeText()).toBe('1–10 de 25');
      host.currentPage.set(3);
      await fixture.whenStable();
      expect(rangeText()).toBe('21–25 de 25');
      expect(next().disabled).toBe(true);
      host.pageSize.set(5);
      host.currentPage.set(2);
      await fixture.whenStable();
      expect(rangeText()).toBe('6–10 de 25');
      expect(pageText()).toBe('Página 2');
    });
  });
});

describe('Pagination (setInput direto)', () => {
  it('handler não emite em limite mesmo com botão forçado', async () => {
    await TestBed.configureTestingModule({ imports: [Pagination] }).compileComponents();
    const fixture = TestBed.createComponent(Pagination);
    const emitted: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => emitted.push(p));
    fixture.componentRef.setInput('totalItems', 18);
    fixture.componentRef.setInput('currentPage', 1);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const prevBtn = el.querySelector('button[aria-label="Página anterior"]') as HTMLButtonElement;
    prevBtn.disabled = false; // contorna o atributo: o handler deve proteger
    prevBtn.click();
    expect(emitted).toEqual([]);
    fixture.componentRef.setInput('currentPage', 2);
    await fixture.whenStable();
    const nextBtn = el.querySelector('button[aria-label="Próxima página"]') as HTMLButtonElement;
    nextBtn.disabled = false;
    nextBtn.click();
    expect(emitted).toEqual([]);
    expect(el.classList.contains('block')).toBe(true);
  });
});
