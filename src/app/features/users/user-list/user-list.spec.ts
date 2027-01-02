import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { UserList } from './user-list';

const EM_DASH = '\u2014';
const EN_DASH = '\u2013';

const P1_NAMES = [
  'Aline B.',
  'Bia S.',
  'Bianca S.',
  'Bruno B.',
  'Caio N.',
  'Camila Martins',
  'Carla A.',
  'Daniel R.',
  'José S.',
  'Julia F.',
];

describe('UserList', () => {
  let fixture: ComponentFixture<UserList>;
  let el: HTMLElement;
  let navigate: ReturnType<typeof vi.spyOn>;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const rows = () => Array.from(el.querySelectorAll<HTMLTableRowElement>('app-users-table tbody tr'));
  const rowName = (tr: HTMLElement) => tr.querySelector('td:first-child > div > span')?.textContent?.trim();
  const byLabel = (label: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  const range = () => el.querySelector('[data-testid="range"]')?.textContent?.trim();
  const pageLabel = () => el.querySelector('[data-testid="page"]')?.textContent?.trim();
  const select = () => el.querySelector<HTMLSelectElement>('app-select select')!;
  const buttons = () => Array.from(el.querySelectorAll<HTMLButtonElement>('app-button button'));
  const buttonByText = (text: string) => buttons().find((b) => b.textContent?.includes(text))!;
  const avatarTones = () =>
    rows().map((tr) => {
      const cls = tr.querySelector('app-avatar span')!.className;
      if (cls.includes('bg-surface-dark')) return 'self';
      if (cls.includes('bg-surface-tint')) return 'tint';
      if (cls.includes('bg-background')) return 'neutral';
      return 'unknown';
    });

  async function changePageSize(value: string): Promise<void> {
    const s = select();
    s.value = value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  }

  async function goNext(): Promise<void> {
    byLabel('Próxima página').click();
    await settle();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserList],
      providers: [provideRouter([])],
    }).compileComponents();
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(UserList);
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  describe('page 1', () => {
    it('renders 10 rows in Figma order', () => {
      expect(rows().length).toBe(10);
      expect(rows().map(rowName)).toEqual(P1_NAMES);
    });

    it('shows the total badge "13"', () => {
      const badge = el.querySelector('#users-directory-title')!.parentElement!.querySelector('span');
      expect(badge?.textContent?.trim()).toBe('13');
    });

    it('shows Camila Martins in row 5 with her email and "Meu perfil"', () => {
      const tr = rows()[5];
      expect(tr.textContent).toContain('camila@example.com');
      expect(tr.textContent).toContain('Meu perfil');
      expect(el.querySelectorAll('app-users-table tbody button').length).toBe(1);
    });

    it('fills every date', () => {
      for (const tr of rows()) {
        expect(tr.querySelector('td:last-child')!.textContent).toMatch(/\d{2}\/\d{2}\/\d{4}/);
      }
    });

    it('shows range, page label and pagination state', () => {
      expect(range()).toBe(`1${EN_DASH}10 de 13`);
      expect(pageLabel()).toBe('Página 1');
      expect(byLabel('Página anterior').disabled).toBe(true);
      expect(byLabel('Próxima página').disabled).toBe(false);
    });

    it('alternates avatar tones with the current user as self', () => {
      expect(avatarTones()).toEqual([
        'tint', 'neutral', 'tint', 'neutral', 'tint', 'self', 'tint', 'neutral', 'tint', 'neutral',
      ]);
    });
  });

  describe('page 2', () => {
    beforeEach(async () => {
      await goNext();
    });

    it('renders LO/LG/PL rows', () => {
      expect(rows().map(rowName)).toEqual(['Laura O.', 'Lucas G.', 'Pedro L.']);
    });

    it('shows the em dash (aria-hidden) for dates and no "Meu perfil"', () => {
      for (const tr of rows()) {
        const dash = tr.querySelector('td:last-child [aria-hidden="true"]');
        expect(dash?.textContent).toBe(EM_DASH);
      }
      expect(el.querySelector('app-users-table tbody button')).toBeNull();
    });

    it('shows range, page label and pagination state', () => {
      expect(range()).toBe(`11${EN_DASH}13 de 13`);
      expect(pageLabel()).toBe('Página 2');
      expect(byLabel('Página anterior').disabled).toBe(false);
      expect(byLabel('Próxima página').disabled).toBe(true);
    });

    it('continues avatar tones using the global offset', () => {
      expect(avatarTones()).toEqual(['tint', 'neutral', 'tint']);
    });
  });

  describe('page size', () => {
    it('marks option 10 as selected initially', () => {
      const opts = Array.from(select().options);
      expect(opts.map((o) => o.textContent?.trim())).toEqual(['10 por página', '20 por página', '50 por página']);
      expect(select().value).toBe('10');
      expect(opts.find((o) => o.selected)?.value).toBe('10');
    });

    it('10 to 20 shows all 13 rows and disables both arrows; 20 to 10 goes back', async () => {
      await changePageSize('20');
      expect(rows().length).toBe(13);
      expect(range()).toBe(`1${EN_DASH}13 de 13`);
      expect(byLabel('Página anterior').disabled).toBe(true);
      expect(byLabel('Próxima página').disabled).toBe(true);
      expect(Array.from(select().options).find((o) => o.selected)?.value).toBe('20');

      await changePageSize('10');
      expect(rows().length).toBe(10);
    });

    it('resets to page 1 when the size changes while on page 2', async () => {
      await goNext();
      expect(pageLabel()).toBe('Página 2');
      await changePageSize('20');
      expect(pageLabel()).toBe('Página 1');
      await changePageSize('10');
      expect(rows().length).toBe(10);
      expect(range()).toBe(`1${EN_DASH}10 de 13`);
    });

    it('ignores invalid sizes', async () => {
      const s = select();
      const opt = document.createElement('option');
      opt.value = '7';
      s.appendChild(opt);
      await changePageSize('7');
      expect(rows().length).toBe(10);
    });
  });

  describe('header', () => {
    it('renders eyebrow and a single h1', () => {
      expect(el.querySelectorAll('h1').length).toBe(1);
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Usuários');
      expect(el.querySelector('app-header')?.textContent).toContain('CADASTROS');
    });

    it('renders both action buttons with decorative icons', () => {
      const importBtn = buttonByText('Importar CSV');
      const newBtn = buttonByText('Novo usuário');
      expect(importBtn).toBeTruthy();
      expect(newBtn).toBeTruthy();
      expect(importBtn.querySelector('app-icon[name="upload"], app-icon svg')).not.toBeNull();
      for (const b of [importBtn, newBtn]) {
        const icon = b.querySelector('app-icon')!;
        expect(icon.getAttribute('aria-hidden')).toBe('true');
        expect(icon.querySelector('svg')).not.toBeNull();
      }
    });

    it('applies the override classes on the rendered buttons', () => {
      const importCls = buttonByText('Importar CSV').className.split(/\s+/);
      expect(importCls).toContain('min-h-[41px]');
      expect(importCls).toContain('py-[10px]');
      expect(importCls).toContain('w-[144px]');
      expect(importCls).not.toContain('min-h-[43px]');
      expect(importCls).not.toContain('py-[11px]');

      const newCls = buttonByText('Novo usuário').className.split(/\s+/);
      expect(newCls).toContain('min-h-[41px]');
      expect(newCls).toContain('w-[142px]');
      expect(newCls).toContain('py-[11px]');
    });

    it('has no aria-pressed anywhere', () => {
      expect(el.querySelector('[aria-pressed]')).toBeNull();
    });

    it('navigates to /perfil exactly once when clicking Meu perfil on the current user row', () => {
      const profileButtons = el.querySelectorAll<HTMLButtonElement>('app-users-table tbody button');
      expect(profileButtons.length).toBe(1);
      expect(profileButtons[0].closest('tr')).toBe(rows()[5]);
      profileButtons[0].click();
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(navigate).toHaveBeenCalledWith(['/perfil']);
    });

    it('does not navigate when clicking import or new user', () => {
      buttonByText('Importar CSV').click();
      buttonByText('Novo usuário').click();
      expect(navigate).not.toHaveBeenCalled();
    });

    it('does not throw when clicking import, new user or profile', () => {
      expect(() => {
        buttonByText('Importar CSV').click();
        buttonByText('Novo usuário').click();
        el.querySelector<HTMLButtonElement>('app-users-table tbody button')!.click();
      }).not.toThrow();
    });
  });

  describe('card', () => {
    it('labels the section by the directory heading', () => {
      const section = el.querySelector('section[aria-labelledby]')!;
      const h2 = el.querySelector(`#${section.getAttribute('aria-labelledby')}`)!;
      expect(h2.tagName).toBe('H2');
      expect(h2.textContent?.trim()).toBe('Diretório de usuários');
    });

    it('shows the privacy notice with a decorative shield icon', () => {
      const p = Array.from(el.querySelectorAll('p')).find((x) =>
        x.textContent?.includes('Nomes e e-mails de outras pessoas aparecem abreviados.'),
      )!;
      expect(p).toBeTruthy();
      const icon = p.querySelector('app-icon')!;
      expect(icon.getAttribute('aria-hidden')).toBe('true');
      const svg = icon.querySelector('svg')!;
      expect(svg.getAttribute('width')).toBe('13');
    });

    it('always renders the pagination', async () => {
      expect(el.querySelector('app-pagination')).not.toBeNull();
      await changePageSize('20');
      expect(el.querySelector('app-pagination')).not.toBeNull();
    });

    it('uses no overflow-hidden and no hex colors', () => {
      const html = el.innerHTML;
      expect(html).not.toContain('overflow-hidden');
      expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    });

    it('labels the page-size select', () => {
      expect(select().getAttribute('aria-label')).toBe('Usuários por página');
    });
  });
});
