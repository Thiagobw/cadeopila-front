import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { type ChartTone, chartToneText } from '../../../utils/chart-tone';
import { cx } from '../../../utils/cx';

const WIDTH = 76.87;
const HEIGHT = 36.9;
const TOP = 4;
const BOTTOM = 26.9;
const MID = (TOP + BOTTOM) / 2;

const num = (n: number) => String(Number(n.toFixed(2)));
const pt = (x: number, y: number) => `${num(x)},${num(y)}`;

/** Tangentes de Fritsch-Carlson (x uniforme, dx = 1): interpolacao cubica monotona. */
function monotoneTangents(ys: readonly number[]): number[] {
  const n = ys.length;
  const delta = ys.slice(1).map((y, i) => y - ys[i]);
  const m = ys.map((_, i) => {
    if (i === 0) return delta[0];
    if (i === n - 1) return delta[n - 2];
    return delta[i - 1] * delta[i] <= 0 ? 0 : (delta[i - 1] + delta[i]) / 2;
  });
  for (let k = 0; k < n - 1; k++) {
    if (delta[k] === 0) {
      m[k] = 0;
      m[k + 1] = 0;
      continue;
    }
    const a = m[k] / delta[k];
    const b = m[k + 1] / delta[k];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[k] = t * a * delta[k];
      m[k + 1] = t * b * delta[k];
    }
  }
  return m;
}

function buildPaths(values: readonly number[]): { line: string; area: string } | null {
  const data = values.filter(Number.isFinite);
  if (data.length === 0) return null;

  let line: string;
  if (data.length === 1) {
    line = `M${pt(0, MID)} L${pt(WIDTH, MID)}`;
  } else {
    const min = Math.min(...data);
    const max = Math.max(...data);
    // max - min pode estourar para Infinity; nesse caso escala por 1/2 antes de subtrair.
    const scale = Number.isFinite(max - min) ? 1 : 0.5;
    const range = max * scale - min * scale;
    const ys = data.map((v) =>
      range === 0 ? MID : BOTTOM - ((v * scale - min * scale) / range) * (BOTTOM - TOP),
    );
    const dx = WIDTH / (data.length - 1);
    const m = monotoneTangents(ys);
    line = `M${pt(0, ys[0])}`;
    for (let k = 0; k < ys.length - 1; k++) {
      const x0 = k * dx;
      const x1 = k + 1 === ys.length - 1 ? WIDTH : (k + 1) * dx;
      const step = (x1 - x0) / 3;
      line += ` C${pt(x0 + step, ys[k] + m[k] * (step / dx))} ${pt(x1 - step, ys[k + 1] - m[k + 1] * (step / dx))} ${pt(x1, ys[k + 1])}`;
    }
  }
  return { line, area: `${line} L${pt(WIDTH, HEIGHT)} L${pt(0, HEIGHT)} Z` };
}

let nextId = 0;

@Component({
  selector: 'app-sparkline',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sparkline.html',
  styleUrl: './sparkline.css',
  host: {
    class: 'contents',
    '[attr.aria-label]': 'null',
  },
})
export class Sparkline {
  readonly values = input.required<readonly number[]>();
  readonly tone = input<ChartTone>('secondary');
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly gradientId = `app-sparkline-gradient-${nextId++}`;
  protected readonly paths = computed(() => buildPaths(this.values()));
  protected readonly label = computed(() => this.ariaLabel() || null);
  protected readonly svgClass = computed(() =>
    cx('block overflow-visible w-[76.87px] h-[36.9px]', chartToneText[this.tone()], this.userClass()),
  );
}
