import type {
  SidebarGroup,
  SidebarNavItem,
} from '../../shared/components/organisms/sidebar/sidebar';

/** Navegacao principal: somente rotas existentes em app.routes.ts; itens sem rota ficam desabilitados. */
export const SIDEBAR_GROUPS: readonly SidebarGroup[] = [
  {
    items: [
      { label: 'Visão geral', route: '/dashboard', icon: 'chart' },
      { label: 'Transações', route: '/transacoes', icon: 'swap' },
      { label: 'Análise de despesas', route: '/analise-despesas', icon: 'pie' },
      { label: 'Relatórios', route: '/relatorios', icon: 'docs' },
    ],
  },
  {
    title: 'Administração',
    items: [{ label: 'Usuários', route: '/usuarios', icon: 'users' }],
  },
];

export const SIDEBAR_FOOTER_ITEMS: readonly SidebarNavItem[] = [
  { label: 'Meu perfil', icon: 'user', route: '/perfil' },
  { label: 'Sair', icon: 'exit', action: 'logout' },
];

export interface MockProfile {
  readonly name: string;
}

/** Mock ate existir autenticacao. */
export const MOCK_PROFILE: MockProfile = { name: 'Camila Martins' };
