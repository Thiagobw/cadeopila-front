import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { FaqItem } from '../../molecules/faq-item/faq-item';

export interface FaqSectionItem {
  question: string;
  answer: string;
  expanded?: boolean;
}

@Component({
  selector: 'app-faq-section',
  imports: [FaqItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faq-section.html',
  styleUrl: './faq-section.css',
})
export class FaqSection {
  readonly sectionId = input.required<string>();
  readonly eyebrow = input<string | null>(null);
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly items = input.required<FaqSectionItem[]>();

  protected readonly titleId = computed(() => `${this.sectionId()}-title`);
}
