import { ChangeDetectionStrategy, Component, model } from '@angular/core';

import { focusRing } from '../../../../shared/utils/control-styles';

/**
 * Slider de percentual (0..100) sobre o `<input type="range">` nativo, com rotulo
 * "Redução de N%" associado. O preenchimento da trilha e estilizado em
 * reduction-slider.css a partir da propriedade `--slider-value` (0..100, sem unidade).
 */
@Component({
  selector: 'app-reduction-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reduction-slider.html',
  styleUrl: './reduction-slider.css',
  host: { class: 'block min-w-0' },
})
export class ReductionSlider {
  private static nextId = 0;

  /** Percentual atual, inteiro em 0..100. */
  readonly value = model(10);

  protected readonly inputId = `reduction-slider-${ReductionSlider.nextId++}`;
  protected readonly focusRing = focusRing;

  protected onInput(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    if (Number.isNaN(raw)) return;
    this.value.set(Math.min(100, Math.max(0, raw)));
  }
}
