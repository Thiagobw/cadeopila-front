import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';

import { TextField } from './text-field';

describe('TextField password toggle', () => {
  let fixture: ComponentFixture<TextField>;
  let el: HTMLElement;
  let control: FormControl<string>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TextField] }).compileComponents();
    fixture = TestBed.createComponent(TextField);
    el = fixture.nativeElement;
    control = new FormControl('', { nonNullable: true });
    fixture.componentRef.setInput('fieldId', 'f');
    fixture.componentRef.setInput('label', 'Senha');
    fixture.componentRef.setInput('control', control);
    await fixture.whenStable();
  });

  const set = async (name: string, value: unknown) => {
    fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
  };
  const input = () => el.querySelector('input') as HTMLInputElement;
  const button = () => el.querySelector('button') as HTMLButtonElement | null;
  const pathD = (root: Element) => root.querySelector('svg path')?.getAttribute('d') ?? '';
  const click = async () => {
    button()!.click();
    await fixture.whenStable();
  };
  const activate = async () => {
    await set('type', 'password');
    await set('passwordToggle', true);
  };

  describe('inactive', () => {
    it('default with type password: no button, no pr, stays password', async () => {
      await set('type', 'password');
      expect(button()).toBeNull();
      expect(input().type).toBe('password');
      expect(input().classList).not.toContain('pr-[32px]');
    });

    it('default without type: no button, no pr', () => {
      expect(button()).toBeNull();
      expect(input().type).toBe('text');
      expect(input().classList).not.toContain('pr-[32px]');
    });

    it('explicit false with password: no button', async () => {
      await set('type', 'password');
      await set('passwordToggle', false);
      expect(button()).toBeNull();
    });

    it('input wrapper is relative flex without toggle (no baseline gap)', async () => {
      const wrapper = el.querySelector('app-input')!.parentElement!;
      expect(wrapper.classList).toContain('relative');
      expect(wrapper.classList).toContain('flex');
      await set('type', 'password');
      const passwordWrapper = el.querySelector('app-input')!.parentElement!;
      expect(passwordWrapper.classList).toContain('relative');
      expect(passwordWrapper.classList).toContain('flex');
    });

    for (const t of ['text', 'email']) {
      it(`toggle true with type ${t}: no button, no pr`, async () => {
        await set('type', t);
        await set('passwordToggle', true);
        expect(button()).toBeNull();
        expect(input().type).toBe(t);
        expect(input().classList).not.toContain('pr-[32px]');
      });
    }
  });

  describe('active', () => {
    beforeEach(async () => {
      await activate();
    });

    it('renders hidden state', () => {
      const b = button()!;
      expect(input().type).toBe('password');
      expect(b.type).toBe('button');
      expect(b.getAttribute('aria-pressed')).toBe('false');
      expect(b.getAttribute('aria-label')).toBe('Mostrar senha');
      expect(b.getAttribute('aria-controls')).toBe(input().id);
      expect(input().id).toBe('f--input');
      expect(input().classList).toContain('pr-[32px]');
    });

    it('shows eye icon then eye-off on click, with stable label', async () => {
      const eyeD = pathD(button()!);
      expect(eyeD).not.toBe('');
      await click();
      expect(input().type).toBe('text');
      expect(button()!.getAttribute('aria-pressed')).toBe('true');
      expect(button()!.getAttribute('aria-label')).toBe('Mostrar senha');
      expect(pathD(button()!)).not.toBe(eyeD);
      expect(pathD(button()!)).toContain(eyeD);
      await click();
      expect(input().type).toBe('password');
      expect(button()!.getAttribute('aria-pressed')).toBe('false');
      expect(pathD(button()!)).toBe(eyeD);
    });

    it('button classes and icon wrapper', () => {
      const b = button()!;
      for (const c of ['min-h-[24px]', 'min-w-[24px]', 'cursor-pointer', 'absolute']) {
        expect(b.classList).toContain(c);
      }
      expect(b.classList).not.toContain('overflow-hidden');
      expect(b.parentElement!.classList).toContain('relative');
      expect(b.parentElement!.classList).not.toContain('overflow-hidden');
      expect(b.querySelector('span')!.getAttribute('aria-hidden')).toBe('true');
    });

    it('input wrapper is relative flex with toggle (no baseline gap)', () => {
      const wrapper = el.querySelector('app-input')!.parentElement!;
      expect(wrapper.classList).toContain('relative');
      expect(wrapper.classList).toContain('flex');
    });

    it('has no hex colors in rendered html', () => {
      expect(el.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![\w-]*--)/);
      expect(button()!.className).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    });

    it('wraps only the input, keeping label, input, then messages in order', async () => {
      await set('hint', 'Dica');
      const grid = el.querySelector('div')!;
      const tags = Array.from(grid.children).map((c) => c.tagName.toLowerCase());
      expect(tags).toEqual(['app-label', 'div', 'p']);
    });
  });

  describe('dynamic type', () => {
    it('hides button and uses received type when type changes, without leaking', async () => {
      await activate();
      await click();
      expect(input().type).toBe('text');
      await set('type', 'email');
      expect(button()).toBeNull();
      expect(input().type).toBe('email');
      await set('type', 'password');
      expect(input().type).toBe('password');
      expect(button()!.getAttribute('aria-pressed')).toBe('false');
    });
  });

  describe('form control', () => {
    it('keeps value, validity and pristine/untouched when toggling', async () => {
      control.addValidators(Validators.required);
      control.setValue('segredo');
      await activate();
      await click();
      await click();
      expect(control.value).toBe('segredo');
      expect(control.valid).toBe(true);
      expect(control.touched).toBe(false);
      expect(control.dirty).toBe(false);
    });

    it('keeps aria-describedby with hint and error', async () => {
      await activate();
      await set('hint', 'Dica');
      await set('error', 'Erro');
      expect(input().getAttribute('aria-describedby')).toBe('f--error f--hint');
      await click();
      expect(input().getAttribute('aria-describedby')).toBe('f--error f--hint');
      expect(el.querySelector('#f--hint')!.textContent).toContain('Dica');
      expect(el.querySelector('#f--error')!.textContent).toContain('Erro');
    });
  });

  describe('disabled', () => {
    it('reacts to disable and enable', async () => {
      await activate();
      expect(button()!.disabled).toBe(false);
      control.disable();
      await fixture.whenStable();
      expect(button()!.disabled).toBe(true);
      control.enable();
      await fixture.whenStable();
      expect(button()!.disabled).toBe(false);
    });

    it('follows a swapped control instance', async () => {
      await activate();
      const other = new FormControl('', { nonNullable: true });
      other.disable();
      await set('control', other);
      expect(button()!.disabled).toBe(true);
    });

    it('starts disabled when control is already disabled', async () => {
      control.disable();
      await activate();
      expect(button()!.disabled).toBe(true);
    });
  });

  describe('tone', () => {
    it('on-dark uses light token, default uses secondary', async () => {
      await activate();
      expect(button()!.classList).toContain('text-secondary');
      await set('tone', 'on-dark');
      expect(button()!.classList).toContain('text-text-on-dark');
      expect(button()!.classList).not.toContain('text-secondary');
      expect(button()!.className).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(input().classList).toContain('focus-visible:outline-brand-off-white');
      expect(input().classList).toContain('pr-[32px]');
    });
  });
});
