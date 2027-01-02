import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';

import { Icon } from '../../shared/components/atoms/icon/icon';
import { Select } from '../../shared/components/atoms/select/select';
import { ShareRow } from '../../shared/components/molecules/share-row/share-row';
import { DailyBarChart } from '../../shared/components/organisms/daily-bar-chart/daily-bar-chart';
import { Header } from '../../shared/components/organisms/header/header';
import { focusRing } from '../../shared/utils/control-styles';
import { formatCurrencyBRL, formatPercent } from '../../shared/utils/format';
import { MonthResultModal } from './components/month-result-modal/month-result-modal';
import { SimulateReductionModal } from './components/simulate-reduction-modal/simulate-reduction-modal';
import { EXPENSE_ANALYSIS_MOCK } from './expense-analysis.mock';
import { buildExpenseAnalysisView } from './expense-analysis.utils';

const EM_DASH = '—';

// Classes literais completas (nunca concatenadas) para o scanner do Tailwind.
const eyeButtonClass =
  'inline-flex h-[38px] w-[43px] cursor-pointer items-center justify-center rounded-[8px] border border-secondary bg-surface p-0 text-secondary ' +
  focusRing;
const howCalculatedClass =
  'inline-flex min-h-[24px] cursor-pointer items-center gap-[5px] border-0 bg-transparent p-0 text-[13px] leading-[18px] font-semibold text-primary ' +
  focusRing;
const simulateClass =
  'inline-flex min-h-[24px] cursor-pointer items-center gap-[7px] border-0 bg-transparent p-0 text-[12px] leading-[16px] font-semibold text-secondary ' +
  focusRing;
const approvedOfDayClass =
  'inline-flex min-h-[24px] cursor-pointer items-center gap-[8px] border-0 bg-transparent p-0 text-[12px] leading-[16px] font-semibold text-secondary ' +
  focusRing;

const pad2 = (n: number) => String(n).padStart(2, '0');

@Component({
  selector: 'app-expense-analysis',
  imports: [DailyBarChart, Header, Icon, MonthResultModal, Select, ShareRow, SimulateReductionModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './expense-analysis.html',
  styleUrl: './expense-analysis.css',
  host: { class: 'block' },
})
export class ExpenseAnalysis {
  protected readonly eyeButtonClass = eyeButtonClass;
  protected readonly howCalculatedClass = howCalculatedClass;
  protected readonly simulateClass = simulateClass;
  protected readonly approvedOfDayClass = approvedOfDayClass;
  protected readonly emDash = EM_DASH;

  // TODO(api): trocar o mock pelo backend.
  private readonly data = EXPENSE_ANALYSIS_MOCK;

  protected readonly view = buildExpenseAnalysisView(this.data);
  protected readonly selectedDay = signal<number | null>(this.view.peakDay);
  protected readonly monthResultModalOpen = signal(false);
  protected readonly simulateModalOpen = signal(false);

  private readonly injector = inject(Injector);
  private readonly howCalculatedTrigger =
    viewChild<ElementRef<HTMLButtonElement>>('howCalculatedTrigger');
  private readonly simulateTrigger = viewChild<ElementRef<HTMLButtonElement>>('simulateTrigger');

  protected readonly chartLabel = 'Saídas por dia em dezembro de 2026';

  protected readonly incomeUsedText =
    this.view.incomeUsedPercent === null
      ? EM_DASH
      : formatPercent(this.view.incomeUsedPercent, { fractionDigits: 1 });
  protected readonly incomeUsedWidth =
    this.view.incomeUsedPercent === null ? 0 : Math.min(100, Math.max(0, this.view.incomeUsedPercent));
  protected readonly fixedShareText =
    this.view.fixedSharePercent === null
      ? EM_DASH
      : formatPercent(this.view.fixedSharePercent, { fractionDigits: 1 });

  protected readonly chartDays = this.view.daily.map((d) => ({
    day: d.day,
    value: d.amountCents,
    label: this.formatDay(d.day),
    valueLabel: this.brl(d.amountCents),
  }));

  protected readonly peakAmountCents = this.amountOf(this.view.peakDay);
  protected readonly peakDayShort =
    this.view.peakDay === null ? '' : `${pad2(this.view.peakDay)}/${pad2(this.data.month)}`;

  protected readonly dayOptions = computed(() => {
    const selected = this.selectedDay();
    const days = [...this.view.daysWithExpenses];
    if (selected !== null && !days.includes(selected)) days.push(selected);
    return days.sort((a, b) => a - b).map((day) => ({ value: String(day), text: this.formatDay(day) }));
  });

  protected readonly selectValue = computed(() => {
    const selected = this.selectedDay();
    return selected === null ? '' : String(selected);
  });

  protected readonly selectedTotal = computed(() => {
    const selected = this.selectedDay();
    return selected === null ? EM_DASH : this.brl(this.amountOf(selected));
  });

  protected brl(cents: number): string {
    return formatCurrencyBRL(cents / 100);
  }

  protected formatDay(day: number): string {
    return `${pad2(day)}/${pad2(this.data.month)}/${this.data.year}`;
  }

  protected onDaySelectChange(value: string | null | undefined): void {
    this.selectedDay.set(value ? Number(value) : null);
  }

  private amountOf(day: number | null): number {
    return this.view.daily.find((d) => d.day === day)?.amountCents ?? 0;
  }

  protected onToggleValues(): void {
    // TODO(api): ocultar/exibir valores
  }

  protected onHowCalculated(): void {
    this.monthResultModalOpen.set(true);
  }

  protected closeMonthResult(): void {
    this.monthResultModalOpen.set(false);
    // O <dialog> sai do DOM junto com o @if, entao o foco volta ao gatilho de forma explicita.
    afterNextRender(() => this.howCalculatedTrigger()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected onSimulate(): void {
    this.simulateModalOpen.set(true);
  }

  protected closeSimulate(): void {
    this.simulateModalOpen.set(false);
    // Mesmo motivo do modal anterior: o <dialog> sai do DOM com o @if, entao o foco volta ao gatilho.
    afterNextRender(() => this.simulateTrigger()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected onViewApprovedOfDay(): void {
    // TODO(api): listar aprovadas do dia selecionado
  }
}
