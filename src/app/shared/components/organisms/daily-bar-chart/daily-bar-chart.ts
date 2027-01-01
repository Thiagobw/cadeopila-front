import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

import { cx } from '../../../utils/cx';
import { focusRing } from '../../../utils/control-styles';

/**
 * Um dia do grafico.
 * - `value`: numerico nao-negativo, na MESMA unidade entre todas as barras. O componente nao
 *   assume moeda; o consumidor decide centavos ou reais. `<= 0`, `NaN` ou nao finito contam como 0.
 * - `day`: numero do dia (1..31).
 * - `label` / `valueLabel`: textos acessiveis opcionais (fallback: "Dia NN" e o valor numerico).
 */
export interface DailyBarDatum {
  day: number;
  value: number;
  label?: string;
  valueLabel?: string;
}

const VIEW_WIDTH = 856;
const PLOT_HEIGHT = 98;
const MIN_HEIGHT = 2.32;
const MAX_BAR_WIDTH = 16;
const MAX_RADIUS = 4;
const AXIS_DAYS: readonly number[] = [1, 5, 10, 15, 20, 25, 31];

// Classes literais (nunca concatenadas) para o scanner do Tailwind.
const BAR_BASE = 'fill-secondary';
const BAR_ACTIVE = 'fill-primary';
const BAR_DIM = 'opacity-[.38]';

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function validValue(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Grafico de barras "Saidas por dia" (SVG puro, 1 barra por dia).
 *
 * `days` deve vir em ordem crescente; o componente nao reordena.
 * `selectedDay` e um toggle: clicar/Enter/Space num dia nao selecionado o seleciona; no dia ja
 * selecionado volta a `null` (coerente com `aria-pressed`; o consumidor deve tratar `null`).
 */
@Component({
  selector: 'app-daily-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './daily-bar-chart.html',
  styleUrl: './daily-bar-chart.css',
  host: { class: 'block w-full min-w-0' },
})
export class DailyBarChart {
  readonly days = input.required<readonly DailyBarDatum[]>();
  readonly label = input.required<string>();
  readonly highlightDay = input<number | null>(null);
  readonly selectedDay = model<number | null>(null);
  readonly emptyMessage = input<string | null>(null);

  protected readonly viewBox = `0 0 ${VIEW_WIDTH} ${PLOT_HEIGHT + 17}`;
  protected readonly gridlines = [0, 24.5, 49, 73.5, 98];
  protected readonly viewWidth = VIEW_WIDTH;

  protected readonly bars = computed(() => {
    const days = this.days();
    const n = days.length;
    if (n === 0) return [];
    const pitch = VIEW_WIDTH / n;
    const barWidth = Math.min(MAX_BAR_WIDTH, pitch * 0.58);
    const max = days.reduce((m, d) => Math.max(m, validValue(d.value) ?? 0), 0);
    const highlight = this.highlightDay();
    const selected = this.selectedDay();

    return days.map((d, i) => {
      const valid = validValue(d.value);
      const height = valid !== null && max > 0 ? Math.max(MIN_HEIGHT, (valid / max) * PLOT_HEIGHT) : MIN_HEIGHT;
      const h = round(height);
      const w = round(barWidth);
      const x = round(i * pitch + (pitch - barWidth) / 2);
      const y = round(PLOT_HEIGHT - h);
      // Raio limitado a altura e a metade da largura (w/2 truncado em milesimos, para que
      // x+r <= x+w-r mesmo apos o arredondamento): o segmento horizontal nunca volta para tras.
      const r = round(Math.min(MAX_RADIUS, h, Math.floor(Math.round(w * 1000) / 2) / 1000));
      const active = d.day === highlight || d.day === selected;
      const numeric = Number.isFinite(d.value) ? String(d.value) : '—';
      const text = `${d.label ?? `Dia ${d.day}`}: ${d.valueLabel ?? numeric}`;
      return {
        day: d.day,
        text,
        pressed: d.day === selected ? 'true' : 'false',
        groupClass: cx('cursor-pointer', focusRing),
        barClass: cx(active ? BAR_ACTIVE : BAR_BASE, valid === null && BAR_DIM),
        slotX: round(i * pitch),
        slotWidth: round(pitch),
        center: round(x + w / 2),
        path:
          `M ${x},${round(y + h)} V ${round(y + r)} A ${r} ${r} 0 0 1 ${round(x + r)},${y} ` +
          `H ${round(x + w - r)} A ${r} ${r} 0 0 1 ${round(x + w)},${round(y + r)} V ${round(y + h)} Z`,
      };
    });
  });

  protected readonly axisLabels = computed(() =>
    this.bars().filter((b) => AXIS_DAYS.includes(b.day)),
  );

  protected toggle(day: number): void {
    this.selectedDay.set(this.selectedDay() === day ? null : day);
  }

  /**
   * Enter/Space. Sempre `preventDefault()` (Space nao pode rolar a pagina). Com `event.repeat`
   * (tecla mantida pressionada) retorna sem alternar, evitando piscar a selecao.
   */
  protected press(event: Event, day: number): void {
    event.preventDefault();
    // Angular tipa $event de `keydown.enter`/`keydown.space` como `Event`; na pratica e KeyboardEvent.
    if ((event as KeyboardEvent).repeat) return;
    this.toggle(day);
  }
}
