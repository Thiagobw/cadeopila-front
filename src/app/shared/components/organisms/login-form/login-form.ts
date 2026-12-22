import {
  booleanAttribute, ChangeDetectionStrategy,
  Component, computed, input, output,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl, FormGroup,
  ReactiveFormsModule, Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Button } from '../../atoms/button/button';
import { Icon } from '../../atoms/icon/icon';
import type { LabelTone } from '../../atoms/label/label';
import { CheckboxField } from '../../molecules/checkbox-field/checkbox-field';
import { TextField } from '../../molecules/text-field/text-field';

export interface LoginPayload {
  email: string;
  password: string;
  remember: boolean;
}

@Component({
  selector: 'app-login-form',
  imports: [ReactiveFormsModule, RouterLink,
    Button, Icon, CheckboxField, TextField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login-form.html',
  styleUrl: './login-form.css',
})

export class LoginForm {
  readonly formId = input.required<string>();
  readonly isLoading = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | null>(null);
  readonly forgotPasswordRoute = input('/recuperar-senha');
  readonly demoRoute = input('/demo');
  readonly tone = input<LabelTone>('default');

  protected readonly submitClass = computed(() =>
    this.tone() === 'on-dark' ? 'focus-visible:outline-brand-off-white' : '',
  );

  readonly submitted = output<LoginPayload>();

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    remember: new FormControl(false, { nonNullable: true }),
  });

  protected readonly fields = this.form.controls;

  protected readonly fieldIds = computed(() => ({
    email: `${this.formId()}-email`,
    password: `${this.formId()}-password`,
    remember: `${this.formId()}-remember`,
  }));

  // Reavalia as mensagens quando os controles mudam, inclusive no blur.
  private readonly emailEvents = toSignal(this.fields.email.events);
  private readonly passwordEvents = toSignal(this.fields.password.events);

  protected readonly emailError = computed(() => {
    this.emailEvents();
    const field = this.fields.email;

    if (!field.touched) return null;
    if (field.hasError('required')) return 'Informe seu e-mail.';
    if (field.hasError('email')) return 'Informe um e-mail válido.';
    return null;
  });

  protected readonly passwordError = computed(() => {
    this.passwordEvents();
    const field = this.fields.password;

    return field.touched && field.hasError('required')
      ? 'Informe sua senha.'
      : null;
  });

  protected readonly submitError = computed(
    () => this.errorMessage()?.trim() || null,
  );

  protected submit(): void {
    if (this.isLoading()) return;

    this.form.markAllAsTouched();
    if (!this.form.valid) return;

    const { email, password, remember } = this.form.getRawValue();
    this.submitted.emit({ email, password, remember });
  }
}