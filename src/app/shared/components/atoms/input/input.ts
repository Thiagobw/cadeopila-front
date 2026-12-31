import {
  booleanAttribute, ChangeDetectionStrategy, Component,
  computed, forwardRef, input, model, signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { focusRing, controlBase } from '../../../utils/control-styles';
import { cx } from '../../../utils/cx';

@Component({
  selector: 'app-input',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input.html',
  styleUrl: './input.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Input),
      multi: true,
    },
  ],
  host: {
    class: 'contents',
    '[attr.id]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})

export class Input implements ControlValueAccessor {
  readonly type = input<string>('text');
  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly autocomplete = input<string | undefined>(undefined);
  readonly inputmode = input<string | undefined>(undefined);
  readonly maxlength = input<number | undefined>(undefined);
  readonly placeholder = input<string>('');
  readonly required = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly userClass = input<string>('', { alias: 'class' });

  readonly ariaDescribedBy = input<string | null | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  readonly value = model<string>('');

  private readonly formDisabled = signal(false);
  private onChange: (value: string) => void = () => { };
  private onTouched: () => void = () => { };

  protected readonly isDisabled = computed(
    () => this.disabled() || this.formDisabled(),
  );

  protected readonly computedClass = computed(() =>
    cx(
      controlBase,
      'placeholder:text-text-muted placeholder:opacity-100',
      focusRing,
      this.userClass(),
    ),
  );

  protected onInput(event: Event): void {
    const nextValue = (event.target as HTMLInputElement).value;
    this.value.set(nextValue);
    this.onChange(nextValue);
  }

  protected onBlur(): void {
    this.onTouched();
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}