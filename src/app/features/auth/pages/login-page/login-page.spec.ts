import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let el: HTMLElement;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([])],
    }).compileComponents();
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(LoginPage);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  const set = (name: string, value: string) => {
    const input = el.querySelector(`input[name="${name}"]`) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const submit = async () => {
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  it('renders the intro and the login form in the on-dark tone', () => {
    expect(el.querySelector('p')!.textContent).toContain('Acesse sua conta para continuar.');
    expect(el.querySelector('app-login-form form')!.getAttribute('data-tone')).toBe('on-dark');
  });

  it('points recovery to the auth forgot-password route and demo to the landing', () => {
    expect(el.querySelector('.login-form__recovery')!.getAttribute('href')).toBe('/auth/forgot-password');
    expect(el.querySelector('.login-form__demo')!.getAttribute('href')).toBe('/');
  });

  it('shows validation errors on an invalid submit and no pending message', async () => {
    await submit();
    expect(el.textContent).toContain('Informe seu e-mail.');
    expect(el.textContent).not.toContain('integração com a API');
  });

  it('valid submit shows the honest pending-integration message, no loading, no navigation', async () => {
    const nav = vi.spyOn(router, 'navigateByUrl');
    const navigate = vi.spyOn(router, 'navigate');
    set('email', 'a@b.com');
    set('password', 'segredo');
    await submit();
    expect(el.querySelector('.login-form__error')!.textContent).toContain(
      'A integração com a API ainda não foi concluída',
    );
    expect(el.querySelector('app-button button')!.hasAttribute('disabled')).toBe(false);
    expect(el.querySelector('form')!.getAttribute('aria-busy')).toBeNull();
    expect(nav).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });
});
