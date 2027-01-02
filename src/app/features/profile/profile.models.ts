/**
 * Perfil do usuario logado exibido na pagina "Meu perfil".
 */
export interface UserProfile {
  readonly id: string;
  readonly fullName: string;
  readonly email: string;
  /**
   * CPF ja mascarado (`***.***.***-NN`). A UI nunca recebe o CPF completo.
   */
  readonly maskedCpf: string;
  /**
   * Data de criacao em ISO `YYYY-MM-DD`. Nunca `Date` (evita desvio de fuso).
   */
  readonly createdAt: string;
  /**
   * Data da ultima atualizacao em ISO `YYYY-MM-DD`. Nunca `Date` (evita desvio de fuso).
   */
  readonly updatedAt: string;
}
