import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Icon } from '../../../../shared/components/atoms/icon/icon';

/**
 * Faixa informativa do CPF (somente leitura). Texto estático, não é um `<input readonly>`:
 * não há valor a editar nem a enviar.
 */
@Component({
  selector: 'app-profile-cpf-strip',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-cpf-strip.html',
  styleUrl: './profile-cpf-strip.css',
  host: { class: 'block min-w-0' },
})
export class ProfileCpfStrip {
  /** CPF já mascarado (`***.***.***-NN`). */
  readonly maskedCpf = input.required<string>();
}
