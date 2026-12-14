import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    title: 'Usuários',
    loadComponent: () => import('./user-list/user-list').then(m => m.UserList),
  },
  {
    path: ':id',
    title: 'Detalhes do Usuário',
    loadComponent: () => import('./user-detail/user-detail').then(m => m.UserDetail),
  },
];