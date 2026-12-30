import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { controlBase, focusRing } from '../../../utils/control-styles';
import { cx } from '../../../utils/cx';
import { Icon, IconName } from '../icon/icon';

@Component({
  selector: 'app-select',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './select.html',
  styleUrl: './select.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Select),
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

export class Select implements ControlValueAccessor {
  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly autocomplete = input<string | undefined>(undefined);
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
  readonly leadingIcon = input<IconName | undefined>(undefined);
  readonly size = input<'default' | 'compact'>('default');

  readonly value = model<string | null | undefined>(undefined);

  private readonly selectRef =
    viewChild<ElementRef<HTMLSelectElement>>('selectRef');
  private readonly formDisabled = signal(false);
  private onChange: (value: string) => void = () => { };
  private onTouched: () => void = () => { };

  protected readonly isDisabled = computed(
    () => this.disabled() || this.formDisabled(),
  );

  protected readonly compactChevron = computed(
    () => this.size() === 'compact' || this.leadingIcon() !== undefined,
  );

  protected readonly computedClass = computed(() =>
    cx(
      controlBase,
      'appearance-none pr-9 forced-colors:appearance-auto',
      this.size() === 'compact' && 'h-[32px] text-[12px] leading-[16px] px-[9px] pr-[8px]',
      this.leadingIcon() && 'pl-[32px]',
      focusRing,
      this.userClass(),
    ),
  );

  constructor() {
    effect(() => {
      const currentValue = this.value();
      const el = this.selectRef()?.nativeElement;

      if (el && currentValue !== undefined) {
        el.value = currentValue ?? '';
      }
    });
  }

  protected handleChange(event: Event): void {
    const nextValue = (event.target as HTMLSelectElement).value;
    this.value.set(nextValue);
    this.onChange(nextValue);
  }

  protected handleBlur(): void {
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