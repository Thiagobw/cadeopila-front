import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Icon, IconName } from '../../atoms/icon/icon';

@Component({
  selector: 'app-feature-card',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './feature-card.html',
  styleUrl: './feature-card.css',
})
export class FeatureCard {
  readonly icon = input.required<IconName>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly index = input<string | null>(null);
}
