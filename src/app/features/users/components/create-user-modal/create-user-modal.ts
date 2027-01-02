import { ChangeDetectionStrategy, Component, computed, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { AbstractControl, ValidationErrors } from '@angular/forms';
import { merge } from 'rxjs';

import { Button } from '../../../../shared/components/atoms/button/button';
import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { TextField } from '../../../../shared/components/molecules/text-field/text-field';
import { Modal } from '../../../../shared/components/organisms/modal/modal';
import { ModalFooter } from '../../../../shared/components/organisms/modal/modal-footer';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  passwordLengthValidator,
  passwordsMatchValidator,
} from '../../../../shared/utils/password-validators';

const CPF_PATTERN = /^\d{11}$/;

/** Rejeita nomes compostos so por espacos; o vazio fica a cargo de `Validators.required`. */
function nameNotBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  return typeof value === 'string' && value !== '' && value.trim() === '' ? { nameBlank: true } : null;
}

/**
 * Modal "Criar cadastro". Sempre aberto enquanto montado: quem o usa controla a montagem e reage a `dismissed`.
 * O `<form>` envolve o `<app-modal>`: o `<dialog>` continua descendente do form, entao o botao
 * `type="submit"` do rodape e o Enter em qualquer campo enviam o formulario nativamente.
 * Sem API: o envio valido apenas dispensa o modal, nada e persistido nem alterado na lista.
 */
@Component({
  selector: 'app-create-user-modal',
  imports: [ReactiveFormsModule, Button, Icon, Modal, ModalFooter, TextField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './create-user-modal.html',
  styleUrl: './create-user-modal.css',
  host: { class: 'block min-w-0' },
})
export class CreateUserModal {
  private static nextId = 0;

  /** Emitido quando o modal deve sair de cena: X, Escape, backdrop, Cancelar ou envio valido. */
  readonly dismissed = output<void>();

  protected readonly passwordHint = `De ${PASSWORD_MIN_LENGTH} a ${PASSWORD_MAX_LENGTH} caracteres`;
  protected readonly fieldIdPrefix = `create-user-${CreateUserModal.nextId++}`;

  protected readonly form = new FormGroup(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, nameNotBlankValidator],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      cpf: new FormControl('', {
        nonNullable: true,
        // TODO(api): validar digitos verificadores (modulo 11) no backend
        validators: [Validators.required, Validators.pattern(CPF_PATTERN)],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, passwordLengthValidator],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: passwordsMatchValidator('password', 'confirmPassword') },
  );

  protected readonly fields = this.form.controls;

  private readonly formEvent = toSignal(
    merge(
      this.form.events,
      this.fields.name.events,
      this.fields.email.events,
      this.fields.cpf.events,
      this.fields.password.events,
      this.fields.confirmPassword.events,
    ),
  );

  private readonly values = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  /**
   * Ha dados digitados em qualquer campo (`!== ''`: espacos contam). Usa o valor atual, e nao
   * `form.dirty`: `dirty` nunca volta a false ao apagar tudo, entao Escape/backdrop ficariam
   * bloqueados num formulario ja vazio.
   */
  protected readonly hasChanges = computed(() => Object.values(this.values()).some((v) => v !== ''));

  protected readonly errors = computed(() => {
    this.formEvent();
    const { name, email, cpf, password, confirmPassword } = this.fields;

    return {
      name:
        name.touched && (name.hasError('required') || name.hasError('nameBlank'))
          ? 'Informe o nome completo.'
          : null,

      email: !email.touched
        ? null
        : email.hasError('required')
          ? 'Informe o e-mail.'
          : email.hasError('email')
            ? 'Informe um e-mail válido.'
            : null,

      cpf: !cpf.touched
        ? null
        : cpf.hasError('required')
          ? 'Informe o CPF.'
          : cpf.hasError('pattern')
            ? 'O CPF deve ter 11 dígitos, sem pontuação.'
            : null,

      password: !password.touched
        ? null
        : password.hasError('required')
          ? 'Informe a senha.'
          : password.hasError('passwordLength')
            ? `A senha deve ter de ${PASSWORD_MIN_LENGTH} a ${PASSWORD_MAX_LENGTH} caracteres.`
            : null,

      confirmPassword: !confirmPassword.touched
        ? null
        : confirmPassword.hasError('required')
          ? 'Confirme a senha.'
          : this.form.hasError('passwordMismatch')
            ? 'As senhas não coincidem.'
            : null,
    };
  });

  protected submit(): void {
    this.form.markAllAsTouched();
    if (!this.form.valid) return;

    // TODO(api): enviar o cadastro ao backend
    this.dismissed.emit();
  }
}
