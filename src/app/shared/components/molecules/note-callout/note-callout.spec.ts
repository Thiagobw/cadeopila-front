import { TestBed } from '@angular/core/testing';

import { NoteCallout } from './note-callout';

describe('NoteCallout', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [NoteCallout] }).compileComponents());

  async function render(heading = 'Atenção', description = 'Esta ação não pode ser desfeita.') {
    const fixture = TestBed.createComponent(NoteCallout);
    fixture.componentRef.setInput('heading', heading);
    fixture.componentRef.setInput('description', description);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const paragraphs = Array.from(el.querySelectorAll('p')) as HTMLElement[];
    return {
      el,
      root: el.querySelector('[role="note"]') as HTMLElement | null,
      stripe: el.querySelector('span[aria-hidden="true"]') as HTMLElement | null,
      icon: el.querySelector('app-icon') as HTMLElement | null,
      svg: el.querySelector('svg') as SVGElement | null,
      headingEl: paragraphs[0],
      descEl: paragraphs[1],
    };
  }
  const cls = (e: Element) => e.className.toString().split(/\s+/);

  it('renderiza heading e description literais', async () => {
    const { headingEl, descEl } = await render('Titulo X', 'Descricao Y');
    expect(headingEl.textContent?.trim()).toBe('Titulo X');
    expect(descEl.textContent?.trim()).toBe('Descricao Y');
  });

  it('raiz tem role="note" e layout base', async () => {
    const { root } = await render();
    expect(root).not.toBeNull();
    expect(cls(root!)).toEqual(
      expect.arrayContaining(['flex', 'items-start', 'gap-[10px]', 'rounded-[9px]', 'py-[4px]', 'pl-[6px]', 'pr-[2px]']),
    );
  });

  it('stripe decorativa com w-[3px], rounded-[2px], bg-accent e aria-hidden', async () => {
    const { stripe } = await render();
    expect(stripe).not.toBeNull();
    expect(cls(stripe!)).toEqual(
      expect.arrayContaining(['w-[3px]', 'rounded-[2px]', 'bg-accent', 'shrink-0', 'self-stretch']),
    );
    expect(stripe!.getAttribute('aria-hidden')).toBe('true');
  });

  it('icone info tamanho 16, text-secondary e aria-hidden', async () => {
    const { icon, svg } = await render();
    expect(svg!.getAttribute('width')).toBe('16');
    expect(svg!.getAttribute('height')).toBe('16');
    expect(cls(icon!)).toContain('text-secondary');
    expect(icon!.getAttribute('aria-hidden')).toBe('true');
  });

  it('heading tem font-semibold e text-text-main', async () => {
    const { headingEl } = await render();
    expect(cls(headingEl)).toEqual(
      expect.arrayContaining(['text-[13px]', 'leading-[18px]', 'font-semibold', 'text-text-main', 'wrap-anywhere']),
    );
  });

  it('description tem text-text-muted e wrap-anywhere', async () => {
    const { descEl } = await render();
    expect(cls(descEl)).toEqual(
      expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'text-text-muted', 'wrap-anywhere']),
    );
  });

  it('nao usa overflow-hidden', async () => {
    const { el } = await render();
    expect(el.outerHTML).not.toContain('overflow-hidden');
  });

  it('nao contem cor hexadecimal', async () => {
    const { el } = await render();
    expect(el.outerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });

  it('host nao recebe atributo title nativo', async () => {
    const { el } = await render('Heading');
    expect(el.getAttribute('title')).toBeNull();
  });
});
