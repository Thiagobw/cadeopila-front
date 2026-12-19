import {
  ChangeDetectionStrategy, Component,
  computed, input, numberAttribute,
} from '@angular/core';

import { cx } from '../../../utils/cx';

const iconPaths = {
  'arrow-right': 'M4 8h8m-3-3 3 3-3 3',
  'chevron-down': 'm4 6 4 4 4-4',
  'chevron-right': 'M6 4L10 8L6 12',
  check: 'm3.25 8 3 3 6.5-6.5',
  info: 'M8 7v4m0-6v.15M14 8a6 6 0 1 1-12 0 6 6 0 1 1 12 0Z',
  folder: 'M1.7 4H5.7L7.2 5.8H14.2V12.2H1.7Z',
} as const;

export type IconName = keyof typeof iconPaths;

@Component({
  selector: 'app-icon',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './icon.html',
  styleUrl: './icon.css',
  host: {
    class: 'contents',
  },
})

export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(16, { transform: numberAttribute });
  readonly label = input<string | undefined>(undefined);
  readonly userClass = input<string>('', { alias: 'class' });
  protected readonly path = computed(() => iconPaths[this.name()]);

  protected readonly computedClass = computed(() =>
    cx('shrink-0', this.userClass()),
  );
}
