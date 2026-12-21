import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SignupForm, SignupPayload } from './signup-form';

@Component({
  imports: [SignupForm],
  template: `
    <app-signup-form
      formId="t"
      [isLoading]="loading()"
      (submitted)="payloads.push($event)"
    />
  `,
})
class Host {
  readonly loading = signal(false);
  readonly payloads: SignupPayload[] = [];
}

describe('SignupForm submit button', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  const inner = () => el.querySelector('app-button button') as HTMLButtonElement;

  it('usa app-button com botao interno type=submit e sem atributo appButton', () => {
    expect(inner()).toBeTruthy();
    expect(inner().type).toBe('submit');
    expect(el.querySelector('[appButton]')).toBeNull();
  });

  it('desabilita o botao interno durante isLoading', async () => {
    expect(inner().disabled).toBe(false);
    fixture.componentInstance.loading.set(true);
    await fixture.whenStable();
    expect(inner().disabled).toBe(true);
    expect(inner().textContent).toContain('Criando conta…');
  });

  it('emite submitted ao clicar no botao com formulario valido', async () => {
    const set = (name: string, value: string) => {
      const input = el.querySelector(`input[name="${name}"]`) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    set('fullName', ' Ana Silva ');
    set('email', 'a@b.com');
    set('password', 'segredo');
    set('confirmPassword', 'segredo');
    await fixture.whenStable();
    inner().click();
    await fixture.whenStable();
    expect(fixture.componentInstance.payloads).toEqual([
      { fullName: 'Ana Silva', email: 'a@b.com', password: 'segredo' },
    ]);
  });
});
