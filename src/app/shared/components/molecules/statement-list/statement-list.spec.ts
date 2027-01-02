import { TestBed } from '@angular/core/testing';

import { StatementList, StatementRow } from './statement-list';

describe('StatementList', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [StatementList] }).compileComponents());

  const rows: StatementRow[] = [
    { label: 'Valor', value: 'R$ 1.234,56' },
    { label: 'Data', value: '12/03/2026' },
    { label: 'Categoria', value: 'Mercado' },
  ];

  async function render(value: readonly StatementRow[]) {
    const fixture = TestBed.createComponent(StatementList);
    fixture.componentRef.setInput('rows', value);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      el,
      dl: el.querySelector('dl') as HTMLElement | null,
      wrappers: Array.from(el.querySelectorAll('dl > div')) as HTMLElement[],
      dts: Array.from(el.querySelectorAll('dt')) as HTMLElement[],
      dds: Array.from(el.querySelectorAll('dd')) as HTMLElement[],
    };
  }
  const cls = (e: Element) => e.className.toString().split(/\s+/);

  it('renderiza dl com um par dt/dd por linha, na ordem', async () => {
    const { dl, dts, dds } = await render(rows);
    expect(dl).not.toBeNull();
    expect(dts.map((e) => e.textContent?.trim())).toEqual(['Valor', 'Data', 'Categoria']);
    expect(dds.map((e) => e.textContent?.trim())).toEqual(['R$ 1.234,56', '12/03/2026', 'Mercado']);
  });

  it('cada linha e um div contendo dt e dd', async () => {
    const { wrappers } = await render(rows);
    expect(wrappers.length).toBe(3);
    for (const w of wrappers) {
      expect(w.querySelectorAll(':scope > dt').length).toBe(1);
      expect(w.querySelectorAll(':scope > dd').length).toBe(1);
    }
  });

  it('dd tem tabular-nums, font-semibold, text-right e text-text-main', async () => {
    const { dds } = await render(rows);
    for (const dd of dds) {
      expect(cls(dd)).toEqual(
        expect.arrayContaining(['tabular-nums', 'font-semibold', 'text-right', 'text-text-main', 'min-w-0']),
      );
    }
  });

  it('dt tem text-text-muted e min-w-0', async () => {
    const { dts } = await render(rows);
    for (const dt of dts) expect(cls(dt)).toEqual(expect.arrayContaining(['text-text-muted', 'min-w-0']));
  });

  it('TODAS as linhas (inclusive a ultima) tem border-b e border-border', async () => {
    const { wrappers } = await render(rows);
    expect(wrappers.length).toBe(3);
    for (const w of wrappers) {
      expect(cls(w)).toEqual(
        expect.arrayContaining([
          'flex', 'items-center', 'justify-between', 'gap-4', 'border-b', 'border-border',
          'py-[10px]', 'text-[13px]', 'leading-[19px]',
        ]),
      );
    }
  });

  it('array vazio renderiza dl sem linhas nem bordas', async () => {
    const { el, dl, wrappers, dts, dds } = await render([]);
    expect(dl).not.toBeNull();
    expect(wrappers.length).toBe(0);
    expect(dts.length).toBe(0);
    expect(dds.length).toBe(0);
    expect(el.querySelector('.border-b')).toBeNull();
  });

  it('dt e dd usam wrap-anywhere', async () => {
    const { dts, dds } = await render(rows);
    for (const e of [...dts, ...dds]) expect(cls(e)).toContain('wrap-anywhere');
  });

  it('nao usa overflow-hidden', async () => {
    const { el } = await render(rows);
    expect(el.outerHTML).not.toContain('overflow-hidden');
  });

  it('nao contem cor hexadecimal', async () => {
    const { el } = await render(rows);
    expect(el.outerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });

  it('host e block min-w-0', async () => {
    const { el } = await render(rows);
    expect(cls(el)).toEqual(expect.arrayContaining(['block', 'min-w-0']));
  });
});
