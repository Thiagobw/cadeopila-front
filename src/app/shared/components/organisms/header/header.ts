import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Badge, type BadgeVariant } from '../../atoms/badge/badge';
import { Icon } from '../../atoms/icon/icon';

export interface BreadcrumbItem {
  readonly label: string;
  readonly route?: string;
}

@Component({
  selector: 'app-header',
  imports: [RouterLink, Icon, Badge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  readonly breadcrumbs = input.required<readonly BreadcrumbItem[]>();
  readonly badgeLabel = input<string>();
  readonly badgeVariant = input<BadgeVariant>('environment');

  protected readonly visibleBadgeLabel = computed(
    () => this.badgeLabel()?.trim() || null,
  );
}