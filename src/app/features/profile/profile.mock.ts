import type { UserProfile } from './profile.models';

/**
 * Perfil sintetico calibrado ao Figma `186:1669`.
 *
 * TODO(api): substituir por dado real quando a API de perfil existir.
 * O desencontro com `usr-006` de users e aceito ate a API real (D6).
 */
export const PROFILE_MOCK: UserProfile = {
  id: 'a71a9b00-ff35-4801-a9cc-000000000001',
  fullName: 'Camila Martins',
  email: 'camila@example.com',
  maskedCpf: '***.***.***-01',
  createdAt: '2025-02-01',
  updatedAt: '2025-04-02',
};
