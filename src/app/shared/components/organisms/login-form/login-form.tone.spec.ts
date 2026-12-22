import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LoginForm } from './login-form';

@Component({
  imports: [LoginForm],
  template: `
    <app-login-form
      formId="t"
      [tone]="tone()"
      [errorMessage]="error()"
      forgotPasswordRoute="/auth/forgot-password"
      demoRoute="/"
    />
  `,
})
class Host {
  readonly tone = signal<'default' | 'on-dark'>('default');
  readonly error = signal<string | null>(null);
}

describe('LoginForm tone', () => {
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

  const labels = () => Array.from(el.querySelectorAll('label'));
  const form = () => el.querySelector('form') as HTMLFormElement;

  it('default tone keeps default labels and no on-dark marker', () => {
    expect(labels().length).toBe(3);
    labels().forEach((l) => {
      expect(l.classList).toContain('text-text-main');
      expect(l.classList).not.toContain('text-text-on-dark');
    });
    expect(form().getAttribute('data-tone')).toBe('default');
  });

  it('on-dark tone reaches every text-field and checkbox-field label', async () => {
    fixture.componentInstance.tone.set('on-dark');
    await fixture.whenStable();
    labels().forEach((l) => expect(l.classList).toContain('text-text-on-dark'));
    expect(form().getAttribute('data-tone')).toBe('on-dark');
  });

  it('on-dark tone makes validation messages readable', async () => {
    fixture.componentInstance.tone.set('on-dark');
    await fixture.whenStable();
    (form().querySelector('input[name="email"]') as HTMLInputElement).dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    const err = el.querySelector('[id$="email--error"]') as HTMLElement;
    expect(err).toBeTruthy();
    expect(err.classList).toContain('text-text-on-dark');
  });

  it('keeps recovery and demo links pointing to the given routes', () => {
    expect(el.querySelector('.login-form__recovery')!.getAttribute('href')).toBe('/auth/forgot-password');
    expect(el.querySelector('.login-form__demo')!.getAttribute('href')).toBe('/');
  });

  const submit = () => el.querySelector('button[type="submit"]') as HTMLButtonElement;

  it('default tone keeps the standard focus ring on submit', () => {
    expect(submit().classList).toContain('focus-visible:outline-focus');
    expect(submit().classList).not.toContain('focus-visible:outline-brand-off-white');
  });

  it('on-dark tone swaps the submit focus ring to off-white', async () => {
    fixture.componentInstance.tone.set('on-dark');
    await fixture.whenStable();
    expect(submit().classList).toContain('focus-visible:outline-brand-off-white');
    expect(submit().classList).not.toContain('focus-visible:outline-focus');
  });
});
