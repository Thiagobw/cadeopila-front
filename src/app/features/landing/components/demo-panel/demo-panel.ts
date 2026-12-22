import { ChangeDetectionStrategy, Component } from '@angular/core';

interface DemoMetric {
  readonly label: string;
  readonly value: string;
  readonly marker: string;
}

interface DemoLegendItem {
  readonly label: string;
  readonly marker: string;
}

interface DemoYAxisLabel {
  readonly label: string;
  /** Posicao vertical (%) da linha de grade correspondente dentro do grafico (viewBox 736 x 123.415). */
  readonly top: number;
}

const CHART_HEIGHT = 123.415;
const yPercent = (y: number): number => Number(((y / CHART_HEIGHT) * 100).toFixed(2));

/** Dados fictícios exibidos na demonstracao da landing page. */
const DEMO_PERIOD = 'Junho de 2025';

const DEMO_METRICS: readonly DemoMetric[] = [
  { label: 'Receitas', value: 'R$ 8.450', marker: '/images/landing/marker-receitas.svg' },
  { label: 'Despesas', value: 'R$ 5.270', marker: '/images/landing/marker-despesas.svg' },
  { label: 'Saldo do mês', value: 'R$ 3.180', marker: '/images/landing/marker-saldo.svg' },
];

const DEMO_LEGEND: readonly DemoLegendItem[] = [
  { label: 'Receitas', marker: '/images/landing/marker-receitas.svg' },
  { label: 'Despesas', marker: '/images/landing/marker-despesas.svg' },
];

// Linhas de grade do SVG: y = 7.85, 42.63, 77.41 e 112.2.
const DEMO_Y_AXIS: readonly DemoYAxisLabel[] = [
  { label: 'R$ 9 mil', top: yPercent(7.85366) },
  { label: 'R$ 6 mil', top: yPercent(42.6341) },
  { label: 'R$ 3 mil', top: yPercent(77.4146) },
  { label: 'R$ 0', top: yPercent(112.195) },
];

const DEMO_MONTHS: readonly string[] = ['Mar', 'Abr', 'Mai', 'Jun'];

const DEMO_CHART_SUMMARY =
  'Fluxo mensal de março a junho, com dados fictícios: as receitas ficam acima das despesas ' +
  'em todos os meses. Em Junho de 2025, receitas de R$ 8.450, despesas de R$ 5.270 e saldo de R$ 3.180.';

@Component({
  selector: 'app-demo-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './demo-panel.html',
  styleUrl: './demo-panel.css',
})
export class DemoPanel {
  protected readonly period = DEMO_PERIOD;
  protected readonly metrics = DEMO_METRICS;
  protected readonly legend = DEMO_LEGEND;
  protected readonly yAxis = DEMO_Y_AXIS;
  protected readonly months = DEMO_MONTHS;
  protected readonly chartSummary = DEMO_CHART_SUMMARY;
}
