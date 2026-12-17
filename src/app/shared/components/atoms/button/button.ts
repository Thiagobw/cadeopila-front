import {
  Component, booleanAttribute,
  ChangeDetectionStrategy,
  computed,
  input
} from '@angular/core';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cx(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

const buttonVariants = {
  primary:
    'min-h-[41px] border-0 bg-primary text-text-on-primary ' +
    'enabled:hover:bg-primary-hover enabled:hover:underline',
  secondary:
    'min-h-[43px] border border-secondary bg-surface text-text-main ' +
    'enabled:hover:bg-surface-hover',
} as const;
export type ButtonVariant = keyof typeof buttonVariants;

@Component({
  selector: 'app-button',
  imports: [],
  templateUrl: './button.html',
  styleUrl: './button.css',
  host: {
    // Evita que o <app-button> quebre layouts flex/grid ou classes como w-full
    class: 'contents',
  },
})

export class Button {

  readonly variant = input<ButtonVariant>('primary');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cx(
      'inline-flex items-center justify-center gap-2 rounded-lg',
      'cursor-pointer px-[14px] py-[11px] text-center',
      'text-[14px] leading-[19px] font-semibold',
      buttonVariants[this.variant()],
      'disabled:cursor-not-allowed disabled:border-transparent',
      'disabled:bg-disabled disabled:text-text-muted',
      focusRing,
      this.userClass(),
    ),
  );
}
