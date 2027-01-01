import { TRANSACTIONS_MOCK } from '../../shared/mocks/transactions.mock';
import type { Transaction } from '../../shared/models/transaction';
import {
  DEFAULT_REPORT_FORMAT,
  END_BEFORE_START_MESSAGE,
  INVALID_DATE_MESSAGE,
  REPORT_FORMAT_OPTIONS,
} from './reports.models';
import {
  countReportStatuses,
  getReportFormatOption,
  monthToPeriodRange,
  validateReportRange,
} from './reports.utils';

describe('REPORT_FORMAT_OPTIONS', () => {
  it('mantem a ordem e os textos exatos', () => {
    expect(REPORT_FORMAT_OPTIONS).toEqual([
      { id: 'pdf', label: 'PDF', hint: 'Documento pronto para leitura e impressão.' },
      { id: 'xlsx', label: 'Excel', hint: 'Planilha compatível com Excel.' },
      { id: 'csv', label: 'CSV', hint: 'Arquivo de texto separado por vírgulas.' },
    ]);
  });

  it('usa pdf como formato padrao', () => {
    expect(DEFAULT_REPORT_FORMAT).toBe('pdf');
  });
});

describe('getReportFormatOption', () => {
  it.each(['pdf', 'xlsx', 'csv'] as const)('retorna a opcao %s', (id) => {
    const option = getReportFormatOption(id);
    expect(option.id).toBe(id);
    expect(option).toBe(REPORT_FORMAT_OPTIONS.find((o) => o.id === id));
  });
});

describe('monthToPeriodRange', () => {
  it.each([
    ['2026-02', '01/02/2026', '28/02/2026'],
    ['2028-02', '01/02/2028', '29/02/2028'],
    ['2000-02', '01/02/2000', '29/02/2000'],
    ['1900-02', '01/02/1900', '28/02/1900'],
    ['2026-04', '01/04/2026', '30/04/2026'],
    ['2026-12', '01/12/2026', '31/12/2026'],
    ['0001-01', '01/01/0001', '31/01/0001'],
  ])('converte %s', (key, from, to) => {
    expect(monthToPeriodRange(key)).toEqual({ from, to });
  });

  it.each(['', '2026-13', '2026-00', '2026-1', '26-12', 'abc', '0000-12', ' 2026-12', '2026-12 '])(
    'retorna null para chave invalida %j',
    (key) => {
      expect(monthToPeriodRange(key)).toBeNull();
    },
  );
});

describe('validateReportRange', () => {
  it('aceita ambas as datas validas', () => {
    expect(validateReportRange('01/12/2026', '31/12/2026')).toEqual({
      fromError: null,
      toError: null,
      rangeError: null,
      range: { from: '2026-12-01', to: '2026-12-31' },
    });
  });

  it('aceita from igual a to', () => {
    const result = validateReportRange('15/12/2026', '15/12/2026');
    expect(result.rangeError).toBeNull();
    expect(result.range).toEqual({ from: '2026-12-15', to: '2026-12-15' });
  });

  it('marca from invalida', () => {
    expect(validateReportRange('31/02/2026', '31/12/2026')).toEqual({
      fromError: INVALID_DATE_MESSAGE,
      toError: null,
      rangeError: null,
      range: null,
    });
  });

  it('marca to invalida', () => {
    expect(validateReportRange('01/12/2026', 'abc')).toEqual({
      fromError: null,
      toError: INVALID_DATE_MESSAGE,
      rangeError: null,
      range: null,
    });
  });

  it('marca ambas invalidas de forma independente', () => {
    expect(validateReportRange('1/1/2026', '2026-12-31')).toEqual({
      fromError: INVALID_DATE_MESSAGE,
      toError: INVALID_DATE_MESSAGE,
      rangeError: null,
      range: null,
    });
  });

  it('marca fim antes do inicio quando ambas validas', () => {
    expect(validateReportRange('31/12/2026', '01/12/2026')).toEqual({
      fromError: null,
      toError: null,
      rangeError: END_BEFORE_START_MESSAGE,
      range: null,
    });
  });

  it('trata vazio e so espacos como invalido', () => {
    expect(validateReportRange('', '   ')).toEqual({
      fromError: INVALID_DATE_MESSAGE,
      toError: INVALID_DATE_MESSAGE,
      rangeError: null,
      range: null,
    });
  });

  it('um campo vazio com o outro valido continua invalido', () => {
    const result = validateReportRange('', '31/12/2026');
    expect(result.fromError).toBe(INVALID_DATE_MESSAGE);
    expect(result.toError).toBeNull();
    expect(result.rangeError).toBeNull();
    expect(result.range).toBeNull();
  });

  it('nao reporta rangeError se alguma data e invalida, mesmo com ordem aparente invertida', () => {
    const result = validateReportRange('31/12/2026', '32/01/2026');
    expect(result.rangeError).toBeNull();
    expect(result.range).toBeNull();
  });

  it('ignora espacos nas pontas', () => {
    expect(validateReportRange(' 01/12/2026 ', ' 31/12/2026 ').range).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    });
  });
});

describe('countReportStatuses', () => {
  it('conta 17 aprovadas e 1 rejeitada em dez/2026', () => {
    const { range } = validateReportRange('01/12/2026', '31/12/2026');
    expect(countReportStatuses(TRANSACTIONS_MOCK, range)).toEqual({ approved: 17, rejected: 1 });
  });

  it('recorte parcial 01/12 a 20/12 (txn-10 a txn-18, todas aprovadas)', () => {
    const { range } = validateReportRange('01/12/2026', '20/12/2026');
    expect(countReportStatuses(TRANSACTIONS_MOCK, range)).toEqual({ approved: 9, rejected: 0 });
  });

  it('recorte de um dia 30/12 (txn-01 e txn-02)', () => {
    const { range } = validateReportRange('30/12/2026', '30/12/2026');
    expect(countReportStatuses(TRANSACTIONS_MOCK, range)).toEqual({ approved: 2, rejected: 0 });
  });

  it('recorte de um dia com a rejeitada 26/12 (txn-07)', () => {
    const { range } = validateReportRange('26/12/2026', '26/12/2026');
    expect(countReportStatuses(TRANSACTIONS_MOCK, range)).toEqual({ approved: 0, rejected: 1 });
  });

  it('intervalo valido sem transacoes retorna zeros', () => {
    const { range } = validateReportRange('01/01/2025', '31/01/2025');
    expect(countReportStatuses(TRANSACTIONS_MOCK, range)).toEqual({ approved: 0, rejected: 0 });
  });

  it('retorna null quando range e null', () => {
    expect(countReportStatuses(TRANSACTIONS_MOCK, null)).toBeNull();
  });

  it('nao muta o array de entrada', () => {
    const items: Transaction[] = TRANSACTIONS_MOCK.map((t) => ({ ...t }));
    const snapshot = items.map((t) => ({ ...t }));
    const frozen = Object.freeze(items);
    const { range } = validateReportRange('01/12/2026', '31/12/2026');

    countReportStatuses(frozen, range);

    expect(frozen).toEqual(snapshot);
    expect(frozen.map((t) => t.id)).toEqual(snapshot.map((t) => t.id));
  });
});
