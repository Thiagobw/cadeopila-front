import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PROFILE_MOCK } from '../../profile.mock';
import { ProfilePersonalCard } from './profile-personal-card';

describe('ProfilePersonalCard', () => {
  let fixture: ComponentFixture<ProfilePersonalCard>;
  let el: HTMLElement;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const q = <T extends Element = HTMLElement>(sel: string) => el.querySelector(sel) as T;
  const nameInput = () => q<HTMLInputElement>('#profile-name--input');
  const emailInput = () => q<HTMLInputElement>('#profile-email--input');
  const newInput = () => q<HTMLInputElement>('#profile-password-new--input');
  const confirmInput = () => q<HTMLInputElement>('#profile-password-confirm--input');
  const form = () => q<HTMLFormElement>('form');
  const buttons = () => Array.from(el.querySelectorAll('button'));
  const byText = (t: string) => buttons().find((b) => b.textContent?.includes(t)) as HTMLButtonElement;
  const expandBtn = () => q<HTMLButtonElement>('button[aria-controls]');

  async function type(input: HTMLInputElement, value: string, blur = true): Promise<void> {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    if (blur) input.dispatchEvent(new Event('blur'));
    await settle();
  }

  async function expand(): Promise<void> {
    expandBtn().click();
    await settle();
  }

  async function submit(): Promise<void> {
    form().dispatchEvent(new Event('submit'));
    await settle();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProfilePersonalCard);
    fixture.componentRef.setInput('profile', PROFILE_MOCK);
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  it('section rotulada por "Dados pessoais" e aviso estatico literal', () => {
    const section = q('section');
    const id = section.getAttribute('aria-labelledby');
    expect(id).toBe('profile-personal-title');
    expect(q(`[id="${id}"]`).textContent?.trim()).toBe('Dados pessoais');
    expect(el.textContent).toContain('Ao mudar seu e-mail ou senha, você precisará entrar novamente.');
  });

  it('valores iniciais vem do perfil, com autocomplete correto', () => {
    expect(nameInput().value).toBe('Camila Martins');
    expect(emailInput().value).toBe('camila@example.com');
    expect(nameInput().getAttribute('autocomplete')).toBe('name');
    expect(emailInput().getAttribute('autocomplete')).toBe('email');
    expect(emailInput().type).toBe('email');
    expect(form().noValidate).toBe(true);
  });

  it('possui duas divisorias decorativas de 1px marinho', () => {
    const dividers = Array.from(el.querySelectorAll('div[aria-hidden="true"].h-px'));
    expect(dividers.length).toBe(2);
    for (const d of dividers) expect(d.className).toContain('bg-text-main');
  });

  it('exibe faixa do CPF sem input readonly', () => {
    expect(el.textContent).toContain('***.***.***-01');
    expect(el.textContent).toContain('Não editável');
    expect(el.querySelector('input[readonly]')).toBeNull();
  });

  it('nome vazio e so espacos exibem erro ao tocar', async () => {
    await type(nameInput(), '');
    expect(el.textContent).toContain('Informe seu nome completo.');
    await type(nameInput(), '   ');
    expect(el.textContent).toContain('Informe seu nome completo.');
    await type(nameInput(), 'Ana');
    expect(el.textContent).not.toContain('Informe seu nome completo.');
  });

  it('e-mail vazio e invalido exibem erros distintos', async () => {
    await type(emailInput(), '');
    expect(el.textContent).toContain('Informe seu e-mail.');
    await type(emailInput(), 'abc');
    expect(el.textContent).toContain('Informe um e-mail válido.');
    await type(emailInput(), 'a@b.co');
    expect(el.textContent).not.toContain('Informe um e-mail');
  });

  it('nao exibe erros antes de tocar nos campos', async () => {
    await type(nameInput(), '', false);
    expect(el.textContent).not.toContain('Informe seu nome completo.');
  });

  it('submit invalido marca touched e exibe erros', async () => {
    await type(nameInput(), '', false);
    await type(emailInput(), '', false);
    await submit();
    expect(el.textContent).toContain('Informe seu nome completo.');
    expect(el.textContent).toContain('Informe seu e-mail.');
  });

  it('submit valido e no-op sem erro', async () => {
    await submit();
    expect(el.textContent).not.toContain('Informe');
  });

  it('botoes: Cancelar type=button, Salvar type=submit com seta, h-[41px], sem aria-pressed', () => {
    const cancel = byText('Cancelar');
    const save = byText('Salvar alterações');
    expect(cancel.type).toBe('button');
    expect(save.type).toBe('submit');
    expect(cancel.className).toContain('h-[41px]');
    expect(save.className).toContain('h-[41px]');
    expect(cancel.hasAttribute('aria-pressed')).toBe(false);
    expect(save.hasAttribute('aria-pressed')).toBe(false);
    const arrow = save.querySelector('svg');
    expect(arrow?.getAttribute('width')).toBe('16');
    expect(arrow?.getAttribute('aria-hidden')).toBe('true');
  });

  describe('Alterar senha', () => {
    it('recolhido: sem campos e nao bloqueia validade', () => {
      expect(expandBtn().getAttribute('aria-expanded')).toBe('false');
      expect(newInput()).toBeNull();
      expect(fixture.componentInstance['form'].valid).toBe(true);
    });

    it('expandido: dois campos password com toggle, placeholder e autocomplete', async () => {
      await expand();
      expect(expandBtn().getAttribute('aria-expanded')).toBe('true');
      for (const i of [newInput(), confirmInput()]) {
        expect(i.type).toBe('password');
        expect(i.getAttribute('autocomplete')).toBe('new-password');
        expect(i.getAttribute('placeholder')).toBe('De 8 a 72 caracteres');
      }
      expect(el.querySelectorAll('button[aria-label="Mostrar senha"]').length).toBe(2);
    });

    it('expandido e vazio: submit exige as senhas', async () => {
      await expand();
      await submit();
      expect(el.textContent).toContain('Informe a nova senha.');
      expect(el.textContent).toContain('Confirme a nova senha.');
    });

    it('7 caracteres erra, 8 passa, 73 erra', async () => {
      await expand();
      const msg = 'A senha deve ter de 8 a 72 caracteres.';
      await type(newInput(), 'a'.repeat(7));
      expect(el.textContent).toContain(msg);
      await type(newInput(), 'a'.repeat(8));
      expect(el.textContent).not.toContain(msg);
      await type(newInput(), 'a'.repeat(73));
      expect(el.textContent).toContain(msg);
    });

    it('senhas diferentes exibem "As senhas não coincidem."', async () => {
      await expand();
      await type(newInput(), 'abcdefgh');
      await type(confirmInput(), 'abcdefgi');
      expect(el.textContent).toContain('As senhas não coincidem.');
      await type(confirmInput(), 'abcdefgh');
      expect(el.textContent).not.toContain('As senhas não coincidem.');
    });

    it('senha invalida bloqueia o form; valida libera', async () => {
      await expand();
      await type(newInput(), 'curta');
      expect(fixture.componentInstance['form'].valid).toBe(false);
      await type(newInput(), 'abcdefgh');
      await type(confirmInput(), 'abcdefgh');
      expect(fixture.componentInstance['form'].valid).toBe(true);
    });

    it('recolher depois de preencher nao bloqueia o form e limpa valores', async () => {
      await expand();
      await type(newInput(), 'curta');
      await expand();
      expect(expandBtn().getAttribute('aria-expanded')).toBe('false');
      expect(fixture.componentInstance['form'].valid).toBe(true);
      await expand();
      expect(newInput().value).toBe('');
      expect(el.textContent).not.toContain('A senha deve ter');
    });
  });

  it('Cancelar restaura nome/e-mail, limpa senhas/erros e recolhe', async () => {
    await type(nameInput(), 'Outro Nome');
    await type(emailInput(), 'x');
    await expand();
    await type(newInput(), 'curta');
    byText('Cancelar').click();
    await settle();
    expect(nameInput().value).toBe('Camila Martins');
    expect(emailInput().value).toBe('camila@example.com');
    expect(expandBtn().getAttribute('aria-expanded')).toBe('false');
    expect(newInput()).toBeNull();
    expect(el.textContent).not.toContain('Informe um e-mail válido.');
    await expand();
    expect(newInput().value).toBe('');
    expect(el.textContent).not.toContain('A senha deve ter');
  });
});
