import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { ReportFormat } from '../../reports.models';
import { ReportFormatSelector } from './report-format-selector';

@Component({
  imports: [ReportFormatSelector],
  template: `<app-report-format-selector [(format)]="fmt" />`,
})
class Host {
  readonly fmt = signal<ReportFormat>('pdf');
}

describe('ReportFormatSelector', () => {
  let fixture: ComponentFixture<ReportFormatSelector>;
  let el: HTMLElement;

  const q = <T extends Element = HTMLElement>(sel: string) => el.querySelector<T>(sel);
  const qa = <T extends Element = HTMLElement>(sel: string) => Array.from(el.querySelectorAll<T>(sel));
  const radios = () => qa<HTMLInputElement>('input[type="radio"]');
  const labels = () => qa<HTMLLabelElement>('label');

  async function render() {
    fixture = TestBed.createComponent(ReportFormatSelector);
    await fixture.whenStable();
    el = fixture.nativeElement;
  }

  async function pick(index: number) {
    const radio = radios()[index];
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
  }

  it('renders three native radios sharing the default name', async () => {
    await render();
    expect(radios().length).toBe(3);
    expect(radios().every((r) => r.name === 'report-format')).toBe(true);
  });

  it('applies a custom name via input', async () => {
    await render();
    fixture.componentRef.setInput('name', 'x');
    await fixture.whenStable();
    expect(radios().every((r) => r.name === 'x')).toBe(true);
  });

  it('renders labels PDF, Excel, CSV in order', async () => {
    await render();
    expect(labels().map((l) => l.textContent?.trim())).toEqual(['PDF', 'Excel', 'CSV']);
  });

  it('defaults to pdf with matching hint', async () => {
    await render();
    expect(fixture.componentInstance.format()).toBe('pdf');
    expect(radios().map((r) => r.checked)).toEqual([true, false, false]);
    expect(q('#report-format-hint')?.textContent?.trim()).toBe(
      'Documento pronto para leitura e impressão.',
    );
  });

  it('selecting Excel updates format, checked and hint', async () => {
    await render();
    await pick(1);
    expect(fixture.componentInstance.format()).toBe('xlsx');
    expect(radios().map((r) => r.checked)).toEqual([false, true, false]);
    expect(q('#report-format-hint')?.textContent?.trim()).toBe('Planilha compatível com Excel.');
  });

  it('selecting CSV updates the hint', async () => {
    await render();
    await pick(2);
    expect(fixture.componentInstance.format()).toBe('csv');
    expect(q('#report-format-hint')?.textContent?.trim()).toBe(
      'Arquivo de texto separado por vírgulas.',
    );
  });

  it('supports two-way binding through a host', async () => {
    const hostFixture = TestBed.createComponent(Host);
    await hostFixture.whenStable();
    el = hostFixture.nativeElement;
    const radio = radios()[2];
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    await hostFixture.whenStable();
    expect(hostFixture.componentInstance.fmt()).toBe('csv');

    hostFixture.componentInstance.fmt.set('xlsx');
    await hostFixture.whenStable();
    expect(radios().map((r) => r.checked)).toEqual([false, true, false]);
  });

  it('external setInput updates checked and hint', async () => {
    await render();
    fixture.componentRef.setInput('format', 'csv');
    await fixture.whenStable();
    expect(radios().map((r) => r.checked)).toEqual([false, false, true]);
    expect(q('#report-format-hint')?.textContent?.trim()).toBe(
      'Arquivo de texto separado por vírgulas.',
    );
  });

  it('never uses aria-pressed', async () => {
    await render();
    await pick(1);
    expect(qa('[aria-pressed]').length).toBe(0);
  });

  it('wraps options in a fieldset with legend and described-by hint', async () => {
    await render();
    const fieldset = q('fieldset')!;
    expect(fieldset.querySelector('legend')?.textContent?.trim()).toBe('Formato do arquivo');
    const describedBy = fieldset.getAttribute('aria-describedby');
    expect(describedBy).toBe('report-format-hint');
    expect(el.querySelector(`#${describedBy}`)).not.toBeNull();
    expect(fieldset.querySelectorAll('input[type="radio"]').length).toBe(3);
  });

  it('spaces legend from the grid with legend margin (legend is not a flex item)', async () => {
    await render();
    expect(q('legend')!.classList.contains('mb-[7px]')).toBe(true);
    expect(q('fieldset')!.classList.contains('gap-[7px]')).toBe(false);
  });

  it('styles the selected label differently from the others', async () => {
    await render();
    await pick(1);
    const [pdf, excel, csv] = labels();
    for (const c of ['border-secondary', 'bg-surface-tint', 'font-semibold']) {
      expect(excel.classList.contains(c)).toBe(true);
      expect(pdf.classList.contains(c)).toBe(false);
    }
    for (const l of [pdf, csv]) {
      expect(l.classList.contains('border-border')).toBe(true);
      expect(l.classList.contains('bg-surface')).toBe(true);
    }
    expect(excel.classList.contains('border-border')).toBe(false);
  });

  it('has no overflow-hidden anywhere', async () => {
    await render();
    expect(qa('.overflow-hidden').length).toBe(0);
  });

  it('hides radios visually with sr-only and labels are pointer 38px', async () => {
    await render();
    expect(radios().every((r) => r.classList.contains('sr-only'))).toBe(true);
    for (const l of labels()) {
      expect(l.classList.contains('cursor-pointer')).toBe(true);
      expect(l.classList.contains('h-[38px]')).toBe(true);
      expect(l.classList.contains('has-[:focus-visible]:outline-focus')).toBe(true);
    }
  });

  it('lays out a three-column grid with 10px gap', async () => {
    await render();
    const grid = q('fieldset > div')!;
    expect(grid.classList.contains('grid-cols-3')).toBe(true);
    expect(grid.classList.contains('gap-[10px]')).toBe(true);
  });
});
