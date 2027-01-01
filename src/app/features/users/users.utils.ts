import { formatDateBR } from '../../shared/utils/format';
import type { UserAvatarTone, UserRecord, UserRow } from './users.models';

const MASK = '\u2022\u2022\u2022';
const EM_DASH = '\u2014';

function tokens(value: string): string[] {
  return value.split(/\s+/).filter(Boolean);
}

function firstChar(value: string): string {
  return Array.from(value)[0] ?? '';
}

/**
 * Propria: nome completo normalizado. Terceiros: primeiro nome + inicial maiuscula do
 * ultimo sobrenome + ponto ("Aline Barros" => "Aline B."). Nome unico => o proprio nome.
 */
export function abbreviateName(fullName: string, isCurrentUser: boolean): string {
  const parts = tokens(fullName);
  if (parts.length === 0) return '';
  if (isCurrentUser || parts.length === 1) return parts.join(' ');
  return `${parts[0]} ${firstChar(parts[parts.length - 1]).toUpperCase()}.`;
}

/**
 * Propria: e-mail completo (trim). Terceiros: "a•••@e•••" (1a letra minuscula de cada parte).
 * Entrada invalida (vazia, sem '@', parte vazia) => '•••'.
 */
export function maskEmail(email: string, isCurrentUser: boolean): string {
  const trimmed = email.trim();
  if (isCurrentUser && trimmed.length > 0) return trimmed;
  const at = trimmed.indexOf('@');
  if (at <= 0 || at === trimmed.length - 1) return MASK;
  const local = firstChar(trimmed.slice(0, at)).toLowerCase();
  const domain = firstChar(trimmed.slice(at + 1)).toLowerCase();
  return `${local}${MASK}@${domain}${MASK}`;
}

function initialOf(token: string): string {
  return firstChar(token.normalize('NFD')).toUpperCase();
}

/**
 * 1a letra do 1o nome + 1a letra do ultimo sobrenome, maiusculas e sem diacritico
 * ("Érica Lima" => "EL"). Vazio => ''.
 */
export function getUserInitials(fullName: string): string {
  const parts = tokens(fullName);
  if (parts.length === 0) return '';
  const first = initialOf(parts[0]);
  if (parts.length === 1) return first;
  return first + initialOf(parts[parts.length - 1]);
}

/** ISO `YYYY-MM-DD` => `dd/mm/aaaa`; ausente ou invalida => null. */
export function formatUserCreatedAt(isoDate: string | null | undefined): string | null {
  if (isoDate == null || isoDate.trim() === '') return null;
  const formatted = formatDateBR(isoDate.trim());
  return formatted === EM_DASH ? null : formatted;
}

/** self > par 'tint' > impar 'neutral'. Indice invalido (negativo, fracionario, NaN) => 'tint'. */
export function resolveAvatarTone(globalIndex: number, isCurrentUser: boolean): UserAvatarTone {
  if (isCurrentUser) return 'self';
  const index = Number.isInteger(globalIndex) && globalIndex >= 0 ? globalIndex : 0;
  return index % 2 === 0 ? 'tint' : 'neutral';
}

/** Novo array ordenado por nome (pt-BR), desempate por id. Nao muta a entrada. */
export function sortUsersByName(users: readonly UserRecord[]): UserRecord[] {
  return [...users].sort(
    (a, b) => a.fullName.localeCompare(b.fullName, 'pt-BR') || a.id.localeCompare(b.id),
  );
}

/**
 * Mapeia na ordem recebida (nao ordena nem pagina).
 * Fluxo esperado pela pagina: `sortUsersByName` -> `paginate` (shared) ->
 * `buildUserRows(page.items, currentUserId, (page.currentPage - 1) * page.pageSize)`,
 * o que mantem o tom do avatar continuo entre paginas.
 */
export function buildUserRows(
  users: readonly UserRecord[],
  currentUserId: string,
  globalOffset = 0,
): UserRow[] {
  return users.map((user, i) => {
    const isCurrentUser = user.id === currentUserId;
    return {
      id: user.id,
      displayName: abbreviateName(user.fullName, isCurrentUser),
      displayEmail: maskEmail(user.email, isCurrentUser),
      initials: getUserInitials(user.fullName),
      avatarTone: resolveAvatarTone(globalOffset + i, isCurrentUser),
      formattedDate: formatUserCreatedAt(user.createdAt),
      isCurrentUser,
    };
  });
}
