import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';
import { PublicLayout } from './layouts/public-layout/public-layout';

export const routes: Routes = [
  // NÍVEL 1 (100% da tela - renderizado direto no <router-outlet /> do app.html)
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  // Redirecionamentos de conveniência (opcional, caso alguém digite /login direto)
  { path: 'login', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: 'signup', redirectTo: 'auth/signup', pathMatch: 'full' },

  // Pagina publica (Landing) dentro do PublicLayout; nao redireciona mais para o dashboard.
  {
    path: '',
    pathMatch: 'full',
    component: PublicLayout,
    children: [
      {
        path: '',
        title: 'Cade o pila?',
        loadComponent: () =>
          import('./features/landing/pages/landing-page/landing-page').then((m) => m.LandingPage),
      },
    ],
  },

  // NÍVEL 2 (Shell Layout - carrega o esqueleto fixo e injeta os filhos no <main>)
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: 'dashboard',
        title: 'Visão geral',
        data: {
          breadcrumb: [
            { label: 'Início', route: '/dashboard', icon: 'home' },
            { label: 'Visão geral' },
          ],
        },
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
      },
      {
        path: 'transacoes',
        title: 'Transações',
        data: {
          breadcrumb: [
            { label: 'Início', route: '/dashboard', icon: 'home' },
            { label: 'Transações' },
          ],
        },
        loadComponent: () => import('./features/transactions/transactions').then(m => m.Transactions),
      },
      {
        path: 'analise-despesas',
        title: 'Análise de despesas',
        data: {
          breadcrumb: [
            { label: 'Início', route: '/dashboard', icon: 'home' },
            { label: 'Análise de despesas' },
          ],
        },
        loadComponent: () =>
          import('./features/expense-analysis/expense-analysis').then(m => m.ExpenseAnalysis),
      },
      {
        path: 'relatorios',
        title: 'Relatórios',
        data: {
          breadcrumb: [
            { label: 'Início', route: '/dashboard', icon: 'home' },
            { label: 'Relatórios' },
          ],
        },
        loadComponent: () => import('./features/reports/reports').then(m => m.Reports),
      },
      {
        path: 'usuarios',
        loadChildren: () => import('./features/users/users.routes').then(m => m.USERS_ROUTES),
      },
      {
        path: 'perfil',
        title: 'Meu perfil',
        data: {
          breadcrumb: [
            { label: 'Início', route: '/dashboard', icon: 'home' },
            { label: 'Meu perfil' },
          ],
        },
        loadComponent: () => import('./features/profile/profile').then(m => m.Profile),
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
