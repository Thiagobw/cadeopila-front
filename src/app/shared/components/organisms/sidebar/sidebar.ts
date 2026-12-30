import {
  ChangeDetectionStrategy,
  Component, computed, input, output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Icon, type IconName } from '../../atoms/icon/icon';
import { BrandLockup } from '../../molecules/brand-lockup/brand-lockup';
import { NavItem } from '../../molecules/nav-item/nav-item';

/** Item de navegacao para uma rota (formato original, retrocompativel). */
export interface SidebarLinkItem {
  readonly label: string;
  readonly route: string;
  readonly icon: IconName;
  readonly exact?: boolean;
}

/** Item ainda indisponivel: inerte, sem navegacao; `hint` substitui o title padrao 'Em breve'. */
export interface SidebarDisabledItem {
  readonly label: string;
  readonly icon: IconName;
  readonly disabled: true;
  readonly hint?: string;
}

/** Item que dispara uma acao (nao navega); o id e emitido em `actionSelected`. */
export interface SidebarActionItem {
  readonly label: string;
  readonly icon: IconName;
  readonly action: string;
}

export type SidebarNavItem = SidebarLinkItem | SidebarDisabledItem | SidebarActionItem;

export interface SidebarGroup {
  readonly title?: string;
  readonly items: readonly SidebarNavItem[];
}

@Component({
  selector: 'app-sidebar',
  imports: [BrandLockup, Icon, NavItem, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  readonly workspaceName = input<string>();
  readonly workspaceSubtitle = input<string>();
  readonly groups = input.required<readonly SidebarGroup[]>();
  /** Itens renderizados no rodape, antes do slot `[sidebar-footer]`. */
  readonly footerItems = input<readonly SidebarNavItem[]>([]);
  /** Emite o `action` do item de acao acionado. */
  readonly actionSelected = output<string>();

  protected readonly visibleGroups = computed(() =>
    this.groups().filter((group) => group.items.length > 0),
  );

  protected routeOf(item: SidebarNavItem): string | undefined {
    return 'route' in item ? item.route : undefined;
  }

  protected exactOf(item: SidebarNavItem): boolean {
    return 'exact' in item ? (item.exact ?? false) : false;
  }

  protected isDisabled(item: SidebarNavItem): boolean {
    return 'disabled' in item && item.disabled;
  }

  protected hintOf(item: SidebarNavItem): string | undefined {
    return 'hint' in item ? item.hint : undefined;
  }

  protected onActivated(item: SidebarNavItem): void {
    if ('action' in item) this.actionSelected.emit(item.action);
  }
}
