import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-split-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './split-section.html',
  styleUrl: './split-section.css',
})
export class SplitSection {
  readonly sectionId = input.required<string>();
  readonly eyebrow = input<string | null>(null);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly reverse = input(false);

  protected readonly titleId = computed(() => `${this.sectionId()}-title`);
  protected readonly directionClass = computed(() =>
    this.reverse() ? 'lg:flex-row-reverse' : 'lg:flex-row',
  );
}
