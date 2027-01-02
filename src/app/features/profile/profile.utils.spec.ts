import { FormControl } from '@angular/forms';

import { formatProfileDate, profileNameValidator } from './profile.utils';

describe('profile.utils', () => {
  describe('profileNameValidator', () => {
    const run = (value: string | null) => profileNameValidator(new FormControl(value));

    it('aceita texto com conteudo, inclusive com espacos nas pontas', () => {
      expect(run('Camila Martins')).toBeNull();
      expect(run('  Camila  ')).toBeNull();
    });

    it('delega vazio ao required do form', () => {
      expect(run('')).toBeNull();
      expect(run(null)).toBeNull();
    });

    it('rejeita texto composto so de espacos', () => {
      expect(run('   ')).toEqual({ nameBlank: true });
      expect(run('\t ')).toEqual({ nameBlank: true });
    });
  });

  describe('formatProfileDate', () => {
    it('formata ISO YYYY-MM-DD como dd/mm/aaaa', () => {
      expect(formatProfileDate('2025-02-01')).toBe('01/02/2025');
      expect(formatProfileDate('2025-04-02')).toBe('02/04/2025');
    });

    it('ignora espacos nas pontas', () => {
      expect(formatProfileDate('  2025-02-01  ')).toBe('01/02/2025');
    });

    it('retorna null para ausente ou invalido', () => {
      expect(formatProfileDate(null)).toBeNull();
      expect(formatProfileDate(undefined)).toBeNull();
      expect(formatProfileDate('')).toBeNull();
      expect(formatProfileDate('   ')).toBeNull();
      expect(formatProfileDate('not-a-date')).toBeNull();
      expect(formatProfileDate('2025-02-30')).toBeNull();
      expect(formatProfileDate('2025-13-01')).toBeNull();
    });

    it('nao desloca por fuso horario', () => {
      expect(formatProfileDate('2026-01-01')).toBe('01/01/2026');
      expect(formatProfileDate('2026-12-31')).toBe('31/12/2026');
      expect(formatProfileDate('2025-02-01T23:59:59-03:00')).toBe('01/02/2025');
    });
  });
});
