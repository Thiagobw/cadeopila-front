import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { Textarea } from './textarea';

@Component({
  imports: [Textarea, ReactiveFormsModule],
  template: `<app-textarea [formControl]="control" />`,
})
class HostComponent {
  control = new FormControl('inicial');
}

describe('Textarea', () => {
  let fixture: ComponentFixture<Textarea>;

  const el = () => fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Textarea, HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Textarea);
    await fixture.whenStable();
  });

  it('renderiza um <textarea>', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(el()).toBeTruthy();
  });

  it('usa 3 linhas por padrão e aceita rows', async () => {
    expect(el().rows).toBe(3);
    fixture.componentRef.setInput('rows', 5);
    await fixture.whenStable();
    expect(el().rows).toBe(5);
  });

  it('renderiza placeholder', async () => {
    fixture.componentRef.setInput('placeholder', 'Digite');
    await fixture.whenStable();
    expect(el().placeholder).toBe('Digite');
  });

  it('aria-invalid presente só quando invalid=true', async () => {
    expect(el().hasAttribute('aria-invalid')).toBe(false);
    fixture.componentRef.setInput('invalid', true);
    await fixture.whenStable();
    expect(el().getAttribute('aria-invalid')).toBe('true');
  });

  it('repassa aria-describedby', async () => {
    expect(el().hasAttribute('aria-describedby')).toBe(false);
    fixture.componentRef.setInput('aria-describedby', 'a--error a--hint');
    await fixture.whenStable();
    expect(el().getAttribute('aria-describedby')).toBe('a--error a--hint');
  });

  it('desabilita via input', async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
    expect(el().disabled).toBe(true);
  });

  it('usa resize-y, altura mínima e class do usuário sobrescreve via twMerge', async () => {
    expect(el().className).toContain('resize-y');
    expect(el().className).toContain('min-h-[65px]');
    expect(el().className).not.toContain('h-[38px]');
    fixture.componentRef.setInput('class', 'min-h-24');
    await fixture.whenStable();
    expect(el().className).toContain('min-h-24');
    expect(el().className).not.toContain('min-h-[65px]');
  });

  describe('com FormControl', () => {
    let host: ComponentFixture<HostComponent>;
    const hel = () => host.nativeElement.querySelector('textarea') as HTMLTextAreaElement;

    beforeEach(async () => {
      host = TestBed.createComponent(HostComponent);
      await host.whenStable();
    });

    it('writeValue reflete no DOM', async () => {
      expect(hel().value).toBe('inicial');
      host.componentInstance.control.setValue('novo');
      await host.whenStable();
      expect(hel().value).toBe('novo');
    });

    it('digitar dispara onChange', () => {
      hel().value = 'abc';
      hel().dispatchEvent(new Event('input'));
      expect(host.componentInstance.control.value).toBe('abc');
    });

    it('blur marca touched', () => {
      hel().dispatchEvent(new Event('blur'));
      expect(host.componentInstance.control.touched).toBe(true);
    });

    it('control.disable() desabilita', async () => {
      host.componentInstance.control.disable();
      await host.whenStable();
      expect(hel().disabled).toBe(true);
    });
  });
});
