import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { focusRing } from '../../../utils/control-styles';
import { cx } from '../../../utils/cx';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-checkbox',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Checkbox),
      multi: true,
    },
  ],
  host: {
    class: 'contents',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})

export class Checkbox implements ControlValueAccessor {
  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly value = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly ariaDescribedBy = input<string | null | undefined>(undefined, {
    alias: 'aria-describedby',
  });
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly userClass = input<string>('', { alias: 'class' });

  readonly checked = model<boolean>(false);

  private readonly formDisabled = signal(false);
  private onChange: (value: boolean) => void = () => { };
  private onTouched: () => void = () => { };

  protected readonly isDisabled = computed(
    () => this.disabled() || this.formDisabled(),
  );

  protected readonly wrapperClass = computed(() =>
    cx('relative inline-flex size-[18px] shrink-0', this.userClass()),
  );

  protected readonly inputClass = computed(() =>
    cx(
      'peer m-0 size-full cursor-pointer appearance-none',
      'rounded-sm border border-secondary bg-surface',
      'checked:bg-secondary disabled:cursor-not-allowed',
      'disabled:bg-disabled disabled:checked:bg-secondary',
      'forced-colors:appearance-auto',
      focusRing,
    ),
  );

  protected handleChange(event: Event): void {
    const nextChecked = (event.target as HTMLInputElement).checked;
    this.checked.set(nextChecked);
    this.onChange(nextChecked);
  }

  protected handleBlur(): void {
    this.onTouched();
  }

  writeValue(value: boolean | null): void {
    this.checked.set(Boolean(value));
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}