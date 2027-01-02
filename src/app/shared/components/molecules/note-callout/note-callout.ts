import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Icon } from '../../atoms/icon/icon';

@Component({
  selector: 'app-note-callout',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './note-callout.html',
  styleUrl: './note-callout.css',
  host: { class: 'block min-w-0' },
})
export class NoteCallout {
  // Not named `title`: it would collide with the native HTML title attribute (tooltip) on the host.
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
