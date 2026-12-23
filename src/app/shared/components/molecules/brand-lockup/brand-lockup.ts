import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type BrandLockupVariant = 'auth' | 'header' | 'footer';

@Component({
  selector: 'app-brand-lockup',
  imports: [NgTemplateOutlet, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './brand-lockup.html',
  styleUrl: './brand-lockup.css',
  host: {
    class: 'inline-flex',
    '[attr.data-variant]': 'variant()',
  },
})
export class BrandLockup {
  readonly variant = input<BrandLockupVariant>('auth');
  readonly href = input<string | null>(null);

  /** Caminho interno ("/x", nao "//x"): navega via Router (SPA); o resto usa href nativo. */
  protected readonly internal = computed(() => {
    const href = this.href();
    return !!href && href.startsWith('/') && !href.startsWith('//');
  });
}
