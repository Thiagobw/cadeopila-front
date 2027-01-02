import { FormControl, Validators } from '@angular/forms';

import { PROFILE_MOCK } from './profile.mock';
import { formatProfileDate, profileNameValidator } from './profile.utils';

describe('PROFILE_MOCK', () => {
  it('tem os campos calibrados ao Figma', () => {
    expect(PROFILE_MOCK).toEqual({
      id: 'a71a9b00-ff35-4801-a9cc-000000000001',
      fullName: 'Camila Martins',
      email: 'camila@example.com',
      maskedCpf: '***.***.***-01',
      createdAt: '2025-02-01',
      updatedAt: '2025-04-02',
    });
  });

  it('formata as datas em dd/mm/aaaa', () => {
    expect(formatProfileDate(PROFILE_MOCK.createdAt)).toBe('01/02/2025');
    expect(formatProfileDate(PROFILE_MOCK.updatedAt)).toBe('02/04/2025');
  });

  it('expoe somente CPF mascarado', () => {
    expect(PROFILE_MOCK.maskedCpf).toMatch(/^\*{3}\.\*{3}\.\*{3}-\d{2}$/);
    expect(PROFILE_MOCK.maskedCpf).not.toMatch(/\d{3}\.\d{3}\.\d{3}-\d{2}/);
  });

  it('tem id em formato UUID', () => {
    expect(PROFILE_MOCK.id).toMatch(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
  });

  it('tem e-mail e nome validos', () => {
    expect(Validators.email(new FormControl(PROFILE_MOCK.email))).toBeNull();
    expect(profileNameValidator(new FormControl(PROFILE_MOCK.fullName))).toBeNull();
  });
});
