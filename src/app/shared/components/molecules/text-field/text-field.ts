import {
  ChangeDetectionStrategy,
  Component, booleanAttribute, computed, effect, input, signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { focusRing } from '../../../utils/control-styles';
import { Icon } from '../../atoms/icon/icon';
import { Input } from '../../atoms/input/input';
import { Label, LabelTone } from '../../atoms/label/label';

export type TextInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url';

@Component({
  selector: 'app-text-field',
  imports: [ReactiveFormsModule, Input, Label, Icon],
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
  readonly tone = input<LabelTone>('default');
  readonly passwordToggle = input(false, { transform: booleanAttribute });

  protected readonly passwordVisible = signal(false);

  protected readonly showToggle = computed(
    () => this.passwordToggle() && this.type() === 'password',
  );

  protected readonly effectiveType = computed<TextInputType>(() =>
    this.showToggle() && this.passwordVisible() ? 'text' : this.type(),
  );

  private readonly controlStatus = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.statusChanges.pipe(startWith(control.status))),
    ),
    { initialValue: 'VALID' },
  );

  protected readonly controlDisabled = computed(() => this.controlStatus() === 'DISABLED');

  constructor() {
    // Ao desativar o toggle (type mudou / passwordToggle off), volta a ocultar.
    effect(() => {
      if (!this.showToggle()) {
        this.passwordVisible.set(false);
      }
    });
  }

  protected toggleVisibility(): void {
    this.passwordVisible.update((visible) => !visible);
  }

  protected readonly inputId = computed(() => `${this.fieldId()}--input`);
  protected readonly hintId = computed(() => `${this.fieldId()}--hint`);
  protected readonly errorId = computed(() => `${this.fieldId()}--error`);

  protected readonly hintText = computed(() => this.hint()?.trim() || null);
  protected readonly errorText = computed(() => this.error()?.trim() || null);

  protected readonly messageClass = computed(() =>
    this.tone() === 'on-dark'
      ? 'm-0 text-[11px] leading-[15px] text-text-on-dark'
      : 'm-0 text-[11px] leading-[15px] text-text-muted',
  );

  protected readonly errorClass = computed(() =>
    this.tone() === 'on-dark'
      ? 'm-0 text-[11px] leading-[15px] font-semibold text-text-on-dark'
      : this.messageClass(),
  );

  protected readonly inputClass = computed(() => {
    const toneClass = this.tone() === 'on-dark' ? 'focus-visible:outline-brand-off-white' : '';
    return this.showToggle() ? `${toneClass} pr-[32px]`.trim() : toneClass;
  });

  protected readonly toggleClass = computed(() => {
    const color = this.tone() === 'on-dark' ? 'text-text-on-dark' : 'text-secondary';
    return (
      'absolute right-[6px] top-[7px] inline-flex min-h-[24px] min-w-[24px] ' +
      'items-center justify-center cursor-pointer disabled:cursor-not-allowed ' +
      `disabled:opacity-50 ${color} ${focusRing}`
    );
  });

  protected readonly describedBy = computed(() => {
    const ids = [
      // Se houver erro, ele é lido antes da dica.
      this.errorText() ? this.errorId() : null,
      this.hintText() ? this.hintId() : null,
    ];

    return ids.filter(Boolean).join(' ') || null;
  });
}