import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  type OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { merge } from 'rxjs';

import { Button } from '../../shared/components/atoms/button/button';
import { Icon } from '../../shared/components/atoms/icon/icon';
import { Input } from '../../shared/components/atoms/input/input';
import { Label } from '../../shared/components/atoms/label/label';
import { Select } from '../../shared/components/atoms/select/select';
import { Header } from '../../shared/components/organisms/header/header';
import { TRANSACTIONS_MOCK } from '../../shared/mocks/transactions.mock';
import { applyDateMaskEdit } from '../../shared/utils/date-mask-edit';
import { ReportContentSummary } from './components/report-content-summary/report-content-summary';
import { ReportFormatSelector } from './components/report-format-selector/report-format-selector';
import { ReportPrivacyNotice } from './components/report-privacy-notice/report-privacy-notice';
import { DEFAULT_REPORT_FORMAT, type ReportFormat } from './reports.models';
import { countReportStatuses, monthToPeriodRange, validateReportRange } from './reports.utils';

const FULL_DATE_LENGTH = 10;

// TODO(api): trocar pelos meses com dados vindos do backend.
const PERIOD_OPTIONS: readonly { readonly value: string; readonly text: string }[] = [
  { value: '2026-12', text: 'Dezembro de 2026' },
];

/** Pagina Relatorios (Figma 177:1155/177:1156): periodo De/Ate, formato e resumo do conteudo. */
@Component({
  selector: 'app-reports',
  imports: [
    ReactiveFormsModule,
    Button,
    Header,
    Icon,
    Input,
    Label,
    Select,
    ReportContentSummary,
    ReportFormatSelector,
    ReportPrivacyNotice,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reports.html',
  styleUrl: './reports.css',
  host: { class: 'block' },
})
export class Reports implements OnInit {
  protected readonly periodOptions = PERIOD_OPTIONS;
  protected readonly period = signal('2026-12');
  protected readonly format = signal<ReportFormat>(DEFAULT_REPORT_FORMAT);

  protected readonly fromControl = new FormControl('', { nonNullable: true });
  protected readonly toControl = new FormControl('', { nonNullable: true });

  protected readonly fromTouched = signal(false);
  protected readonly toTouched = signal(false);

  private textBeforeInput = '';
  private readonly fromText = signal('');
  private readonly toText = signal('');

  private readonly validation = computed(() => validateReportRange(this.fromText(), this.toText()));
  private readonly range = computed(() => this.validation().range);

  protected readonly fromMessage = computed(() =>
    this.fromTouched() ? this.validation().fromError : null,
  );
  protected readonly toMessage = computed(() => {
    const v = this.validation();
    const own = this.toTouched() ? v.toError : null;
    const range = this.fromTouched() || this.toTouched() ? v.rangeError : null;
    return own ?? range;
  });

  protected readonly canDownload = computed(() => this.range() !== null);

  // TODO(api): trocar o mock por dados reais.
  protected readonly counts = computed(() => countReportStatuses(TRANSACTIONS_MOCK, this.range()));

  constructor() {
    merge(this.fromControl.valueChanges, this.toControl.valueChanges)
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.readControls());
  }

  ngOnInit(): void {
    const initial = monthToPeriodRange(this.period());
    this.fromControl.setValue(initial?.from ?? '', { emitEvent: false });
    this.toControl.setValue(initial?.to ?? '', { emitEvent: false });
    this.readControls();
  }

  /**
   * Usa o `change` nativo (que borbulha do `<select>` interno) em vez de `valueChange`: o model
   * do atom nao emite quando o valor nao muda, e reescolher o mesmo mes deve restaurar o periodo.
   */
  protected onPeriodChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    const r = monthToPeriodRange(value);
    if (!r) return;
    // TODO(api): carregar as transacoes do periodo escolhido.
    this.fromControl.setValue(r.from);
    this.toControl.setValue(r.to);
    this.fromTouched.set(false);
    this.toTouched.set(false);
    this.period.set(value);
  }

  /**
   * Guarda o texto ANTES da edicao: o `(input)` nativo do atom ja propagou o valor cru ao
   * controle quando o evento chega ao host, entao `control.value` nao serve como "anterior".
   */
  protected onBeforeInput(event: Event): void {
    this.textBeforeInput = (event.target as HTMLInputElement).value;
  }

  protected onMaskedInput(event: Event, control: FormControl<string>): void {
    const target = event.target as HTMLInputElement;
    const rawValue = target.value;
    const { value, caret } = applyDateMaskEdit({
      previousValue: this.textBeforeInput,
      rawValue,
      caret: target.selectionStart ?? rawValue.length,
      inputType: (event as InputEvent).inputType,
    });

    if (target.value !== value) {
      target.value = value;
    }
    control.setValue(value);
    target.setSelectionRange(caret, caret);

    if (value.length === FULL_DATE_LENGTH) {
      (control === this.fromControl ? this.fromTouched : this.toTouched).set(true);
    }
  }

  protected touch(field: 'from' | 'to'): void {
    (field === 'from' ? this.fromTouched : this.toTouched).set(true);
  }

  protected onDownload(): void {
    if (this.range() === null) return;
    // TODO(api): gerar o arquivo (PDF/Excel/CSV) no backend.
  }

  private readControls(): void {
    this.fromText.set(this.fromControl.value);
    this.toText.set(this.toControl.value);
  }
}
