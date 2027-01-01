import { paginate } from '../../shared/utils/paginate';
import { CURRENT_USER_ID, USERS_MOCK } from './users.mock';
import { buildUserRows, sortUsersByName } from './users.utils';

const DOTS = '\u2022\u2022\u2022';
const masked = (l: string) => `${l}${DOTS}@e${DOTS}`;

function pageRows(page: number) {
  const result = paginate(sortUsersByName(USERS_MOCK), page, 10);
  return {
    result,
    rows: buildUserRows(result.items, CURRENT_USER_ID, (result.currentPage - 1) * result.pageSize),
  };
}

describe('USERS_MOCK', () => {
  it('13 registros com ids e e-mails unicos', () => {
    expect(USERS_MOCK.length).toBe(13);
    expect(new Set(USERS_MOCK.map((u) => u.id)).size).toBe(13);
    expect(new Set(USERS_MOCK.map((u) => u.email)).size).toBe(13);
  });
  it('e-mails sinteticos minusculos em example.com', () => {
    for (const u of USERS_MOCK) {
      expect(u.email).toBe(u.email.toLowerCase());
      expect(u.email.endsWith('@example.com')).toBe(true);
    }
  });
  it('so Camila e a usuaria atual', () => {
    const current = USERS_MOCK.filter((u) => u.id === CURRENT_USER_ID);
    expect(current.length).toBe(1);
    expect(current[0].fullName).toBe('Camila Martins');
  });
  it('array fonte nao esta em ordem alfabetica', () => {
    const names = USERS_MOCK.map((u) => u.fullName);
    expect(names).not.toEqual(sortUsersByName(USERS_MOCK).map((u) => u.fullName));
  });

  it('pagina 1: 10 linhas conforme frames', () => {
    const { result, rows } = pageRows(1);
    expect(result.totalItems).toBe(13);
    expect(result.totalPages).toBe(2);
    expect(rows.length).toBe(10);
    expect(
      rows.map((r) => [r.displayName, r.initials, r.displayEmail, r.formattedDate, r.avatarTone]),
    ).toEqual([
      ['Aline B.', 'AB', masked('a'), '13/02/2025', 'tint'],
      ['Bia S.', 'BS', masked('b'), '10/02/2025', 'neutral'],
      ['Bianca S.', 'BS', masked('b'), '03/02/2025', 'tint'],
      ['Bruno B.', 'BB', masked('b'), '05/02/2025', 'neutral'],
      ['Caio N.', 'CN', masked('c'), '08/02/2025', 'tint'],
      ['Camila Martins', 'CM', 'camila@example.com', '01/02/2025', 'self'],
      ['Carla A.', 'CA', masked('c'), '07/02/2025', 'tint'],
      ['Daniel R.', 'DR', masked('d'), '06/02/2025', 'neutral'],
      ['José S.', 'JS', masked('j'), '09/02/2025', 'tint'],
      ['Julia F.', 'JF', masked('j'), '04/02/2025', 'neutral'],
    ]);
    expect(rows[5].isCurrentUser).toBe(true);
    expect(rows.filter((r) => r.isCurrentUser).length).toBe(1);
  });

  it('pagina 2: 3 linhas, tons continuos, sem data', () => {
    const { rows } = pageRows(2);
    expect(rows.length).toBe(3);
    expect(
      rows.map((r) => [r.displayName, r.initials, r.displayEmail, r.formattedDate, r.avatarTone]),
    ).toEqual([
      ['Laura O.', 'LO', masked('l'), null, 'tint'],
      ['Lucas G.', 'LG', masked('l'), null, 'neutral'],
      ['Pedro L.', 'PL', masked('p'), null, 'tint'],
    ]);
  });
});
