import { ComponentFixture, TestBed } from '@angular/core/testing';

import { paginate } from '../../../../shared/utils/paginate';
import { USERS_MOCK, CURRENT_USER_ID } from '../../users.mock';
import type { UserRow } from '../../users.models';
import { buildUserRows, sortUsersByName } from '../../users.utils';
import { UsersTable } from './users-table';

const MASK = '\u2022\u2022\u2022';
const EM_DASH = '\u2014';

function pageRows(pageNumber: number): UserRow[] {
  const page = paginate(sortUsersByName(USERS_MOCK), pageNumber, 10);
  return buildUserRows(page.items, CURRENT_USER_ID, (page.currentPage - 1) * page.pageSize);
}

const P1_EXPECTED = [
  { name: 'Aline B.', email: `a${MASK}@e${MASK}`, date: '13/02/2025', initials: 'AB' },
  { name: 'Bia S.', email: `b${MASK}@e${MASK}`, date: '10/02/2025', initials: 'BS' },
  { name: 'Bianca S.', email: `b${MASK}@e${MASK}`, date: '03/02/2025', initials: 'BS' },
  { name: 'Bruno B.', email: `b${MASK}@e${MASK}`, date: '05/02/2025', initials: 'BB' },
  { name: 'Caio N.', email: `c${MASK}@e${MASK}`, date: '08/02/2025', initials: 'CN' },
  { name: 'Camila Martins', email: 'camila@example.com', date: '01/02/2025', initials: 'CM' },
  { name: 'Carla A.', email: `c${MASK}@e${MASK}`, date: '07/02/2025', initials: 'CA' },
  { name: 'Daniel R.', email: `d${MASK}@e${MASK}`, date: '06/02/2025', initials: 'DR' },
  { name: 'José S.', email: `j${MASK}@e${MASK}`, date: '09/02/2025', initials: 'JS' },
  { name: 'Julia F.', email: `j${MASK}@e${MASK}`, date: '04/02/2025', initials: 'JF' },
];

