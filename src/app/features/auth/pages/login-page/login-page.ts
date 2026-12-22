import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { LoginForm, LoginPayload } from '../../../../shared/components/organisms/login-form/login-form';

@Component({
  selector: 'app-login-page',
  imports: [LoginForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected onSubmitted(_payload: LoginPayload): void {
    this.errorMessage.set(null);

    // TODO(api): integrar a autenticacao quando o servico/endpoint existir.
    // Ate la, nao ha chamada nem navegacao: informamos a pendencia com honestidade.
    this.errorMessage.set(
      'A integração com a API ainda não foi concluída. Tente novamente mais tarde.',
    );
  }
}
