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
  users:
    'M8.25 5.5a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0ZM2 13c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5M10.5 3.5a2 2 0 0 1 0 4M12 9.8c1.2.5 2 1.6 2 3.2',
  plus: 'M3 8h10M8 3v10',
  minus: 'M3 8h10',
  chart: 'M4 4V20H20M8 15L12 10L15 12L20 5',
  wallet:
    'M19 8V6H6C5.46957 6 4.96086 6.21071 4.58579 6.58579C4.21071 6.96086 4 7.46957 4 8M4 8C4 8.53043 4.21071 9.03914 4.58579 9.41421C4.96086 9.78929 5.46957 10 6 10H20V13M4 8V17C4 17.5304 4.21071 18.0391 4.58579 18.4142C4.96086 18.7893 5.46957 19 6 19H20V16M20 13V16M20 13H15V16H20M17 14.5H17.1',
  target:
    'M20 11.5C20.0985 13.1206 19.7015 14.7329 18.8619 16.1225C18.0222 17.5122 16.7795 18.6134 15.2991 19.28C13.8186 19.9466 12.1703 20.1469 10.5732 19.8543C8.97619 19.5618 7.50596 18.7902 6.35788 17.6421C5.2098 16.494 4.43823 15.0238 4.14567 13.4268C3.85312 11.8297 4.05343 10.1814 4.71999 8.70094C5.38656 7.22045 6.48782 5.97782 7.87747 5.13815C9.26712 4.29848 10.8794 3.90151 12.5 4M16 12C16 12.7911 15.7654 13.5645 15.3259 14.2223C14.8864 14.8801 14.2616 15.3928 13.5307 15.6955C12.7998 15.9983 11.9956 16.0775 11.2196 15.9231C10.4437 15.7688 9.73098 15.3878 9.17157 14.8284C8.61216 14.269 8.2312 13.5563 8.07686 12.7804C7.92252 12.0044 8.00173 11.2002 8.30448 10.4693C8.60723 9.73836 9.11992 9.11365 9.77772 8.67412C10.4355 8.2346 11.2089 8 12 8M19 3V5L12 12M19 5H17',
} as const;

export type IconName = keyof typeof iconPaths;

// Icons authored on a 24px grid (Figma) keep their native viewBox and stroke.
const iconGrid24: ReadonlySet<IconName> = new Set<IconName>(['chart', 'wallet', 'target']);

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
  protected readonly viewBox = computed(() =>
    iconGrid24.has(this.name()) ? '0 0 24 24' : '0 0 16 16',
  );
  protected readonly strokeWidth = computed(() =>
    iconGrid24.has(this.name()) ? 1.7 : 1.4,
  );

  protected readonly computedClass = computed(() =>
    cx('shrink-0', this.userClass()),
  );
}
