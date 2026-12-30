import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { focusRing } from '../../../utils/control-styles';
import { cx } from '../../../utils/cx';
import { Avatar } from '../../atoms/avatar/avatar';
import { Icon } from '../../atoms/icon/icon';

/** Gatilho do perfil (estado fechado). Sem dropdown real: nao declara aria-haspopup/expanded. */
@Component({
  selector: 'app-profile-menu',
  imports: [Avatar, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-menu.html',
  styleUrl: './profile-menu.css',
  host: { class: 'inline-flex min-w-0 max-w-full' },
})
export class ProfileMenu {
  readonly name = input.required<string>();
  readonly initials = input<string | undefined>(undefined);
  readonly activated = output<void>();

  protected readonly buttonClass = cx(
    'flex min-w-0 cursor-pointer items-center gap-[8px] rounded-[8px] border-0 bg-transparent p-0',
    'font-[family-name:Inter,system-ui,sans-serif] text-[13px] leading-[18px]',
    'font-semibold text-text-main',
    focusRing,
  );
}
