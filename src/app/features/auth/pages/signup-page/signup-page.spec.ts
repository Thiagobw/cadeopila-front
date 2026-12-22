import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { SignupPage } from './signup-page';

describe('SignupPage', () => {
  let fixture: ComponentFixture<SignupPage>;
  let el: HTMLElement;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignupPage],
      providers: [provideRouter([])],
    }).compileComponents();
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(SignupPage);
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

  it('renders the intro and the signup form in the on-dark tone', () => {
    expect(el.querySelector('p')!.textContent).toContain('Preencha os dados para criar sua conta.');
    expect(el.querySelector('app-signup-form form')!.getAttribute('data-tone')).toBe('on-dark');
  });

  it('points the demo link to the landing', () => {
    expect(el.querySelector('.signup-form__demo')!.getAttribute('href')).toBe('/');
  });

  it('shows validation errors on an invalid submit and no pending message', async () => {
    await submit();
    expect(el.querySelectorAll('[id$="--error"]').length).toBeGreaterThan(0);
    expect(el.textContent).not.toContain('integração com a API');
  });

  it('valid submit shows the honest pending-integration message, no loading, no navigation', async () => {
    const nav = vi.spyOn(router, 'navigateByUrl');
    const navigate = vi.spyOn(router, 'navigate');
    set('fullName', 'Ana Silva');
    set('email', 'a@b.com');
    set('password', 'Segredo123!');
    set('confirmPassword', 'Segredo123!');
    await submit();
    expect(el.querySelector('.signup-form__error')!.textContent).toContain(
      'A integração com a API ainda não foi concluída',
    );
    expect(el.querySelector('app-button button')!.hasAttribute('disabled')).toBe(false);
    expect(nav).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });
});
