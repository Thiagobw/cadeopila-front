import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { Badge, type BadgeVariant } from '../../atoms/badge/badge';
import { Icon, type IconName } from '../../atoms/icon/icon';

@Component({
  selector: 'app-info-aside',
  imports: [Badge, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './info-aside.html',
  styleUrl: './info-aside.css',
})
export class InfoAside {
  readonly title = input.required<string>();
  readonly eyebrow = input<string>();
  readonly icon = input<IconName>();
  readonly description = input<string>();
  readonly steps = input<readonly string[]>([]);

  // statusLabel é a legenda; badgeLabel é o texto dentro do Badge.
  readonly statusLabel = input<string>();
  readonly badgeLabel = input<string>();
  readonly badgeVariant = input<BadgeVariant>('draft');

  protected readonly visibleBadgeLabel = computed(
    () => this.badgeLabel()?.trim() || null,
  );
}