import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Avatar } from '../../../../shared/components/atoms/avatar/avatar';
import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { focusRing } from '../../../../shared/utils/control-styles';
import type { UserAvatarTone, UserRow } from '../../users.models';

// Classes literais completas (nunca concatenadas) para o scanner do Tailwind.
// Sobrescrevem size/bg/cor do atom app-avatar via twMerge.
const AVATAR_TONE_CLASS: Record<UserAvatarTone, string> = {
  tint: 'size-[28px] bg-surface-tint',
  neutral: 'size-[28px] bg-background',
  self: 'size-[28px] bg-surface-dark text-surface',
};

const headerCell =
  'h-[32px] border-b border-neutral-trilho p-0 align-middle text-[10px] leading-[14px] font-semibold tracking-[0.09em] text-text-muted';
const bodyCell = 'h-[45px] border-b border-neutral-trilho p-0 align-middle';
const profileButton =
  'inline-flex min-h-[24px] shrink-0 cursor-pointer items-center gap-[5px] rounded-[4px] text-[11px] leading-[15px] font-semibold text-secondary ' +
  focusRing;

@Component({
  selector: 'app-users-table',
  imports: [Avatar, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users-table.html',
  styleUrl: './users-table.css',
  host: { class: 'block min-w-0' },
})
export class UsersTable {
  readonly rows = input.required<readonly UserRow[]>();
  readonly caption = input.required<string>();
  readonly emptyMessage = input<string>('Nenhum usuário encontrado.');
  readonly profileClick = output<UserRow>();

  protected readonly headerCell = headerCell;
  protected readonly bodyCell = bodyCell;
  protected readonly profileButton = profileButton;

  protected avatarClass(tone: UserAvatarTone): string {
    return AVATAR_TONE_CLASS[tone];
  }
}
