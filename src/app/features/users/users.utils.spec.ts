import type { UserRecord } from './users.models';
import {
  abbreviateName,
  buildUserRows,
  formatUserCreatedAt,
  getUserInitials,
  maskEmail,
  resolveAvatarTone,
  sortUsersByName,
} from './users.utils';

const user = (id: string, fullName: string, createdAt: string | null = null): UserRecord => ({
  id,
  fullName,
  email: `${id}@example.com`,
  createdAt,
});

describe('abbreviateName', () => {
  it('propria: nome completo', () => {
    expect(abbreviateName('Camila Martins', true)).toBe('Camila Martins');
  });
  it('propria: normaliza espacos', () => {
    expect(abbreviateName('  Camila   Martins ', true)).toBe('Camila Martins');
  });
  it('terceiros: primeiro nome + inicial do ultimo sobrenome', () => {
    expect(abbreviateName('Aline Barros', false)).toBe('Aline B.');
    expect(abbreviateName('Camila Martins', false)).toBe('Camila M.');
  });
  it('terceiros: espacos extras e minuscula', () => {
    expect(abbreviateName('  aline   barros  ', false)).toBe('aline B.');
  });
  it('terceiros: composto usa primeiro e ultimo', () => {
    expect(abbreviateName('Ana Maria Silva', false)).toBe('Ana S.');
  });
  it('nome unico sem ponto', () => {
    expect(abbreviateName('Madonna', false)).toBe('Madonna');
    expect(abbreviateName('Madonna', true)).toBe('Madonna');
  });
  it('vazio ou so espacos', () => {
    expect(abbreviateName('', false)).toBe('');
    expect(abbreviateName('   ', true)).toBe('');
  });
});

describe('maskEmail', () => {
  it('propria: completo com trim', () => {
    expect(maskEmail('  camila@example.com ', true)).toBe('camila@example.com');
  });
  it('terceiros: mascara minuscula', () => {
    expect(maskEmail('Aline@Example.com', false)).toBe('a\u2022\u2022\u2022@e\u2022\u2022\u2022');
  });
  it('terceiros: espacos', () => {
    expect(maskEmail('  bia@example.com  ', false)).toBe('b\u2022\u2022\u2022@e\u2022\u2022\u2022');
  });
  it('defensivo: sem @, vazio, partes vazias', () => {
    const fallback = '\u2022\u2022\u2022';
    expect(maskEmail('semarroba', false)).toBe(fallback);
    expect(maskEmail('', false)).toBe(fallback);
    expect(maskEmail('   ', false)).toBe(fallback);
    expect(maskEmail('@example.com', false)).toBe(fallback);
    expect(maskEmail('a@', false)).toBe(fallback);
  });
});

describe('getUserInitials', () => {
  it('padrao', () => {
    expect(getUserInitials('Bia Souza')).toBe('BS');
    expect(getUserInitials('Camila Martins')).toBe('CM');
  });
  it('unico', () => {
    expect(getUserInitials('madonna')).toBe('M');
  });
  it('composto', () => {
    expect(getUserInitials('Ana Maria Silva')).toBe('AS');
  });
  it('acentuado', () => {
    expect(getUserInitials('José Silva')).toBe('JS');
    expect(getUserInitials('Érica Lima')).toBe('EL');
    expect(getUserInitials('érica lima')).toBe('EL');
  });
  it('espacos extras', () => {
    expect(getUserInitials('  bia   souza ')).toBe('BS');
  });
  it('vazio', () => {
    expect(getUserInitials('')).toBe('');
    expect(getUserInitials('   ')).toBe('');
  });
});

describe('formatUserCreatedAt', () => {
  it('data valida', () => {
    expect(formatUserCreatedAt('2025-02-13')).toBe('13/02/2025');
  });
  it('sem desvio de fuso', () => {
    expect(formatUserCreatedAt('2025-02-01')).toBe('01/02/2025');
  });
  it('null, undefined, vazio, espacos', () => {
    expect(formatUserCreatedAt(null)).toBeNull();
    expect(formatUserCreatedAt(undefined)).toBeNull();
    expect(formatUserCreatedAt('')).toBeNull();
    expect(formatUserCreatedAt('   ')).toBeNull();
  });
  it('invalida', () => {
    expect(formatUserCreatedAt('2025-13-45')).toBeNull();
    expect(formatUserCreatedAt('abc')).toBeNull();
  });
});

