import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Icon } from '../../../../shared/components/atoms/icon/icon';
import type { ReportStatusCounts } from '../../reports.models';

/**
 * Resumo do conteudo do relatorio (Figma 177:1156): totais de aprovadas/rejeitadas no periodo
 * e link para o extrato.
 *
 * `counts === null` (periodo invalido/incompleto) exibe "—" (aria-hidden) com texto sr-only
 * "Indisponivel". O id do titulo (`report-content-summary-title`) e FIXO: pagina singleton.
 */
@Component({
  selector: 'app-report-content-summary',
  imports: [Icon, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './report-content-summary.html',
  styleUrl: './report-content-summary.css',
  host: { class: 'block min-w-0' },
})
export class ReportContentSummary {
  readonly counts = input<ReportStatusCounts | null>(null);
}
