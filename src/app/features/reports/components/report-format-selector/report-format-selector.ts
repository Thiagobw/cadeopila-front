import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

import {
  DEFAULT_REPORT_FORMAT,
  REPORT_FORMAT_OPTIONS,
  type ReportFormat,
} from '../../reports.models';
import { getReportFormatOption } from '../../reports.utils';

/**
 * Seletor de formato do relatorio (Figma 177:1156): tres radios nativos (PDF/Excel/CSV) e a
 * dica do formato escolhido. A navegacao por setas/Tab e a nativa dos radios (mesmo `name`).
 *
 * O id da dica (`report-format-hint`) e FIXO: a pagina de relatorios e singleton.
 */
@Component({
  selector: 'app-report-format-selector',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './report-format-selector.html',
  styleUrl: './report-format-selector.css',
  host: { class: 'block min-w-0' },
})
export class ReportFormatSelector {
  readonly format = model<ReportFormat>(DEFAULT_REPORT_FORMAT);
  /**
   * Nome do grupo de radios. O padrao serve para uma instancia por pagina; use um `name`
   * distinto se houver mais de uma.
   */
  readonly name = input<string>('report-format');

  protected readonly options = REPORT_FORMAT_OPTIONS;
  protected readonly hint = computed(() => getReportFormatOption(this.format()).hint);
}
