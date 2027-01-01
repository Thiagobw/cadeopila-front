import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Icon } from '../../../../shared/components/atoms/icon/icon';

/**
 * Aviso de privacidade do relatorio (Figma 177:1156): o arquivo inclui valores mesmo com o
 * saldo oculto na tela. O id do titulo (`report-privacy-notice-title`) e FIXO: pagina singleton.
 */
@Component({
  selector: 'app-report-privacy-notice',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './report-privacy-notice.html',
  styleUrl: './report-privacy-notice.css',
  host: { class: 'block min-w-0' },
})
export class ReportPrivacyNotice {}
