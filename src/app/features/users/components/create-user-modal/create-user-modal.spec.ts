import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { USERS_MOCK } from '../../users.mock';
import { CreateUserModal } from './create-user-modal';

@Component({
  selector: 'app-test-host',
  imports: [CreateUserModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-create-user-modal (dismissed)="dismissedCount.update((n) => n + 1)" />`,
})
class TestHost {
  readonly dismissedCount = signal(0);
}

const VALID = {
  name: 'Maria Souza',
  email: 'maria@example.com',
  cpf: '12345678909',
  password: 'senha-segura',
  confirm: 'senha-segura',
};

const MSG = {
  nameRequired: 'Informe o nome completo.',
  emailRequired: 'Informe o e-mail.',
  emailInvalid: 'Informe um e-mail válido.',
  cpfRequired: 'Informe o CPF.',
  cpfInvalid: 'O CPF deve ter 11 dígitos, sem pontuação.',
  passwordRequired: 'Informe a senha.',
  passwordLength: 'A senha deve ter de 8 a 72 caracteres.',
  confirmRequired: 'Confirme a senha.',
  mismatch: 'As senhas não coincidem.',
};

describe('CreateUserModal', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  const text = (n: Element) => (n.textContent ?? '').replace(/[ \t\r\n]+/g, ' ').trim();
  const dialog = () => el.querySelector('dialog') as HTMLDialogElement;
  const formEl = () => el.querySelector('form') as HTMLFormElement;
  const fields = () => Array.from(el.querySelectorAll<HTMLElement>('app-text-field'));
  const inputOf = (i: number) => fields()[i].querySelector('input') as HTMLInputElement;
  const messagesOf = (i: number) =>
    Array.from(fields()[i].querySelectorAll('p[id$="--error"]')).map((p) => text(p));
  const allMessages = () => [0, 1, 2, 3, 4].map(messagesOf);
  const submitBtn = () => el.querySelector('footer button[type="submit"]') as HTMLButtonElement;
  const cancelBtn = () => el.querySelector('footer button[type="button"]') as HTMLButtonElement;
  const closeX = () => el.querySelector('dialog button[data-close]') as HTMLButtonElement;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }
  async function type(i: number, value: string): Promise<void> {
    const input = inputOf(i);
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  }
  async function blur(i: number): Promise<void> {
    inputOf(i).dispatchEvent(new Event('blur'));
    await settle();
  }
  async function typeAndBlur(i: number, value: string): Promise<void> {
    await type(i, value);
    await blur(i);
  }
  async function fillValid(): Promise<void> {
    await type(0, VALID.name);
    await type(1, VALID.email);
    await type(2, VALID.cpf);
    await type(3, VALID.password);
    await type(4, VALID.confirm);
  }
  async function clickSubmit(): Promise<void> {
    submitBtn().click();
    await settle();
  }
  const escape = () => dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
  const backdrop = () => {
    dialog().dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    dialog().dispatchEvent(new MouseEvent('click', { bubbles: true }));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  describe('estrutura', () => {
    it('renderiza app-modal small com titulo "Criar cadastro" em h2 e dialog aberto', () => {
      expect(el.querySelector('app-modal')).not.toBeNull();
      expect(text(el.querySelector('h2')!)).toBe('Criar cadastro');
      expect(dialog().open).toBe(true);
      expect(dialog().className).toContain('w-[402px]');
    });

    it('usa OnPush e host block min-w-0', () => {
      const hostEl = el.querySelector('app-create-user-modal') as HTMLElement;
      const def = (CreateUserModal as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp;
      expect(def.onPush).toBe(true);
      expect(hostEl.classList.contains('block')).toBe(true);
      expect(hostEl.classList.contains('min-w-0')).toBe(true);
    });

    it('descricao literal 13/19 text-muted em coluna com gap de 16px', () => {
      const p = el.querySelector('[data-body] p') as HTMLElement;
      expect(text(p)).toBe('Use somente dados fictícios nesta demonstração.');
      for (const c of ['text-[13px]', 'leading-[19px]', 'text-text-muted']) {
        expect(p.classList.contains(c)).toBe(true);
      }
      const container = p.parentElement as HTMLElement;
      expect(container.classList.contains('flex-col')).toBe(true);
      expect(container.classList.contains('gap-[16px]')).toBe(true);
    });

    it('um unico divisor de 1px text-main no corpo, decorativo', () => {
      const dividers = el.querySelectorAll('[data-body] div[aria-hidden="true"]');
      expect(dividers.length).toBe(1);
      for (const c of ['h-px', 'w-full', 'bg-text-main']) {
        expect(dividers[0].classList.contains(c)).toBe(true);
      }
    });

    it('bloco de campos em coluna com gap de 12px', () => {
      const block = fields()[0].parentElement as HTMLElement;
      expect(block.classList.contains('flex-col')).toBe(true);
      expect(block.classList.contains('gap-[12px]')).toBe(true);
      expect(fields().every((f) => f.parentElement === block)).toBe(true);
    });

    it('rodape com Cancelar (type=button) e Criar cadastro (type=submit), alinhados a direita', () => {
      const footer = el.querySelector('footer') as HTMLElement;
      expect(footer).not.toBeNull();
      const wrap = footer.querySelector('[appModalFooter]') as HTMLElement;
      for (const c of ['flex', 'items-center', 'justify-end', 'gap-[10px]']) {
        expect(wrap.classList.contains(c)).toBe(true);
      }
      const buttons = Array.from(footer.querySelectorAll('button'));
      expect(buttons.map((b) => [text(b), b.type])).toEqual([
        ['Cancelar', 'button'],
        ['Criar cadastro', 'submit'],
      ]);
    });

    it('botoes com as medidas do Figma (38px de altura, 84 e 139 de largura)', () => {
      const cancel = cancelBtn().className.split(/\s+/);
      for (const c of ['h-[38px]', 'min-h-[38px]', 'w-[84px]', 'px-[14px]']) {
        expect(cancel).toContain(c);
      }
      const submit = submitBtn().className.split(/\s+/);
      for (const c of ['h-[38px]', 'min-h-[38px]', 'w-[139px]', 'px-[14px]']) {
        expect(submit).toContain(c);
      }
      expect(submitBtn().querySelector('app-icon[name="arrow-right"] svg')).not.toBeNull();
    });

    it('o botao de criar nao e desabilitado mesmo com o formulario invalido', () => {
      expect(submitBtn().disabled).toBe(false);
    });

    it('nao usa overflow-hidden nem hex, e nao mostra dica tecnica', () => {
      expect(el.innerHTML).not.toContain('overflow-hidden');
      expect(el.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(el.querySelector('footer')!.className).not.toContain('overflow');
    });
  });

  describe('campos', () => {
    it('cinco campos na ordem com rotulos, placeholders, autocomplete e tipos', () => {
      expect(fields().length).toBe(5);
      const rows = fields().map((f, i) => [
        text(f.querySelector('label')!),
        inputOf(i).placeholder,
        inputOf(i).getAttribute('autocomplete'),
        inputOf(i).type,
      ]);
      expect(rows).toEqual([
        ['Nome completo', 'Nome e sobrenome', 'name', 'text'],
        ['E-mail', 'nome@exemplo.com', 'email', 'email'],
        ['CPF', '11 dígitos, sem pontuação', 'off', 'text'],
        ['Senha', 'De 8 a 72 caracteres', 'new-password', 'password'],
        ['Confirmar senha', 'De 8 a 72 caracteres', 'new-password', 'password'],
      ]);
    });

    it('rotulos associados aos inputs, com ids unicos', () => {
      const ids = fields().map((_, i) => inputOf(i).id);
      expect(new Set(ids).size).toBe(5);
      fields().forEach((f, i) => {
        expect((f.querySelector('label') as HTMLLabelElement).htmlFor).toBe(ids[i]);
      });
    });

    it('dois toggles de senha (aria-pressed=false) alternam de forma independente', async () => {
      const toggles = () => Array.from(el.querySelectorAll<HTMLButtonElement>('[aria-pressed]'));
      expect(toggles().length).toBe(2);
      expect(toggles().map((t) => t.getAttribute('aria-pressed'))).toEqual(['false', 'false']);
      expect(fields()[3].contains(toggles()[0])).toBe(true);
      expect(fields()[4].contains(toggles()[1])).toBe(true);

      toggles()[0].click();
      await settle();
      expect(toggles().map((t) => t.getAttribute('aria-pressed'))).toEqual(['true', 'false']);
      expect(inputOf(3).type).toBe('text');
      expect(inputOf(4).type).toBe('password');

      toggles()[1].click();
      await settle();
      expect(inputOf(4).type).toBe('text');
    });
  });

  describe('validacao', () => {
    it('sem mensagens antes de tocar nos campos', () => {
      expect(allMessages()).toEqual([[], [], [], [], []]);
    });

    it('nao mostra erro ao digitar sem sair do campo (gate por touched)', async () => {
      await type(1, 'invalido');
      expect(messagesOf(1)).toEqual([]);
      await blur(1);
      expect(messagesOf(1)).toEqual([MSG.emailInvalid]);
    });

    it('nome: vazio e so espacos mostram "Informe o nome completo."', async () => {
      await blur(0);
      expect(messagesOf(0)).toEqual([MSG.nameRequired]);
      await typeAndBlur(0, '   ');
      expect(messagesOf(0)).toEqual([MSG.nameRequired]);
      await typeAndBlur(0, 'Maria');
      expect(messagesOf(0)).toEqual([]);
    });

    it('e-mail: vazio e invalido', async () => {
      await blur(1);
      expect(messagesOf(1)).toEqual([MSG.emailRequired]);
      await typeAndBlur(1, 'maria@');
      expect(messagesOf(1)).toEqual([MSG.emailInvalid]);
      await typeAndBlur(1, 'maria@example.com');
      expect(messagesOf(1)).toEqual([]);
    });

    it('CPF: vazio, 10 digitos, 12 digitos e com pontuacao sao invalidos; 11 digitos e valido', async () => {
      await blur(2);
      expect(messagesOf(2)).toEqual([MSG.cpfRequired]);
      for (const bad of ['1234567890', '123456789012', '123.456.789-09', '1234567890a']) {
        await typeAndBlur(2, bad);
        expect(messagesOf(2), bad).toEqual([MSG.cpfInvalid]);
      }
      await typeAndBlur(2, '12345678909');
      expect(messagesOf(2)).toEqual([]);
    });

    it('senha: vazia, 7 e 73 caracteres invalidas; 8 e 72 validas; 8 espacos valem', async () => {
      await blur(3);
      expect(messagesOf(3)).toEqual([MSG.passwordRequired]);
      await typeAndBlur(3, 'a'.repeat(7));
      expect(messagesOf(3)).toEqual([MSG.passwordLength]);
      await typeAndBlur(3, 'a'.repeat(73));
      expect(messagesOf(3)).toEqual([MSG.passwordLength]);
      await typeAndBlur(3, 'a'.repeat(8));
      expect(messagesOf(3)).toEqual([]);
      await typeAndBlur(3, 'a'.repeat(72));
      expect(messagesOf(3)).toEqual([]);
      await typeAndBlur(3, ' '.repeat(8));
      expect(messagesOf(3)).toEqual([]);
    });

    it('confirmacao: vazia e divergente; igual limpa a mensagem', async () => {
      await type(3, 'senha-segura');
      await blur(4);
      expect(messagesOf(4)).toEqual([MSG.confirmRequired]);
      await typeAndBlur(4, 'outra-senha1');
      expect(messagesOf(4)).toEqual([MSG.mismatch]);
      await type(4, 'senha-segura');
      expect(messagesOf(4)).toEqual([]);
    });

    it('divergencia reavaliada ao mudar a senha depois de confirmada', async () => {
      await typeAndBlur(3, 'senha-segura');
      await typeAndBlur(4, 'senha-segura');
      expect(messagesOf(4)).toEqual([]);
      await type(3, 'senha-diferente');
      expect(messagesOf(4)).toEqual([MSG.mismatch]);
    });

    it('estado valido: sem mensagens em nenhum campo apos tocar em todos', async () => {
      await fillValid();
      for (let i = 0; i < 5; i++) await blur(i);
      expect(allMessages()).toEqual([[], [], [], [], []]);
    });

    it('campos com erro ficam aria-invalid e apontam para a mensagem', async () => {
      await blur(1);
      expect(inputOf(1).getAttribute('aria-invalid')).toBe('true');
      const errorId = fields()[1].querySelector('p[id$="--error"]')!.id;
      expect(inputOf(1).getAttribute('aria-describedby')).toContain(errorId);
    });
  });

  describe('envio', () => {
    it('envio invalido marca tudo como tocado, mostra as mensagens e nao dispensa o modal', async () => {
      await clickSubmit();
      expect(allMessages()).toEqual([
        [MSG.nameRequired],
        [MSG.emailRequired],
        [MSG.cpfRequired],
        [MSG.passwordRequired],
        [MSG.confirmRequired],
      ]);
      expect(host.dismissedCount()).toBe(0);
      expect(dialog().open).toBe(true);
    });

    it('envio com senha divergente permanece aberto e mostra a divergencia', async () => {
      await fillValid();
      await type(4, 'outra-senha1');
      await clickSubmit();
      expect(messagesOf(4)).toEqual([MSG.mismatch]);
      expect(host.dismissedCount()).toBe(0);
    });

    it('envio valido emite dismissed uma vez e nao altera USERS_MOCK', async () => {
      const snapshot = structuredClone(USERS_MOCK);
      const length = USERS_MOCK.length;
      await fillValid();
      await clickSubmit();
      expect(host.dismissedCount()).toBe(1);
      expect(USERS_MOCK.length).toBe(length);
      expect(USERS_MOCK).toEqual(snapshot);
    });

    it('o submit nativo do formulario (resultado do Enter em um campo) tambem envia', async () => {
      await fillValid();
      formEl().dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await settle();
      expect(host.dismissedCount()).toBe(1);
    });

    it('form.requestSubmit() dispara o envio pelo mesmo caminho', async () => {
      formEl().requestSubmit();
      await settle();
      expect(messagesOf(0)).toEqual([MSG.nameRequired]);
      expect(host.dismissedCount()).toBe(0);
      await fillValid();
      formEl().requestSubmit();
      await settle();
      expect(host.dismissedCount()).toBe(1);
    });

    it('o form envolve o dialog e os campos e o botao de envio pertencem a ele (base do Enter nativo)', () => {
      const form = formEl();
      expect(form.contains(dialog())).toBe(true);
      expect(submitBtn().form).toBe(form);
      for (let i = 0; i < 5; i++) expect(inputOf(i).form).toBe(form);
      expect(cancelBtn().type).toBe('button');
      expect(form.hasAttribute('novalidate')).toBe(true);
    });

    it('o submit nao recarrega a pagina (ngSubmit cancela o padrao)', async () => {
      const ev = new Event('submit', { bubbles: true, cancelable: true });
      formEl().dispatchEvent(ev);
      await settle();
      expect(ev.defaultPrevented).toBe(true);
    });
  });

  describe('dispensar (hasChanges)', () => {
    it('formulario vazio: Escape dispensa', () => {
      escape();
      expect(host.dismissedCount()).toBe(1);
    });

    it('formulario vazio: clique no backdrop dispensa', () => {
      backdrop();
      expect(host.dismissedCount()).toBe(1);
    });

    it('formulario preenchido: Escape nao dispensa e o dialog segue aberto', async () => {
      await type(0, 'M');
      const ev = new Event('cancel', { cancelable: true });
      dialog().dispatchEvent(ev);
      await settle();
      expect(ev.defaultPrevented).toBe(true);
      expect(host.dismissedCount()).toBe(0);
      expect(dialog().open).toBe(true);
    });

    it('formulario preenchido: backdrop nao dispensa', async () => {
      await type(2, '1');
      backdrop();
      await settle();
      expect(host.dismissedCount()).toBe(0);
      expect(dialog().open).toBe(true);
    });

    it('so espacos contam como alteracao', async () => {
      await type(0, ' ');
      escape();
      expect(host.dismissedCount()).toBe(0);
    });

    it('formulario preenchido: X dispensa', async () => {
      await type(0, 'Maria');
      closeX().click();
      expect(host.dismissedCount()).toBe(1);
    });

    it('formulario preenchido: Cancelar dispensa', async () => {
      await type(0, 'Maria');
      cancelBtn().click();
      expect(host.dismissedCount()).toBe(1);
    });

    it('formulario vazio: Cancelar dispensa sem validar', () => {
      cancelBtn().click();
      expect(host.dismissedCount()).toBe(1);
      expect(allMessages()).toEqual([[], [], [], [], []]);
    });

    it('limpar o campo libera Escape e backdrop de novo', async () => {
      await type(0, 'Maria');
      escape();
      expect(host.dismissedCount()).toBe(0);
      await type(0, '');
      backdrop();
      expect(host.dismissedCount()).toBe(1);
    });
  });
});
