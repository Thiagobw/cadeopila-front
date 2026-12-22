import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Badge } from '../../atoms/badge/badge';

@Component({
  selector: 'app-showcase-section',
  imports: [Badge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './showcase-section.html',
  styleUrl: './showcase-section.css',
})
export class ShowcaseSection {
  readonly sectionId = input.required<string>();
  readonly eyebrow = input<string | null>(null);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly badgeLabel = input<string | null>(null);

  protected readonly titleId = computed(() => `${this.sectionId()}-title`);
}
