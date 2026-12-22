import {
  booleanAttribute, ChangeDetectionStrategy,
  Component, computed, input, output,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl, FormGroup,
  ReactiveFormsModule, Validators,
} from '@angular/forms';
import type { ValidatorFn } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { merge } from 'rxjs';
import { Button } from '../../atoms/button/button';
import { Icon } from '../../atoms/icon/icon';
import type { LabelTone } from '../../atoms/label/label';
import { TextField } from '../../molecules/text-field/text-field';

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
}

const passwordsMatch: ValidatorFn = (group) => {
  const password = group.get('password')?.value;
  const confirmation = group.get('confirmPassword')?.value;

  // Os validadores de cada campo já tratam valores vazios.
  return password && confirmation && password !== confirmation
    ? { passwordMismatch: true }
    : null;
};

@Component({
  selector: 'app-signup-form',
  imports: [ReactiveFormsModule, RouterLink, Button, Icon, TextField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './signup-form.html',
  styleUrl: './signup-form.css',
})
export class SignupForm {
  readonly formId = input.required<string>();
  readonly isLoading = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | null>(null);
  readonly demoRoute = input('/demo');
  readonly tone = input<LabelTone>('default');

  protected readonly submitClass = computed(() =>
    this.tone() === 'on-dark' ? 'focus-visible:outline-brand-off-white' : '',
  );

  readonly submitted = output<SignupPayload>();

  protected readonly form = new FormGroup(
    {
      fullName: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/\S/)],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: passwordsMatch },
  );

  protected readonly fields = this.form.controls;

  protected readonly fieldIds = computed(() => ({
    fullName: `${this.formId()}-name`,
    email: `${this.formId()}-email`,
    password: `${this.formId()}-password`,
    confirmPassword: `${this.formId()}-confirm-password`,
  }));

  private readonly formEvent = toSignal(
    merge(
      this.form.events,
      this.fields.fullName.events,
      this.fields.email.events,
      this.fields.password.events,
      this.fields.confirmPassword.events,
    ),
  );

  protected readonly errors = computed(() => {
    this.formEvent();
    const { fullName, email, password, confirmPassword } = this.fields;

    return {
      fullName:
        fullName.touched && fullName.invalid
          ? 'Informe seu nome completo.'
          : null,

      email: !email.touched
        ? null
        : email.hasError('required')
          ? 'Informe seu e-mail.'
          : email.hasError('email')
            ? 'Informe um e-mail válido.'
            : null,

      password:
        password.touched && password.hasError('required')
          ? 'Informe sua senha.'
          : null,

      confirmPassword: !confirmPassword.touched
        ? null
        : confirmPassword.hasError('required')
          ? 'Confirme sua senha.'
          : this.form.hasError('passwordMismatch')
            ? 'As senhas não coincidem.'
            : null,
    };
  });

  protected readonly submitError = computed(
    () => this.errorMessage()?.trim() || null,
  );

  protected submit(): void {
    if (this.isLoading()) return;

    this.form.markAllAsTouched();
    if (!this.form.valid) return;

    const { fullName, email, password } = this.form.getRawValue();
    this.submitted.emit({
      fullName: fullName.trim(),
      email,
      password,
    });
  }
}
