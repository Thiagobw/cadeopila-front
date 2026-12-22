import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { Header } from '../../../../shared/components/organisms/header/header';
import { InfoAside } from '../../../../shared/components/organisms/info-aside/info-aside';
import {
  ProjectForm,
  type ProjectPayload,
} from '../../../../shared/components/organisms/project-form/project-form';
import { InfoNotice } from '../../../../shared/components/molecules/info-notice/info-notice';
import type { SelectOption } from '../../../../shared/components/molecules/select-field/select-field';

const API_PENDING_MESSAGE =
  'A integração com a API ainda não foi concluída. Tente novamente mais tarde.';

@Component({
  selector: 'app-new-project-page',
  imports: [Header, ProjectForm, InfoAside, InfoNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './new-project-page.html',
  styleUrl: './new-project-page.css',
})
export class NewProjectPage {
  private readonly router = inject(Router);

  /**
   * PROVISORIO: o frame do Figma nao define categorias.
   * Substituir pela lista do contrato do backend quando existir.
   */
  protected readonly categoryOptions: SelectOption[] = [
    { value: 'desenvolvimento', label: 'Desenvolvimento' },
    { value: 'design', label: 'Design' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'operacoes', label: 'Operações' },
    { value: 'financeiro', label: 'Financeiro' },
    { value: 'outro', label: 'Outro' },
  ];

  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected onSubmitted(_payload: ProjectPayload): void {
    this.errorMessage.set(null);
    // TODO(api): enviar `_payload` ao servico de projetos, controlar isLoading,
    // navegar em caso de sucesso e tratar erros reais. Ate la, informar a pendencia.
    this.errorMessage.set(API_PENDING_MESSAGE);
  }

  protected onCancelled(): void {
    void this.router.navigateByUrl('/dashboard');
  }
}
