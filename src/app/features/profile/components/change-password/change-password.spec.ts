import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { ChangePassword } from './change-password';

describe('ChangePassword', () => {
  let fixture: ComponentFixture<ChangePassword>;
  let el: HTMLElement;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const toggle = () => el.querySelector('button[aria-controls]') as HTMLButtonElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ChangePassword);
    fixture.componentRef.setInput('fieldId', 'profile-password');
    fixture.componentRef.setInput('newPassword', new FormControl('', { nonNullable: true }));
    fixture.componentRef.setInput('confirmNewPassword', new FormControl('', { nonNullable: true }));
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  it('inicia recolhido: aria-expanded=false e sem campos', () => {
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelectorAll('input').length).toBe(0);
    expect(toggle().textContent).toContain('Alterar senha');
  });

  it('aria-controls aponta para elemento existente recolhido e expandido', async () => {
    const check = () => {
      const id = toggle().getAttribute('aria-controls');
      expect(id).toBe('profile-password--panel');
      expect(el.querySelector(`[id="${id}"]`)).not.toBeNull();
    };
    check();
    toggle().click();
    await settle();
    check();
  });

  it('clique alterna aria-expanded e emite expandedChange (model two-way)', async () => {
    const emitted: boolean[] = [];
    fixture.componentInstance.expanded.subscribe((v) => emitted.push(v));
    toggle().click();
    await settle();
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    toggle().click();
    await settle();
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(emitted).toEqual([true, false]);
  });

  it('respeita expanded definido pelo pai', async () => {
    fixture.componentRef.setInput('expanded', true);
    await settle();
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelectorAll('input').length).toBe(2);
  });

  it('expandido: dois campos de senha com toggle, placeholder e autocomplete', async () => {
    toggle().click();
    await settle();
    const inputs = Array.from(el.querySelectorAll('input'));
    expect(inputs.length).toBe(2);
    for (const i of inputs) {
      expect(i.getAttribute('autocomplete')).toBe('new-password');
      expect(i.getAttribute('placeholder')).toBe('De 8 a 72 caracteres');
      expect(i.type).toBe('password');
    }
    expect(inputs[0].id).toBe('profile-password-new--input');
    expect(inputs[1].id).toBe('profile-password-confirm--input');
    expect(inputs[0].name).toBe('newPassword');
    expect(inputs[1].name).toBe('confirmNewPassword');
    expect(el.querySelectorAll('button[aria-label="Mostrar senha"]').length).toBe(2);
    expect(el.textContent).toContain('Nova senha');
    expect(el.textContent).toContain('Confirmar nova senha');
  });

  it('exibe erros recebidos por input', async () => {
    fixture.componentRef.setInput('expanded', true);
    fixture.componentRef.setInput('newPasswordError', 'Informe a nova senha.');
    fixture.componentRef.setInput('confirmNewPasswordError', 'Confirme a nova senha.');
    await settle();
    expect(el.textContent).toContain('Informe a nova senha.');
    expect(el.textContent).toContain('Confirme a nova senha.');
  });

  it('icones key (15) e chevron-down (12) sao aria-hidden', () => {
    const svgs = Array.from(toggle().querySelectorAll('svg'));
    expect(svgs.length).toBe(2);
    expect(svgs[0].getAttribute('width')).toBe('15');
    expect(svgs[1].getAttribute('width')).toBe('12');
    for (const s of svgs) expect(s.getAttribute('aria-hidden')).toBe('true');
  });

  it('rotate-180 apenas quando expandido', async () => {
    const chevron = () => toggle().querySelectorAll('svg')[1] as SVGElement;
    expect(chevron().getAttribute('class')).not.toContain('rotate-180');
    toggle().click();
    await settle();
    expect(chevron().getAttribute('class')).toContain('rotate-180');
  });

  it('botao tem cursor-pointer, h-[37px] e focus-visible ring', () => {
    const cls = toggle().className;
    expect(cls).toContain('cursor-pointer');
    expect(cls).toContain('h-[37px]');
    expect(cls).toContain('focus-visible:outline-2');
    expect(toggle().getAttribute('type')).toBe('button');
  });
});
