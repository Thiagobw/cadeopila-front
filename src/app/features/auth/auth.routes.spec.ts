import { Route } from '@angular/router';

import { AUTH_ROUTES } from './auth.routes';
import { LoginPage } from './pages/login-page/login-page';
import { SignupPage } from './pages/signup-page/signup-page';

describe('AUTH_ROUTES', () => {
  const children = (): Route[] => AUTH_ROUTES[0].children ?? [];
  const find = (path: string) => children().find((r) => r.path === path)!;

  it('redirects the empty path to login', () => {
    expect(find('').redirectTo).toBe('login');
  });

  it('resolves login to LoginPage with the Entrar title', async () => {
    const route = find('login');
    expect(route.title).toBe('Entrar');
    expect(await (route.loadComponent as () => Promise<unknown>)()).toBe(LoginPage);
  });

  it('resolves signup to SignupPage with the Criar conta title', async () => {
    const route = find('signup');
    expect(route.title).toBe('Criar conta');
    expect(await (route.loadComponent as () => Promise<unknown>)()).toBe(SignupPage);
  });

  it('keeps forgot-password resolvable', async () => {
    const route = find('forgot-password');
    expect(route.title).toBe('Recuperar senha');
    expect(await (route.loadComponent as () => Promise<unknown>)()).toBeTruthy();
  });
});
