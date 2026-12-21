import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

import { Icon } from '../../atoms/icon/icon';

@Component({
  selector: 'app-faq-item',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faq-item.html',
  styleUrl: './faq-item.css',
})
export class FaqItem {
  readonly itemId = input.required<string>();
  readonly question = input.required<string>();
  readonly answer = input.required<string>();
  readonly expanded = model(false);

  protected readonly buttonId = computed(() => `${this.itemId()}--button`);
  protected readonly panelId = computed(() => `${this.itemId()}--panel`);

  protected toggle(): void {
    this.expanded.update((value) => !value);
  }
}
