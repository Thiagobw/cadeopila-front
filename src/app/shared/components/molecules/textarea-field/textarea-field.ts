import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Label } from '../../atoms/label/label';
import { Textarea } from '../../atoms/textarea/textarea';

@Component({
  selector: 'app-textarea-field',
  imports: [ReactiveFormsModule, Textarea, Label],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './textarea-field.html',
  styleUrl: './textarea-field.css',
  host: {
    class: 'block min-w-0',
  },
})

export class TextareaField {
  readonly fieldId = input.required<string>();
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<string>>();

  readonly name = input<string | null>(null);
  readonly placeholder = input<string | null>(null);
  readonly hint = input<string | null>(null);
  readonly error = input<string | null>(null);
  readonly rows = input<number>(3);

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
