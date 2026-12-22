import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Checkbox } from '../../atoms/checkbox/checkbox';
import { Label, LabelTone } from '../../atoms/label/label';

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
  readonly tone = input<LabelTone>('default');

  protected readonly inputId = computed(() => `${this.fieldId()}--input`);
  protected readonly hintId = computed(() => `${this.fieldId()}--hint`);
  protected readonly errorId = computed(() => `${this.fieldId()}--error`);

  protected readonly hintText = computed(() => this.hint()?.trim() || null);
  protected readonly errorText = computed(() => this.error()?.trim() || null);

  protected readonly messageClass = computed(() =>
    this.tone() === 'on-dark'
      ? 'm-0 mt-[5px] text-[11px] leading-[15px] text-text-on-dark'
      : 'm-0 mt-[5px] text-[11px] leading-[15px] text-text-muted',
  );

  protected readonly errorClass = computed(() =>
    this.tone() === 'on-dark'
      ? 'm-0 mt-[5px] text-[11px] leading-[15px] font-semibold text-text-on-dark'
      : this.messageClass(),
  );

  // userClass do atom vai para o wrapper; a variante alcanca o <input> interno.
  protected readonly checkboxClass = computed(() =>
    this.tone() === 'on-dark'
      ? 'shrink-0 [&_input]:focus-visible:outline-brand-off-white'
      : 'shrink-0',
  );

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];

    // Se houver erro, ele é lido antes da dica.
    if (this.errorText()) ids.push(this.errorId());
    if (this.hintText()) ids.push(this.hintId());

    return ids.length ? ids.join(' ') : null;
  });
}