describe('resolveAvatarTone', () => {
  it('self prevalece', () => {
    expect(resolveAvatarTone(0, true)).toBe('self');
    expect(resolveAvatarTone(5, true)).toBe('self');
  });
  it('par tint, impar neutral', () => {
    expect(resolveAvatarTone(0, false)).toBe('tint');
    expect(resolveAvatarTone(1, false)).toBe('neutral');
    expect(resolveAvatarTone(2, false)).toBe('tint');
  });
  it('continuo entre paginas', () => {
    expect(resolveAvatarTone(9, false)).toBe('neutral');
    expect(resolveAvatarTone(10, false)).toBe('tint');
    expect(resolveAvatarTone(11, false)).toBe('neutral');
    expect(resolveAvatarTone(12, false)).toBe('tint');
  });
  it('defensivo: negativo, fracionario, NaN, Infinity => tint', () => {
    expect(resolveAvatarTone(-1, false)).toBe('tint');
    expect(resolveAvatarTone(1.5, false)).toBe('tint');
    expect(resolveAvatarTone(Number.NaN, false)).toBe('tint');
    expect(resolveAvatarTone(Number.POSITIVE_INFINITY, false)).toBe('tint');
  });
});

describe('sortUsersByName', () => {
  it('nao muta e retorna novo array', () => {
    const input = [user('2', 'Bia'), user('1', 'Aline')];
    const snapshot = [...input];
    const out = sortUsersByName(input);
    expect(out).not.toBe(input);
    expect(input).toEqual(snapshot);
    expect(input[0]).toBe(snapshot[0]);
    expect(out.map((u) => u.fullName)).toEqual(['Aline', 'Bia']);
  });
  it('pt-BR com acentos', () => {
    const out = sortUsersByName([user('1', 'Zeca'), user('2', 'Érica'), user('3', 'Eduardo'), user('4', 'Ana')]);
    expect(out.map((u) => u.fullName)).toEqual(['Ana', 'Eduardo', 'Érica', 'Zeca']);
  });
  it('desempate por id', () => {
    const out = sortUsersByName([user('b', 'Ana'), user('a', 'Ana')]);
    expect(out.map((u) => u.id)).toEqual(['a', 'b']);
  });
});

describe('buildUserRows', () => {
  const users = [
    user('1', 'Camila Martins', '2025-02-01'),
    user('2', 'Aline Barros', null),
    user('3', 'Bia Souza', '2025-02-10'),
  ];

  it('mapeia na ordem recebida', () => {
    const rows = buildUserRows(users, '1');
    expect(rows.map((r) => r.id)).toEqual(['1', '2', '3']);
    expect(rows[0]).toEqual({
      id: '1',
      displayName: 'Camila Martins',
      displayEmail: '1@example.com',
      initials: 'CM',
      avatarTone: 'self',
      formattedDate: '01/02/2025',
      isCurrentUser: true,
    });
    expect(rows[1]).toEqual({
      id: '2',
      displayName: 'Aline B.',
      displayEmail: '2\u2022\u2022\u2022@e\u2022\u2022\u2022',
      initials: 'AB',
      avatarTone: 'neutral',
      formattedDate: null,
      isCurrentUser: false,
    });
    expect(rows[2].avatarTone).toBe('tint');
  });
  it('globalOffset desloca tons', () => {
    const rows = buildUserRows(users, 'x', 10);
    expect(rows.map((r) => r.avatarTone)).toEqual(['tint', 'neutral', 'tint']);
    const rows2 = buildUserRows(users, 'x', 11);
    expect(rows2.map((r) => r.avatarTone)).toEqual(['neutral', 'tint', 'neutral']);
  });
  it('isCurrentUser por id; ninguem se id nao existe', () => {
    expect(buildUserRows(users, 'nope').some((r) => r.isCurrentUser)).toBe(false);
    expect(buildUserRows(users, '3').map((r) => r.isCurrentUser)).toEqual([false, false, true]);
  });
  it('nao muta entrada; lista vazia', () => {
    const snapshot = JSON.stringify(users);
    buildUserRows(users, '1');
    expect(JSON.stringify(users)).toBe(snapshot);
    expect(buildUserRows([], '1')).toEqual([]);
  });
});
