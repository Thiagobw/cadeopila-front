import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cx } from '../../../utils/cx';

function firstChar(word: string): string {
  return Array.from(word)[0] ?? '';
}

function toInitials(value: string): string {
  return Array.from(value.toUpperCase()).slice(0, 2).join('');
}

@Component({
  selector: 'app-avatar',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './avatar.html',
  styleUrl: './avatar.css',
  host: {
    class: 'contents',
  },
})
export class Avatar {
  readonly initials = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly text = computed(() => {
    const explicit = (this.initials() ?? '').trim();
    if (explicit) return toInitials(explicit);

    const words = (this.name() ?? '').split(/\s+/).filter(Boolean);
    if (words.length === 0) return '';

    const first = firstChar(words[0]);
    const last = words.length > 1 ? firstChar(words[words.length - 1]) : '';
    return toInitials(first + last);
  });

  protected readonly computedClass = computed(() =>
    cx(
      'inline-flex size-[30px] shrink-0 select-none items-center justify-center rounded-full',
      'bg-surface-tint text-[11px] leading-[14px] font-semibold text-secondary',
      this.userClass(),
    ),
  );
}
