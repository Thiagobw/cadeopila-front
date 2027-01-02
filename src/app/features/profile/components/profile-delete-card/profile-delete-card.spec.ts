import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ProfileDeleteCard } from './profile-delete-card';

describe('ProfileDeleteCard', () => {
  let fixture: ComponentFixture<ProfileDeleteCard>;
  let el: HTMLElement;

  const btn = () => el.querySelector('button') as HTMLButtonElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProfileDeleteCard);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('section rotulada pelo titulo "Excluir cadastro"', () => {
    const section = el.querySelector('section') as HTMLElement;
    const id = section.getAttribute('aria-labelledby');
    expect(id).toBe('profile-delete-title');
    expect(el.querySelector(`[id="${id}"]`)?.textContent?.trim()).toBe('Excluir cadastro');
  });

  it('texto literal de aviso', () => {
    expect(el.textContent).toContain('Esta ação é permanente e encerra o acesso ao perfil.');
  });

  it('botao destrutivo: type=button, classes de cor/borda/altura', () => {
    expect(btn().type).toBe('button');
    expect(btn().textContent).toContain('Excluir meu cadastro');
    for (const c of ['text-negative', 'border-danger', 'h-[39px]', 'cursor-pointer']) {
      expect(btn().className).toContain(c);
    }
    expect(btn().hasAttribute('aria-pressed')).toBe(false);
  });

  it('icone trash aria-hidden', () => {
    expect(btn().querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('clique nao lanca, nao chama window.confirm e emite deleteRequested', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    let emitted = 0;
    fixture.componentInstance.deleteRequested.subscribe(() => emitted++);
    expect(() => btn().click()).not.toThrow();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(emitted).toBe(1);
    confirmSpy.mockRestore();
  });
});
