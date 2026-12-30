import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cx } from '../../../utils/cx';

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
    const explicit = this.initials();
    if (explicit) return explicit;

    const words = (this.name() ?? '').split(/\s+/).filter(Boolean);
    if (words.length === 0) return '';

    const first = words[0].charAt(0);
    const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
    return (first + last).toUpperCase();
  });

  protected readonly computedClass = computed(() =>
    cx(
      'inline-flex size-[30px] shrink-0 select-none items-center justify-center rounded-full',
      'bg-surface-tint text-[11px] leading-[14px] font-semibold text-secondary',
      this.userClass(),
    ),
  );
}