describe('UsersTable', () => {
  let fixture: ComponentFixture<UsersTable>;

  function render(rows: readonly UserRow[], extra: { caption?: string; emptyMessage?: string } = {}) {
    fixture = TestBed.createComponent(UsersTable);
    fixture.componentRef.setInput('rows', rows);
    fixture.componentRef.setInput('caption', extra.caption ?? 'Lista de usuários');
    if (extra.emptyMessage !== undefined) {
      fixture.componentRef.setInput('emptyMessage', extra.emptyMessage);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const bodyRows = (el: HTMLElement) => Array.from(el.querySelectorAll('tbody tr'));

  beforeEach(() => TestBed.configureTestingModule({ imports: [UsersTable] }));

  describe('estrutura', () => {
    it('renderiza caption sr-only com o texto do input', () => {
      const el = render(pageRows(1), { caption: 'Usuários cadastrados' });
      const caption = el.querySelector('table > caption');
      expect(caption?.textContent?.trim()).toBe('Usuários cadastrados');
      expect(caption?.classList.contains('sr-only')).toBe(true);
    });

    it('renderiza 3 th scope=col com NOME, E-MAIL e CADASTRO (este alinhado a direita)', () => {
      const el = render(pageRows(1));
      const ths = Array.from(el.querySelectorAll('thead th'));
      expect(ths.map((t) => t.textContent?.trim())).toEqual(['NOME', 'E-MAIL', 'CADASTRO']);
      ths.forEach((t) => expect(t.getAttribute('scope')).toBe('col'));
      expect(ths[0].classList.contains('text-left')).toBe(true);
      expect(ths[1].classList.contains('text-left')).toBe(true);
      expect(ths[2].classList.contains('text-right')).toBe(true);
      ths.forEach((t) => {
        expect(t.classList.contains('h-[32px]')).toBe(true);
        expect(t.classList.contains('border-b')).toBe(true);
        expect(t.classList.contains('border-neutral-trilho')).toBe(true);
        expect(t.classList.contains('text-text-muted')).toBe(true);
        expect(t.classList.contains('text-[10px]')).toBe(true);
      });
    });

    it('nao usa th scope=row no corpo: 1a celula de cada linha e td', () => {
      const el = render(pageRows(1));
      expect(el.querySelector('table')!.querySelector('th[scope="row"]')).toBeNull();
      expect(el.querySelector('tbody th')).toBeNull();
      const trs = bodyRows(el);
      expect(trs.length).toBe(10);
      trs.forEach((tr) => {
        expect(tr.children.length).toBe(3);
        expect(tr.children[0].tagName).toBe('TD');
      });
      expect(el.querySelectorAll('tbody tr > *').length).toBe(30);
    });

    it('linha do usuario atual: nome e botao Meu perfil dentro de td, nao de th', () => {
      const el = render(pageRows(1));
      const btn = el.querySelector('button')!;
      expect(btn.closest('td')).not.toBeNull();
      expect(btn.closest('th')).toBeNull();
      const firstCell = bodyRows(el)[5].children[0];
      expect(firstCell.tagName).toBe('TD');
      expect(firstCell.contains(btn)).toBe(true);
      expect(firstCell.querySelector('span.text-text-main')?.textContent?.trim()).toBe('Camila Martins');
    });

    it('colgroup tem 3 cols em 40/41/19%', () => {
      const el = render(pageRows(1));
      const cols = Array.from(el.querySelectorAll('table > colgroup > col'));
      expect(cols.length).toBe(3);
      expect(cols[0].classList.contains('w-[40%]')).toBe(true);
      expect(cols[1].classList.contains('w-[41%]')).toBe(true);
      expect(cols[2].classList.contains('w-[19%]')).toBe(true);
    });

    it('tabela fluida: sem largura fixa, sem overflow-hidden, sem min-width', () => {
      const el = render(pageRows(1));
      const html = el.outerHTML;
      expect(html).not.toContain('min-w-[');
      expect(html).not.toContain('w-[856px]');
      expect(html).not.toContain('w-[836px]');
      expect(html).not.toContain('overflow-hidden');
      expect(html).not.toContain('overflow-x');
      const table = el.querySelector('table')!;
      expect(table.classList.contains('w-full')).toBe(true);
      expect(table.classList.contains('table-fixed')).toBe(true);
      expect(table.classList.contains('border-collapse')).toBe(true);
    });

    it('nao contem headings nem hex', () => {
      const el = render(pageRows(1));
      expect(el.querySelector('h1,h2,h3,h4,h5,h6')).toBeNull();
      expect(/#[0-9a-fA-F]{3,8}/.test(el.outerHTML)).toBe(false);
    });
  });

  describe('pagina 1', () => {
    it('renderiza 10 linhas na ordem e valores do Figma', () => {
      const el = render(pageRows(1));
      const trs = bodyRows(el);
      expect(trs.length).toBe(10);
      trs.forEach((tr, i) => {
        const exp = P1_EXPECTED[i];
        const tds = tr.querySelectorAll('td');
        expect(tds.length).toBe(3);
        expect(tds[0].querySelector('span.text-text-main')?.textContent?.trim()).toBe(exp.name);
        expect(tds[0].querySelector('app-avatar span')?.textContent?.trim()).toBe(exp.initials);
        expect(tds[1].textContent?.trim()).toBe(exp.email);
        expect(tds[2].textContent?.trim()).toBe(exp.date);
      });
    });

    it('Camila (indice 5) mostra e-mail completo', () => {
      const el = render(pageRows(1));
      expect(bodyRows(el)[5].querySelectorAll('td')[1].textContent?.trim()).toBe('camila@example.com');
    });

    it('todas as celulas (incluindo a ultima linha) tem divisoria border-b border-neutral-trilho e h-[45px]', () => {
      const el = render(pageRows(1));
      const cells = el.querySelectorAll('tbody td');
      expect(cells.length).toBe(30);
      cells.forEach((c) => {
        expect(c.classList.contains('border-b')).toBe(true);
        expect(c.classList.contains('border-neutral-trilho')).toBe(true);
        expect(c.classList.contains('h-[45px]')).toBe(true);
        expect(c.classList.contains('p-0')).toBe(true);
        expect(c.classList.contains('align-middle')).toBe(true);
      });
    });

    it('nome e e-mail tem wrap-anywhere; datas nao usam <time>', () => {
      const el = render(pageRows(1));
      const tr = bodyRows(el)[0];
      expect(tr.querySelector('td span.text-text-main')!.classList.contains('wrap-anywhere')).toBe(true);
      expect(tr.querySelectorAll('td')[1].classList.contains('wrap-anywhere')).toBe(true);
      expect(tr.querySelectorAll('td')[2].classList.contains('text-right')).toBe(true);
      expect(el.querySelector('time')).toBeNull();
    });
  });

  describe('pagina 2', () => {
    it('renderiza 3 linhas com traco aria-hidden e "Não informado" sr-only', () => {
      const el = render(pageRows(2));
      const trs = bodyRows(el);
      expect(trs.length).toBe(3);
      trs.forEach((tr) => {
        const dateCell = tr.querySelectorAll('td')[2];
        const dash = dateCell.querySelector('span[aria-hidden="true"]')!;
        expect(dash.textContent).toBe(EM_DASH);
        const sr = dateCell.querySelector('span.sr-only')!;
        expect(sr.textContent?.trim()).toBe('Não informado');
      });
    });

    it('nao ha botao Meu perfil', () => {
      const el = render(pageRows(2));
      expect(el.querySelectorAll('button').length).toBe(0);
    });
  });

  describe('avatar', () => {
    it('aplica tons por linha no DOM real, confirmando overrides do twMerge', () => {
      const el = render(pageRows(1));
      const spans = Array.from(el.querySelectorAll<HTMLElement>('tbody app-avatar span'));
      const tint = spans[0];
      const neutral = spans[1];
      const self = spans[5];

      expect(tint.classList.contains('bg-surface-tint')).toBe(true);
      expect(neutral.classList.contains('bg-background')).toBe(true);
      expect(neutral.classList.contains('bg-surface-tint')).toBe(false);
      expect(self.classList.contains('bg-surface-dark')).toBe(true);
      expect(self.classList.contains('text-surface')).toBe(true);
      expect(self.classList.contains('text-secondary')).toBe(false);
      expect(tint.classList.contains('text-secondary')).toBe(true);

      for (const s of [tint, neutral, self]) {
        expect(s.classList.contains('size-[28px]')).toBe(true);
        expect(s.classList.contains('size-[30px]')).toBe(false);
        expect(s.classList.contains('text-[11px]')).toBe(true);
        expect(s.getAttribute('aria-hidden')).toBe('true');
      }
    });
  });

  describe('botao Meu perfil', () => {
    it('existe so na linha do usuario atual, com a11y e focus ring', () => {
      const el = render(pageRows(1));
      const buttons = el.querySelectorAll('button');
      expect(buttons.length).toBe(1);
      const btn = buttons[0];
      expect(bodyRows(el)[5].contains(btn)).toBe(true);
      expect(btn.getAttribute('type')).toBe('button');
      expect(btn.hasAttribute('aria-pressed')).toBe(false);
      expect(btn.textContent?.trim()).toBe('Meu perfil');
      for (const c of [
        'min-h-[24px]',
        'cursor-pointer',
        'text-secondary',
        'focus-visible:outline-2',
        'focus-visible:outline-offset-2',
        'focus-visible:outline-focus',
      ]) {
        expect([c, btn.classList.contains(c)]).toEqual([c, true]);
      }
    });

    it('icone arrow-right-thin decorativo com tamanho 12.3', () => {
      const el = render(pageRows(1));
      const svg = el.querySelector('button svg')!;
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('width')).toBe('12.3');
      expect(svg.getAttribute('height')).toBe('12.3');
    });

    it('clique emite profileClick com a UserRow correta', () => {
      const rows = pageRows(1);
      const el = render(rows);
      const emitted: UserRow[] = [];
      fixture.componentInstance.profileClick.subscribe((r) => emitted.push(r));
      el.querySelector('button')!.click();
      expect(emitted.length).toBe(1);
      expect(emitted[0]).toBe(rows[5]);
      expect(emitted[0].id).toBe(CURRENT_USER_ID);
    });
  });

  describe('estado vazio', () => {
    it('sem rows: sem table, com mensagem padrao em region rotulada', () => {
      const el = render([], { caption: 'Usuários' });
      expect(el.querySelector('table')).toBeNull();
      const p = el.querySelector('p[role="region"]')!;
      expect(p.getAttribute('aria-label')).toBe('Usuários');
      expect(p.textContent?.trim()).toBe('Nenhum usuário encontrado.');
    });

    it('mensagem customizada', () => {
      const el = render([], { emptyMessage: 'Sem resultados.' });
      expect(el.querySelector('p[role="region"]')?.textContent?.trim()).toBe('Sem resultados.');
    });
  });

  describe('track por id', () => {
    it('mantem os nos das linhas ao trocar a lista com mesmos ids', () => {
      const rows = pageRows(1);
      const el = render(rows);
      const before = bodyRows(el);
      fixture.componentRef.setInput('rows', [...rows]);
      fixture.detectChanges();
      const after = bodyRows(el);
      after.forEach((tr, i) => expect(tr).toBe(before[i]));
    });
  });
});
