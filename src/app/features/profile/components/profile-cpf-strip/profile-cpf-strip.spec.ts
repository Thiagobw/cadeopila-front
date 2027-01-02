import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileCpfStrip } from './profile-cpf-strip';

describe('ProfileCpfStrip', () => {
  let fixture: ComponentFixture<ProfileCpfStrip>;
  let el: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileCpfStrip);
    fixture.componentRef.setInput('maskedCpf', '***.***.***-01');
    fixture.detectChanges();
    el = fixture.nativeElement as HTMLElement;
  });

  it('exibe rotulo CPF, valor mascarado e "Não editável"', () => {
    const text = el.textContent ?? '';
    expect(text).toContain('CPF');
    expect(text).toContain('***.***.***-01');
    expect(text).toContain('Não editável');
  });

  it('nao usa input (nem readonly)', () => {
    expect(el.querySelector('input')).toBeNull();
  });

  it('icone lock e decorativo (aria-hidden)', () => {
    const svg = el.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('width')).toBe('15');
  });

  it('usa fundo background, raio 8 e padding 10 sem overflow-hidden', () => {
    const strip = el.querySelector('div') as HTMLElement;
    expect(strip.className).toContain('bg-background');
    expect(strip.className).toContain('rounded-[8px]');
    expect(strip.className).toContain('p-[10px]');
    expect(strip.className).not.toContain('overflow-hidden');
  });
});
