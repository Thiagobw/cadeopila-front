import type { UserRecord } from './users.models';

export const CURRENT_USER_ID = 'usr-006';

/** Dados sinteticos, em ordem de cadastro arbitraria (nao alfabetica). */
export const USERS_MOCK: readonly UserRecord[] = [
  { id: 'usr-006', fullName: 'Camila Martins', email: 'camila@example.com', createdAt: '2025-02-01' },
  { id: 'usr-013', fullName: 'Pedro Lima', email: 'pedro@example.com', createdAt: null },
  { id: 'usr-003', fullName: 'Bianca Santos', email: 'bianca@example.com', createdAt: '2025-02-03' },
  { id: 'usr-010', fullName: 'Julia Fernandes', email: 'julia@example.com', createdAt: '2025-02-04' },
  { id: 'usr-004', fullName: 'Bruno Barbosa', email: 'bruno@example.com', createdAt: '2025-02-05' },
  { id: 'usr-008', fullName: 'Daniel Ribeiro', email: 'daniel@example.com', createdAt: '2025-02-06' },
  { id: 'usr-012', fullName: 'Lucas Gomes', email: 'lucas@example.com', createdAt: null },
  { id: 'usr-007', fullName: 'Carla Almeida', email: 'carla@example.com', createdAt: '2025-02-07' },
  { id: 'usr-001', fullName: 'Aline Barros', email: 'aline@example.com', createdAt: '2025-02-13' },
  { id: 'usr-005', fullName: 'Caio Nunes', email: 'caio@example.com', createdAt: '2025-02-08' },
  { id: 'usr-011', fullName: 'Laura Oliveira', email: 'laura@example.com', createdAt: null },
  { id: 'usr-009', fullName: 'José Silva', email: 'jose@example.com', createdAt: '2025-02-09' },
  { id: 'usr-002', fullName: 'Bia Souza', email: 'bia@example.com', createdAt: '2025-02-10' },
];
