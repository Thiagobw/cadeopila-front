import type { SidebarGroup } from '../../shared/components/organisms/sidebar/sidebar';

/** Navegacao principal: somente rotas existentes em app.routes.ts. */
export const SIDEBAR_GROUPS: readonly SidebarGroup[] = [
  {
    items: [
      { label: 'Dashboard', route: '/dashboard', icon: 'chart' },
      { label: 'Usuários', route: '/usuarios', icon: 'users' },
      // Unica rota de projetos existente; apontar para a listagem quando ela for criada.
      { label: 'Projetos', route: '/projetos/novo', icon: 'folder' },
    ],
  },
];
