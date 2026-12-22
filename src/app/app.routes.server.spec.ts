import { RenderMode } from '@angular/ssr';
import { serverRoutes } from './app.routes.server';

describe('serverRoutes', () => {
  const indexOf = (path: string) => serverRoutes.findIndex((route) => route.path === path);

  it('should render usuarios/:id on the client (dynamic route has no prerender params)', () => {
    const route = serverRoutes.find((r) => r.path === 'usuarios/:id');

    expect(route).toBeDefined();
    expect(route?.renderMode).toBe(RenderMode.Client);
  });

  it('should declare usuarios/:id before the catch-all', () => {
    expect(indexOf('usuarios/:id')).toBeGreaterThanOrEqual(0);
    expect(indexOf('usuarios/:id')).toBeLessThan(indexOf('**'));
  });

  it('should keep the catch-all as Prerender', () => {
    const route = serverRoutes.find((r) => r.path === '**');

    expect(route?.renderMode).toBe(RenderMode.Prerender);
  });
});
