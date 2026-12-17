import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { Input } from './input';

@Component({
  imports: [Input, ReactiveFormsModule],
  template: `<app-input [formControl]="control" />`,
})
class HostComponent {
  control = new FormControl('inicial');
}

describe('Input', () => {
  let fixture: ComponentFixture<Input>;

  const el = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Input, HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Input);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('usa type text por padrão', () => {
    expect(el().type).toBe('text');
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

  it('desabilita via input', async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
    expect(el().disabled).toBe(true);
  });

  it('aplica classes base e class do usuário sobrescreve via twMerge', async () => {
    expect(el().className).toContain('h-[38px]');
    fixture.componentRef.setInput('class', 'h-10');
    await fixture.whenStable();
    expect(el().className).toContain('h-10');
    expect(el().className).not.toContain('h-[38px]');
  });

  describe('com FormControl', () => {
    let host: ComponentFixture<HostComponent>;
    const hel = () => host.nativeElement.querySelector('input') as HTMLInputElement;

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

    it('setDisabledState desabilita', async () => {
      host.componentInstance.control.disable();
      await host.whenStable();
      expect(hel().disabled).toBe(true);
    });
  });
});
