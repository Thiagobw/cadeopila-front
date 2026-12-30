import { TestBed } from '@angular/core/testing';

import { Avatar } from './avatar';

describe('Avatar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Avatar] }).compileComponents();
  });

  async function render(inputs: Record<string, string>) {
    const f = TestBed.createComponent(Avatar);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    await f.whenStable();
    return (f.nativeElement as HTMLElement).querySelector('span') as HTMLElement;
  }

  it('renders explicit initials', async () => {
    const el = await render({ initials: 'AB' });
    expect(el.textContent?.trim()).toBe('AB');
  });

  it('prefers explicit initials over name', async () => {
    const el = await render({ initials: 'ZZ', name: 'Camila Martins' });
    expect(el.textContent?.trim()).toBe('ZZ');
  });

  const derived: ReadonlyArray<readonly [string, string]> = [
    ['Camila', 'C'],
    ['Camila Martins', 'CM'],
    ['camila de souza martins', 'CM'],
    ['  Camila    Martins  ', 'CM'],
    ['', ''],
    ['   ', ''],
  ];

  derived.forEach(([name, expected]) => {
    it(`derives "${expected}" from name "${name}"`, async () => {
      const el = await render({ name });
      expect(el.textContent?.trim()).toBe(expected);
    });
  });

  describe('unicode and normalization', () => {
    const hasLoneSurrogate = (t: string) =>
      /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(t);

    it('derives initials from astral characters without lone surrogates', async () => {
      const el = await render({ name: '😀 Ana' });
      const text = el.textContent?.trim() ?? '';
      expect(hasLoneSurrogate(text)).toBe(false);
      expect(text).toBe('😀A');
    });

    it('keeps accented initials', async () => {
      const el = await render({ name: 'Érica Álvares' });
      expect(el.textContent?.trim()).toBe('ÉÁ');
    });

    it('falls back to name when initials is whitespace only', async () => {
      const el = await render({ initials: '   ', name: 'Camila Martins' });
      expect(el.textContent?.trim()).toBe('CM');
    });

    it('truncates explicit initials to 2 characters', async () => {
      const el = await render({ initials: 'ABC' });
      expect(el.textContent?.trim()).toBe('AB');
    });

    it('uppercases explicit initials', async () => {
      const el = await render({ initials: 'ab' });
      expect(el.textContent?.trim()).toBe('AB');
    });

    it('truncates explicit emoji initials to 2 code points', async () => {
      const el = await render({ initials: '😀😀😀' });
      const text = el.textContent?.trim() ?? '';
      expect(hasLoneSurrogate(text)).toBe(false);
      expect(text).toBe('😀😀');
    });

    it('limits expanding uppercase (ß) to at most 2 characters', async () => {
      const el = await render({ initials: 'ß' });
      const text = el.textContent?.trim() ?? '';
      expect(Array.from(text).length).toBeLessThanOrEqual(2);
    });

    it('limits derived initials to 2 code points after uppercase', async () => {
      const el = await render({ name: 'ßeta ßigma' });
      const text = el.textContent?.trim() ?? '';
      expect(Array.from(text).length).toBeLessThanOrEqual(2);
    });
  });

  it('is aria-hidden without label', async () => {
    const el = await render({ initials: 'CM' });
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.getAttribute('role')).toBeNull();
    expect(el.getAttribute('aria-label')).toBeNull();
  });

  it('exposes role=img and aria-label with label', async () => {
    const el = await render({ initials: 'CM', label: 'Camila Martins' });
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Camila Martins');
    expect(el.getAttribute('aria-hidden')).toBeNull();
  });

  it('uses the surface-tint token and the Figma geometry', async () => {
    const el = await render({ initials: 'CM' });
    const cls = el.className.split(/\s+/);
    expect(cls).toContain('bg-surface-tint');
    expect(cls).toContain('text-secondary');
    expect(cls).toContain('rounded-full');
    expect(cls).toContain('size-[30px]');
    expect(cls).toContain('shrink-0');
    expect(cls).toContain('select-none');
  });

  it('merges a user class, letting it override defaults', async () => {
    const el = await render({ initials: 'CM', class: 'size-[40px] mr-2' });
    const cls = el.className.split(/\s+/);
    expect(cls).toContain('size-[40px]');
    expect(cls).not.toContain('size-[30px]');
    expect(cls).toContain('mr-2');
  });
});
