import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  readonly eyebrow = input<string>();
  readonly title = input.required<string>();
  readonly description = input<string>();
  /** 'page' = introducao de pagina sem moldura propria (sem padding/borda/fundo), tipografia ampliada. */
  readonly appearance = input<'default' | 'page'>('default');
}
