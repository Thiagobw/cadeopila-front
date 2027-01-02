import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';

import { Button } from '../../../shared/components/atoms/button/button';
import { Icon } from '../../../shared/components/atoms/icon/icon';
import { Select } from '../../../shared/components/atoms/select/select';
import { Pagination } from '../../../shared/components/molecules/pagination/pagination';
import { Header } from '../../../shared/components/organisms/header/header';
import { DEFAULT_PAGE_SIZE, paginate } from '../../../shared/utils/paginate';
import { CreateUserModal } from '../components/create-user-modal/create-user-modal';
import { UsersTable } from '../components/users-table/users-table';
import { CURRENT_USER_ID, USERS_MOCK } from '../users.mock';
import type { UserRow } from '../users.models';
import { buildUserRows, sortUsersByName } from '../users.utils';

const PAGE_SIZE_OPTIONS: readonly number[] = [10, 20, 50];

@Component({
  selector: 'app-user-list',
  imports: [Button, CreateUserModal, Header, Icon, Pagination, Select, UsersTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
  host: { class: 'block' },
})
export class UserList {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  // O gatilho e um <app-button> (host `contents`): o foco volta ao <button> real dentro dele.
  private readonly newUserTrigger = viewChild('newUserTrigger', { read: ElementRef<HTMLElement> });

  protected readonly createUserModalOpen = signal(false);

  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  // TODO(api): os usuários virão do backend.
  private readonly users = USERS_MOCK;

  protected readonly pageSize = signal(DEFAULT_PAGE_SIZE);
  protected readonly page = signal(1);

  private readonly sorted = computed(() => sortUsersByName(this.users));
  protected readonly paginated = computed(() => paginate(this.sorted(), this.page(), this.pageSize()));
  protected readonly rows = computed(() => {
    const p = this.paginated();
    return buildUserRows(p.items, CURRENT_USER_ID, (p.currentPage - 1) * p.pageSize);
  });

  protected onPageChange(page: number): void {
    this.page.set(page);
  }

  protected onPageSizeChange(event: Event): void {
    const size = Number((event.target as HTMLSelectElement).value);
    if (!PAGE_SIZE_OPTIONS.includes(size)) return;
    this.pageSize.set(size);
    this.page.set(1);
  }

  protected onImportCsv(): void {
    // TODO(api): importar usuários via CSV quando houver backend.
  }

  protected onNewUser(): void {
    this.createUserModalOpen.set(true);
  }

  protected closeCreateUser(): void {
    this.createUserModalOpen.set(false);
    // O <dialog> sai do DOM junto com o @if, entao o foco volta ao gatilho de forma explicita.
    afterNextRender(
      () => this.newUserTrigger()?.nativeElement.querySelector('button')?.focus(),
      { injector: this.injector },
    );
  }

  protected onProfile(_row: UserRow): void {
    // O botão só aparece na linha do usuário atual; perfis de terceiros dependem do backend.
    void this.router.navigate(['/perfil']);
  }
}
