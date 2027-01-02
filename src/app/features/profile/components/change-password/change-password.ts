import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import type { FormControl } from '@angular/forms';

import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { TextField } from '../../../../shared/components/molecules/text-field/text-field';
import { focusRing } from '../../../../shared/utils/control-styles';

/**
 * Seção recolhível "Alterar senha" (Figma 216:2093).
 * O estado expandido é um `model` (two-way); o painel fica sempre no DOM para que
 * `aria-controls` aponte para um id existente, e os campos só existem quando expandido.
 */
@Component({
  selector: 'app-change-password',
  imports: [Icon, TextField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './change-password.html',
  styleUrl: './change-password.css',
  host: { class: 'block min-w-0' },
})
export class ChangePassword {
  /** Prefixo dos ids derivados (painel e campos). */
  readonly fieldId = input.required<string>();
  readonly newPassword = input.required<FormControl<string>>();
  readonly confirmNewPassword = input.required<FormControl<string>>();
  readonly newPasswordError = input<string | null>(null);
  readonly confirmNewPasswordError = input<string | null>(null);
  readonly expanded = model(false);

  protected readonly focusRing = focusRing;
  protected readonly panelId = computed(() => `${this.fieldId()}--panel`);
  protected readonly newId = computed(() => `${this.fieldId()}-new`);
  protected readonly confirmId = computed(() => `${this.fieldId()}-confirm`);

  protected toggle(): void {
    this.expanded.set(!this.expanded());
  }
}
