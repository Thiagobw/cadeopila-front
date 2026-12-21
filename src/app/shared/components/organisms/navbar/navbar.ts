import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type NavbarAppearance = 'surface' | 'overlay';

const APPEARANCE_CLASSES: Record<NavbarAppearance, string> = {
  surface: 'navbar--surface bg-surface border-b border-border px-[34px] py-4',
  overlay:
    'navbar--overlay bg-surface-dark text-text-on-dark px-4 py-[18px] sm:px-8 lg:px-[82px]',
};

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  readonly appearance = input<NavbarAppearance>('surface');

  protected readonly classes = computed(
    () => APPEARANCE_CLASSES[this.appearance()] ?? APPEARANCE_CLASSES.surface,
  );
}
