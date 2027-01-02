import { ChangeDetectionStrategy, Component, output } from '@angular/core';

import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { focusRing } from '../../../../shared/utils/control-styles';

/** Cartão "Excluir cadastro". A confirmação/exclusão real depende da API. */
@Component({
  selector: 'app-profile-delete-card',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-delete-card.html',
  styleUrl: './profile-delete-card.css',
  host: { class: 'block min-w-0' },
})
export class ProfileDeleteCard {
  readonly deleteRequested = output<void>();

  protected readonly focusRing = focusRing;

  protected onDelete(): void {
    // TODO(api): excluir cadastro (com confirmação) quando houver backend.
    this.deleteRequested.emit();
  }
}
