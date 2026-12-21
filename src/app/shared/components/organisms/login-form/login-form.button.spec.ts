import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LoginForm, LoginPayload } from './login-form';

@Component({
  imports: [LoginForm],
  template: `
    <app-login-form
      formId="t"
      [isLoading]="loading()"
      (submitted)="payloads.push($event)"
    />
  `,
})
class Host {
  readonly loading = signal(false);
  readonly payloads: LoginPayload[] = [];
}

describe('LoginForm submit button', () => {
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
    expect(inner().textContent).toContain('Entrando…');
  });

  it('emite submitted ao clicar no botao com formulario valido', async () => {
    const set = (id: string, value: string) => {
      const input = el.querySelector(`input[name="${id}"]`) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    set('email', 'a@b.com');
    set('password', 'segredo');
    await fixture.whenStable();
    inner().click();
    await fixture.whenStable();
    expect(fixture.componentInstance.payloads).toEqual([
      { email: 'a@b.com', password: 'segredo', remember: false },
    ]);
  });
});
