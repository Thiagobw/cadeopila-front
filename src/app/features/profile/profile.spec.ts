import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Profile } from './profile';

describe('Profile', () => {
  let fixture: ComponentFixture<Profile>;
  let el: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Profile);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('renderiza o header de pagina com eyebrow e titulo', () => {
    const header = el.querySelector('app-header') as HTMLElement;
    expect(header).not.toBeNull();
    expect(header.textContent).toContain('MINHA CONTA');
    expect(header.textContent).toContain('Meu perfil');
  });

  it('renderiza tres sections rotuladas por ids existentes', () => {
    const sections = Array.from(el.querySelectorAll('section'));
    expect(sections.length).toBe(3);
    const titles = sections.map((s) => {
      const id = s.getAttribute('aria-labelledby') as string;
      const target = el.querySelector(`[id="${id}"]`);
      expect(target).not.toBeNull();
      return target?.textContent?.trim();
    });
    expect(titles).toEqual(['Dados pessoais', 'MEU CADASTRO', 'Excluir cadastro']);
  });

  it('usa grid de duas colunas (fluida + 276px)', () => {
    const grid = el.querySelector('.grid') as HTMLElement;
    expect(grid.className).toContain('grid-cols-[minmax(0,1fr)_276px]');
    expect(grid.className).toContain('gap-[18px]');
  });

  it('cartao pessoal na esquerda; cadastro e exclusao na direita', () => {
    const personal = el.querySelector('app-profile-personal-card') as HTMLElement;
    const registration = el.querySelector('app-profile-registration-card') as HTMLElement;
    const del = el.querySelector('app-profile-delete-card') as HTMLElement;
    expect(personal.parentElement).not.toBe(registration.parentElement);
    expect(registration.parentElement).toBe(del.parentElement);
    expect(personal.textContent).toContain('Dados pessoais');
  });

  it('nao contem texto de demonstracao', () => {
    expect(el.textContent).not.toContain('DEMONSTRA');
  });

  it('sem hex nem overflow-hidden no HTML renderizado', () => {
    expect(el.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(el.innerHTML).not.toContain('overflow-hidden');
  });
});
