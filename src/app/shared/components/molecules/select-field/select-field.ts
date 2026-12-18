import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Label } from '../../atoms/label/label';
import { Select } from '../../atoms/select/select';

export type SelectOption = {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
};

@Component({
  selector: 'app-select-field',
  imports: [ReactiveFormsModule, Label, Select],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './select-field.html',
  styleUrl: './select-field.css',
  host: {
    class: 'block min-w-0',
  },
})

export class SelectField {
  readonly fieldId = input.required<string>();
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<string>>();
  readonly options = input.required<readonly SelectOption[]>();

  readonly name = input<string | null>(null);
  readonly placeholder = input('Selecione uma opção');
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);

  protected readonly selectId = computed(() => `${this.fieldId()}--select`);
  protected readonly hintId = computed(() => `${this.fieldId()}--hint`);
  protected readonly errorId = computed(() => `${this.fieldId()}--error`);

  protected readonly hintText = computed(() => this.hint()?.trim() || null);
  protected readonly errorText = computed(() => this.error()?.trim() || null);

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];

    // Se houver erro, ele é lido antes da dica.
    if (this.errorText()) ids.push(this.errorId());
    if (this.hintText()) ids.push(this.hintId());

    return ids.length ? ids.join(' ') : null;
  });
}
