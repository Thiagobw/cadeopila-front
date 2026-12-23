import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { Badge } from '../../shared/components/atoms/badge/badge';
import { Navbar } from '../../shared/components/organisms/navbar/navbar';
import { Sidebar } from '../../shared/components/organisms/sidebar/sidebar';
import { SIDEBAR_GROUPS } from './main-layout.config';

export interface BreadcrumbItem {
  readonly label: string;
  readonly route?: string;
}

interface LayoutRouteData {
  readonly breadcrumb: readonly BreadcrumbItem[];
  readonly environment: string | null;
}

function isBreadcrumbItem(value: unknown): value is BreadcrumbItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item['label'] === 'string' &&
    (item['route'] === undefined || typeof item['route'] === 'string')
  );
}

function readRouteData(router: Router): LayoutRouteData {
  let snapshot: ActivatedRouteSnapshot = router.routerState.snapshot.root;
  while (snapshot.firstChild) snapshot = snapshot.firstChild;

  const { breadcrumb, environment } = snapshot.data;
  return {
    breadcrumb: Array.isArray(breadcrumb) ? breadcrumb.filter(isBreadcrumbItem) : [],
    environment: typeof environment === 'string' && environment ? environment : null,
  };
}

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, Navbar, Sidebar, Badge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout {
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Containers de rolagem: `.main-layout` (<768px) e `<main>` (>=768px). */
  private readonly layoutRoot = viewChild<ElementRef<HTMLElement>>('layoutRoot');
  private readonly mainArea = viewChild<ElementRef<HTMLElement>>('mainArea');

  protected readonly sidebarGroups = SIDEBAR_GROUPS;

  /** Dados (breadcrumb/environment) da rota ativa mais profunda. */
  protected readonly routeData = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => readRouteData(this.router)),
    ),
    { requireSync: true },
  );

  constructor() {
    if (!this.isBrowser) return;
    // O scrollPositionRestoration do router so atua no window; aqui rolam os containers internos.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        for (const ref of [this.layoutRoot(), this.mainArea()]) {
          if (ref) ref.nativeElement.scrollTop = 0;
        }
      });
  }
}
