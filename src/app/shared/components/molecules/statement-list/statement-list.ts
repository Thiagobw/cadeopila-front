import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface StatementRow {
  label: string;
  value: string;
}

@Component({
  selector: 'app-statement-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './statement-list.html',
  styleUrl: './statement-list.css',
  host: { class: 'block min-w-0' },
})
export class StatementList {
  readonly rows = input.required<readonly StatementRow[]>();
}
