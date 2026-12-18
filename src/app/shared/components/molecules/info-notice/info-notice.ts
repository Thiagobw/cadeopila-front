import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { Icon } from '../../atoms/icon/icon'; // ajuste para o caminho do seu Icon
import { cx } from '../../../utils/cx';

@Component({
  selector: 'app-info-notice',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './info-notice.html',
  styleUrl: './info-notice.css',
  host: {
    class: 'contents',
    '[attr.title]': 'null',
  },
})
export class InfoNotice {
  readonly title = input.required<string>();
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cx(
      'flex w-full min-w-0 items-start gap-[10px]',
      'rounded-[9px] bg-background p-3',
      'font-[family-name:Inter,system-ui,sans-serif]',
      this.userClass(),
    ),
  );
}
