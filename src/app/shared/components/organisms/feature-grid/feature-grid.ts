import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { IconName } from '../../atoms/icon/icon';
import { FeatureCard } from '../../molecules/feature-card/feature-card';

export interface FeatureGridItem {
  icon: IconName;
  title: string;
  description: string;
  index?: string;
}

@Component({
  selector: 'app-feature-grid',
  imports: [FeatureCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './feature-grid.html',
  styleUrl: './feature-grid.css',
})
export class FeatureGrid {
  readonly sectionId = input.required<string>();
  readonly eyebrow = input<string | null>(null);
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly items = input.required<FeatureGridItem[]>();

  protected readonly titleId = computed(() => `${this.sectionId()}-title`);
}
