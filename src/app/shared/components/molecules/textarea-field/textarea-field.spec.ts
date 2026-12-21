import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { TextareaField } from './textarea-field';

@Component({
  imports: [TextareaField],
  template: `<app-textarea-field
    fieldId="desc"
    label="Descrição (opcional)"
    [control]="control"
    [hint]="hint"
    [error]="error"
    [rows]="rows"
  />`,
})
class HostComponent {
  control = new FormControl('', { nonNullable: true });
  hint: string | null = null;
  error: string | null = null;
  rows = 3;
}

describe('TextareaField', () => {
  let fixture: ComponentFixture<HostComponent>;
  const q = <T extends Element>(s: string) =>
    fixture.nativeElement.querySelector(s) as T | null;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextareaField, HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
  });

  const update = async (patch: Partial<HostComponent>) => {
    Object.assign(fixture.componentInstance, patch);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
  };

  it('associa label ao textarea via for/id', () => {
    const textarea = q<HTMLTextAreaElement>('textarea')!;
    expect(textarea.id).toBe('desc--input');
    expect(q<HTMLLabelElement>('label')!.htmlFor).toBe('desc--input');
    expect(q('label')!.textContent).toContain('Descrição (opcional)');
  });

  it('propaga digitação ao FormControl', () => {
    const textarea = q<HTMLTextAreaElement>('textarea')!;
    textarea.value = 'oi';
    textarea.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.control.value).toBe('oi');
  });

  it('repassa rows', async () => {
    expect(q<HTMLTextAreaElement>('textarea')!.rows).toBe(3);
    await update({ rows: 6 });
    expect(q<HTMLTextAreaElement>('textarea')!.rows).toBe(6);
  });

  it('sem hint/error não renderiza mensagens nem describedby', () => {
    expect(q('#desc--hint')).toBeNull();
    expect(q('#desc--error')).toBeNull();
    expect(q('textarea')!.hasAttribute('aria-describedby')).toBe(false);
    expect(q('textarea')!.hasAttribute('aria-invalid')).toBe(false);
  });

  it('renderiza hint com id e describedby', async () => {
    await update({ hint: 'Dica' });
    expect(q('#desc--hint')!.textContent).toContain('Dica');
    expect(q('textarea')!.getAttribute('aria-describedby')).toBe('desc--hint');
  });

  it('error prioriza describedby antes de hint e marca invalid', async () => {
    await update({ hint: 'Dica', error: 'Erro' });
    expect(q('#desc--error')!.textContent).toContain('Erro');
    expect(q('textarea')!.getAttribute('aria-describedby')).toBe('desc--error desc--hint');
    expect(q('textarea')!.getAttribute('aria-invalid')).toBe('true');
  });
});
