import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import type { ReportStatusCounts } from '../../reports.models';
import { ReportContentSummary } from './report-content-summary';

const EM_DASH = String.fromCharCode(0x2014);

describe('ReportContentSummary', () => {
  let fixture: ComponentFixture<ReportContentSummary>;
  let el: HTMLElement;

  const q = <T extends Element = HTMLElement>(sel: string) => el.querySelector<T>(sel);
  const qa = <T extends Element = HTMLElement>(sel: string) => Array.from(el.querySelectorAll<T>(sel));
  const values = () => qa('[data-value]');

  async function render(counts?: ReportStatusCounts | null) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ReportContentSummary);
    if (counts !== undefined) fixture.componentRef.setInput('counts', counts);
    await fixture.whenStable();
    el = fixture.nativeElement;
  }

  it('shows approved and rejected counts with tabular-nums', async () => {
    await render({ approved: 17, rejected: 1 });
    expect(values().map((v) => v.textContent?.trim())).toEqual(['17', '1']);
    expect(values().every((v) => v.classList.contains('tabular-nums'))).toBe(true);
  });

  it('shows zeros', async () => {
    await render({ approved: 0, rejected: 0 });
    expect(values().map((v) => v.textContent?.trim())).toEqual(['0', '0']);
  });

  it('shows an accessible em dash when counts is null', async () => {
    await render(null);
    for (const v of values()) {
      const dash = v.querySelector('[aria-hidden="true"]');
      expect(dash?.textContent).toBe(EM_DASH);
      expect(v.querySelector('.sr-only')?.textContent).toBe('Indisponível');
    }
    expect(values().length).toBe(2);
  });

  it('defaults to unavailable', async () => {
    await render();
    expect(values()[0].textContent).toContain(EM_DASH);
  });

  it('updates when counts changes', async () => {
    await render({ approved: 17, rejected: 1 });
    fixture.componentRef.setInput('counts', { approved: 3, rejected: 4 });
    await fixture.whenStable();
    expect(values().map((v) => v.textContent?.trim())).toEqual(['3', '4']);
  });

  it('labels the rows', async () => {
    await render({ approved: 1, rejected: 2 });
    expect(qa('[data-label]').map((l) => l.textContent?.trim())).toEqual(['Aprovadas', 'Rejeitadas']);
  });

  it('has the heading and a section labelled by it', async () => {
    await render(null);
    const section = q('section[aria-labelledby]')!;
    const h2 = el.querySelector(`#${section.getAttribute('aria-labelledby')}`)!;
    expect(h2.tagName).toBe('H2');
    expect(h2.textContent?.trim()).toBe('CONTEÚDO DO RELATÓRIO');
  });

  it('links to the statement with accessible target size and pointer', async () => {
    await render(null);
    const a = q<HTMLAnchorElement>('a[href="/transacoes"]')!;
    expect(a.textContent?.trim()).toBe('Ver no extrato');
    expect(a.classList.contains('min-h-[24px]')).toBe(true);
    expect(a.classList.contains('cursor-pointer')).toBe(true);
    expect(a.classList.contains('focus-visible:outline-focus')).toBe(true);
  });

  it('has the closing text', async () => {
    await render(null);
    expect(q('p')?.textContent?.trim()).toBe('Inclui grupo, subcategoria e motivo de rejeição.');
  });

  it('marks every icon decorative', async () => {
    await render(null);
    expect(qa('app-icon').length).toBe(2);
    expect(qa('app-icon').every((i) => i.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(qa('svg').every((s) => s.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('has a divider on each of the two rows', async () => {
    await render(null);
    expect(qa('.border-b').length).toBe(2);
  });
});
