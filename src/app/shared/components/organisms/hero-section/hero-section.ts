import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-hero-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero-section.html',
  styleUrl: './hero-section.css',
})
export class HeroSection {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly imageSrc = input.required<string>();
  // Alt vazio marca a imagem como decorativa.
  readonly imageAlt = input('');
  readonly eyebrow = input<string | null>(null);
}
