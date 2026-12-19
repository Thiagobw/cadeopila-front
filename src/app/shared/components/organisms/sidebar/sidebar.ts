import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { Icon, type IconName } from '../../atoms/icon/icon';
import { BrandLockup } from '../../molecules/brand-lockup/brand-lockup';
import { NavItem } from '../../molecules/nav-item/nav-item';

export interface SidebarNavItem {
  readonly label: string;
  readonly route: string;
  readonly icon: IconName;
  readonly exact?: boolean;
}

export interface SidebarGroup {
  readonly title?: string;
  readonly items: readonly SidebarNavItem[];
}

@Component({
  selector: 'app-sidebar',
  imports: [BrandLockup, Icon, NavItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  readonly workspaceName = input<string>();
  readonly workspaceSubtitle = input<string>();
  readonly groups = input.required<readonly SidebarGroup[]>();

  protected readonly visibleGroups = computed(() =>
    this.groups().filter((group) => group.items.length > 0),
  );
}