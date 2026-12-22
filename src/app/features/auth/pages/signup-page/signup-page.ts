import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { SignupForm, SignupPayload } from '../../../../shared/components/organisms/signup-form/signup-form';

@Component({
  selector: 'app-signup-page',
  imports: [SignupForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './signup-page.html',
  styleUrl: './signup-page.css',
})
export class SignupPage {
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected onSubmitted(_payload: SignupPayload): void {
    this.errorMessage.set(null);

    // TODO(api): integrar o cadastro quando o servico/endpoint existir.
    // Ate la, nao ha chamada nem navegacao: informamos a pendencia com honestidade.
    this.errorMessage.set(
      'A integração com a API ainda não foi concluída. Tente novamente mais tarde.',
    );
  }
}
