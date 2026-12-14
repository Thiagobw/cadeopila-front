import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    // Opcional: um AuthLayoutComponent com <router-outlet /> para centralizar o card de login/cadastro
    loadComponent: () => import('../../layouts/auth-layout/auth-layout').then(m => m.AuthLayout),
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
      {
        path: 'login',
        title: 'Entrar', // Define o <title> da aba do navegador nativamente
        loadComponent: () => import('./login/login').then(m => m.Login),
      },
      {
        path: 'signup',
        title: 'Criar conta',
        loadComponent: () => import('./signup/signup').then(m => m.Signup),
      },
      {
        path: 'forgot-password',
        title: 'Recuperar senha',
        loadComponent: () => import('./forgot-password/forgot-password').then(m => m.ForgotPassword),
      }
    ]
  }
];
