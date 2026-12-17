import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Checkbox } from '../../atoms/checkbox/checkbox';
import { Label } from '../../atoms/label/label';

@Component({
  selector: 'app-checkbox-field',
  imports: [ReactiveFormsModule, Checkbox, Label],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkbox-field.html',
  styleUrl: './checkbox-field.css',
  host: {
    class: 'block min-w-0',
  },
})

export class CheckboxField {
  readonly fieldId = input.required<string>();
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<boolean>>();

  readonly name = input<string | null>(null);
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);

  protected readonly inputId = computed(() => `${this.fieldId()}--input`);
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