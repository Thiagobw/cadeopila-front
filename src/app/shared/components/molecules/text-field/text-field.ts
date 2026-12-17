import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Input } from '../../atoms/input/input';
import { Label } from '../../atoms/label/label';

export type TextInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url';

@Component({
  selector: 'app-text-field',
  imports: [ReactiveFormsModule, Input, Label],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './text-field.html',
  styleUrl: './text-field.css',
  host: {
    class: 'block min-w-0',
  },
})

export class TextField {
  readonly fieldId = input.required<string>();
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<string>>();

  readonly type = input<TextInputType>('text');
  readonly name = input<string | null>(null);
  readonly placeholder = input<string | null>(null);
  readonly autocomplete = input<string | null>(null);
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);

  protected readonly inputId = computed(() => `${this.fieldId()}--input`);
  protected readonly hintId = computed(() => `${this.fieldId()}--hint`);
  protected readonly errorId = computed(() => `${this.fieldId()}--error`);

  protected readonly hintText = computed(() => this.hint()?.trim() || null);
  protected readonly errorText = computed(() => this.error()?.trim() || null);

  protected readonly describedBy = computed(() => {
    const ids = [
      // Se houver erro, ele é lido antes da dica.
      this.errorText() ? this.errorId() : null,
      this.hintText() ? this.hintId() : null,
    ];

    return ids.filter(Boolean).join(' ') || null;
  });
}