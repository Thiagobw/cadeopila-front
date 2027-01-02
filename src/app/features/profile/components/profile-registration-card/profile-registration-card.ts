import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

import { Avatar } from '../../../../shared/components/atoms/avatar/avatar';
import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { focusRing } from '../../../../shared/utils/control-styles';
import type { UserProfile } from '../../profile.models';
import { formatProfileDate } from '../../profile.utils';

const EM_DASH = '—';
const COPIED_FEEDBACK_MS = 2000;

/** Cartão "Meu cadastro": titular, ID copiável e datas de cadastro/atualização. */
@Component({
  selector: 'app-profile-registration-card',
  imports: [Avatar, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-registration-card.html',
  styleUrl: './profile-registration-card.css',
  host: { class: 'block min-w-0' },
})
export class ProfileRegistrationCard {
  readonly profile = input.required<UserProfile>();

  protected readonly focusRing = focusRing;
  protected readonly copied = signal(false);

  protected readonly createdAt = computed(() => formatProfileDate(this.profile().createdAt) ?? EM_DASH);
  protected readonly updatedAt = computed(() => formatProfileDate(this.profile().updatedAt) ?? EM_DASH);

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTimer());
  }

  /** Copia o ID. Sem API de clipboard (SSR/navegador antigo) ou em falha, não há feedback nem exceção. */
  protected async copyId(): Promise<void> {
    const clipboard = globalThis.navigator?.clipboard;
    if (!clipboard?.writeText) return;
    try {
      await clipboard.writeText(this.profile().id);
    } catch {
      return;
    }
    this.copied.set(true);
    this.clearTimer();
    this.timer = setTimeout(() => {
      this.copied.set(false);
      this.timer = undefined;
    }, COPIED_FEEDBACK_MS);
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }
}
