import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BrandLockupVariant = 'auth' | 'header' | 'footer';

@Component({
  selector: 'app-brand-lockup',
  imports: [NgTemplateOutlet],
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
}
