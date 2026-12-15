import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';

export const routes: Routes = [
  // NÍVEL 1 (100% da tela - renderizado direto no <router-outlet /> do app.html)
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  // Redirecionamentos de conveniência (opcional, caso alguém digite /login direto)
  { path: 'login', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: 'signup', redirectTo: 'auth/signup', pathMatch: 'full' },

  // NÍVEL 2 (Shell Layout - carrega o esqueleto fixo e injeta os filhos no <main>)
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        title: 'Dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
      },
      {
        path: 'usuarios',
        loadChildren: () => import('./features/users/users.routes').then(m => m.USERS_ROUTES),
      },
    ],
  },

  // Rota curinga (sempre por último)
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () => import('./shared/not-found/not-found').then((m) => m.NotFound),
  },
];
