import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { PROFILE_MOCK } from '../../profile.mock';
import { ProfileRegistrationCard } from './profile-registration-card';

describe('ProfileRegistrationCard', () => {
  let fixture: ComponentFixture<ProfileRegistrationCard>;
  let el: HTMLElement;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const copyBtn = () =>
    Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Copiar')) as HTMLButtonElement;
  const live = () => el.querySelector('[aria-live="polite"]') as HTMLElement;

  async function flushMicrotasks(): Promise<void> {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProfileRegistrationCard);
    fixture.componentRef.setInput('profile', PROFILE_MOCK);
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('section rotulada por "MEU CADASTRO" com icone id-card decorativo', () => {
    const section = el.querySelector('section') as HTMLElement;
    const id = section.getAttribute('aria-labelledby');
    expect(id).toBe('profile-registration-title');
    expect(el.querySelector(`[id="${id}"]`)?.textContent?.trim()).toBe('MEU CADASTRO');
    expect(section.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('avatar 34px marinho com texto branco (twMerge resolvido)', () => {
    const span = el.querySelector('span[aria-hidden="true"].rounded-full') as HTMLElement;
    expect(span.textContent?.trim()).toBe('CM');
    const cls = span.className.split(/\s+/);
    for (const c of ['size-[34px]', 'bg-text-main', 'text-surface']) expect(cls).toContain(c);
    for (const c of ['size-[30px]', 'bg-surface-tint', 'text-secondary']) expect(cls).not.toContain(c);
  });

  it('exibe nome com wrap-anywhere e caixa do ID com padding 8/10', () => {
    const name = Array.from(el.querySelectorAll('p')).find((p) => p.textContent?.trim() === 'Camila Martins');
    expect(name?.className).toContain('wrap-anywhere');
    const uuid = Array.from(el.querySelectorAll('p')).find((p) => p.textContent?.trim() === PROFILE_MOCK.id);
    expect(uuid?.className).toContain('wrap-anywhere');
    const box = uuid?.parentElement as HTMLElement;
    expect(box.className).toContain('px-[8px]');
    expect(box.className).toContain('py-[10px]');
    expect(el.textContent).toContain('ID do cadastro');
  });

  it('exibe datas formatadas', () => {
    expect(el.textContent).toContain('01/02/2025');
    expect(el.textContent).toContain('02/04/2025');
    expect(el.textContent).toContain('Cadastro');
    expect(el.textContent).toContain('Atualização');
  });

  it('data invalida exibe travessao', async () => {
    fixture.componentRef.setInput('profile', { ...PROFILE_MOCK, createdAt: '' });
    await settle();
    expect(el.textContent).toContain('—');
  });

  it('botao Copiar: type=button, alvo minimo 24px, sem aria-pressed, icone decorativo', () => {
    const b = copyBtn();
    expect(b.type).toBe('button');
    expect(b.className).toContain('min-h-[24px]');
    expect(b.className).toContain('min-w-[24px]');
    expect(b.className).toContain('cursor-pointer');
    expect(b.hasAttribute('aria-pressed')).toBe(false);
    expect(b.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('live region existe sempre e inicia vazia', () => {
    expect(live()).not.toBeNull();
    expect(live().textContent?.trim()).toBe('');
  });

  it('copia o UUID, mostra "Copiado" e limpa apos o timer', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    copyBtn().click();
    await flushMicrotasks();
    fixture.detectChanges();
    expect(writeText).toHaveBeenCalledWith(PROFILE_MOCK.id);
    expect(live().textContent?.trim()).toBe('Copiado');
    vi.advanceTimersByTime(2100);
    fixture.detectChanges();
    expect(live().textContent?.trim()).toBe('');
  });

  it('recopiar reinicia o timer', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    copyBtn().click();
    await flushMicrotasks();
    vi.advanceTimersByTime(1500);
    copyBtn().click();
    await flushMicrotasks();
    vi.advanceTimersByTime(1500);
    fixture.detectChanges();
    expect(live().textContent?.trim()).toBe('Copiado');
    vi.advanceTimersByTime(600);
    fixture.detectChanges();
    expect(live().textContent?.trim()).toBe('');
  });

  it('falha ao copiar: sem "Copiado" e sem excecao', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('negado')) },
    });
    expect(() => copyBtn().click()).not.toThrow();
    await flushMicrotasks();
    fixture.detectChanges();
    expect(live().textContent?.trim()).toBe('');
  });

  it('sem API de clipboard: no-op', async () => {
    vi.stubGlobal('navigator', {});
    expect(() => copyBtn().click()).not.toThrow();
    await flushMicrotasks();
    fixture.detectChanges();
    expect(live().textContent?.trim()).toBe('');
  });

  it('destroy limpa timer pendente', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    copyBtn().click();
    await flushMicrotasks();
    // O scheduler do Angular tambem agenda timers; por isso se verifica o clearTimeout do componente.
    const clearSpy = vi.spyOn(globalThis, 'clearTimeout');
    fixture.destroy();
    expect(clearSpy).toHaveBeenCalledTimes(1);
    expect(() => vi.runAllTimers()).not.toThrow();
    clearSpy.mockRestore();
  });
});
