import { ChangeDetectionStrategy, Component, computed, input, signal, type OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { merge } from 'rxjs';

import { Button } from '../../../../shared/components/atoms/button/button';
import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { TextField } from '../../../../shared/components/molecules/text-field/text-field';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  passwordLengthValidator,
  passwordsMatchValidator,
} from '../../../../shared/utils/password-validators';
import type { UserProfile } from '../../profile.models';
import { profileNameValidator } from '../../profile.utils';
import { ChangePassword } from '../change-password/change-password';
import { ProfileCpfStrip } from '../profile-cpf-strip/profile-cpf-strip';

const PASSWORD_LENGTH_MESSAGE = `A senha deve ter de ${PASSWORD_MIN_LENGTH} a ${PASSWORD_MAX_LENGTH} caracteres.`;
const newPasswordsMatch = passwordsMatchValidator('newPassword', 'confirmNewPassword');
const EMPTY_PASSWORDS = { newPassword: '', confirmNewPassword: '' } as const;

/** Cartão "Dados pessoais": nome, e-mail, CPF (somente leitura) e troca opcional de senha. */
@Component({
  selector: 'app-profile-personal-card',
  imports: [ReactiveFormsModule, Button, ChangePassword, Icon, ProfileCpfStrip, TextField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-personal-card.html',
  styleUrl: './profile-personal-card.css',
  host: { class: 'block min-w-0' },
})
export class ProfilePersonalCard implements OnInit {
  readonly profile = input.required<UserProfile>();

  protected readonly passwordExpanded = signal(false);

  /**
   * Estratégia dos validadores de senha: o sub-grupo `password` nasce desabilitado (recolhido) e
   * um grupo desabilitado não entra em `form.valid`. Ao expandir, `enable()`; ao recolher,
   * `reset()` + `disable()`. Assim Nome/E-mail validam sozinhos sem `effect` para sincronizar.
   */
  protected readonly form = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, profileNameValidator],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormGroup(
      {
        newPassword: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, passwordLengthValidator],
        }),
        confirmNewPassword: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required],
        }),
      },
      { validators: newPasswordsMatch },
    ),
  });

  protected readonly fields = this.form.controls;
  protected readonly passwordFields = this.form.controls.password.controls;

  private readonly formEvent = toSignal(
    merge(
      this.form.events,
      this.fields.fullName.events,
      this.fields.email.events,
      this.fields.password.events,
      this.passwordFields.newPassword.events,
      this.passwordFields.confirmNewPassword.events,
    ),
  );

  protected readonly errors = computed(() => {
    this.formEvent();
    const { fullName, email, password } = this.fields;
    const { newPassword, confirmNewPassword } = this.passwordFields;
    const passwordActive = password.enabled;

    return {
      fullName: fullName.touched && fullName.invalid ? 'Informe seu nome completo.' : null,

      email: !email.touched
        ? null
        : email.hasError('required')
          ? 'Informe seu e-mail.'
          : email.hasError('email')
            ? 'Informe um e-mail válido.'
            : null,

      newPassword:
        !passwordActive || !newPassword.touched
          ? null
          : newPassword.hasError('required')
            ? 'Informe a nova senha.'
            : newPassword.hasError('passwordLength')
              ? PASSWORD_LENGTH_MESSAGE
              : null,

      confirmNewPassword:
        !passwordActive || !confirmNewPassword.touched
          ? null
          : confirmNewPassword.hasError('required')
            ? 'Confirme a nova senha.'
            : password.hasError('passwordMismatch')
              ? 'As senhas não coincidem.'
              : null,
    };
  });

  constructor() {
    this.form.controls.password.disable();
  }

  ngOnInit(): void {
    // `profile` é input obrigatório: só pode ser lido depois da criação do componente.
    this.restoreProfile();
  }

  protected onPasswordExpandedChange(expanded: boolean): void {
    this.passwordExpanded.set(expanded);
    if (expanded) {
      this.form.controls.password.enable();
      this.form.controls.password.markAsUntouched();
    } else {
      this.resetPassword();
    }
  }

  protected cancel(): void {
    this.restoreProfile();
    this.passwordExpanded.set(false);
    this.resetPassword();
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    if (!this.form.valid) return;
    // TODO(api): enviar alterações (nome, e-mail e, se expandido, nova senha).
  }

  private restoreProfile(): void {
    const { fullName, email } = this.profile();
    this.fields.fullName.reset(fullName);
    this.fields.email.reset(email);
  }

  private resetPassword(): void {
    this.form.controls.password.reset({ ...EMPTY_PASSWORDS });
    this.form.controls.password.disable();
  }
}
