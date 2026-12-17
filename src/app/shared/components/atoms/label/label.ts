import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { cx } from '../../../utils/cx';

export type LabelTone = 'default' | 'on-dark';

@Component({
  selector: 'app-label',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './label.html',
  styleUrl: './label.css',
  host: {
    class: 'contents',
    '[attr.for]': 'null',
    '[attr.id]': 'null',
  },
})

export class Label {
  readonly tone = input<LabelTone>('default');
  readonly htmlFor = input<string | undefined>(undefined, { alias: 'for' });
  readonly id = input<string | undefined>(undefined);
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cx(
      'block text-[12px] leading-4 font-semibold',
      this.tone() === 'on-dark' ? 'text-text-on-dark' : 'text-text-main',
      this.userClass(),
    ),
  );
}
