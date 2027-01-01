export interface UserRecord {
  readonly id: string;
  readonly fullName: string;
  readonly email: string;
  /**
   * Data de cadastro em ISO `YYYY-MM-DD`, ou `null` quando nao ha data de cadastro.
   * Nunca `Date`, para evitar desvio de fuso.
   */
  readonly createdAt: string | null;
}

/** tint = indice par; neutral = indice impar; self = usuaria atual. */
export type UserAvatarTone = 'tint' | 'neutral' | 'self';

export interface UserRow {
  readonly id: string;
  readonly displayName: string;
  readonly displayEmail: string;
  readonly initials: string;
  readonly avatarTone: UserAvatarTone;
  readonly formattedDate: string | null;
  readonly isCurrentUser: boolean;
}
