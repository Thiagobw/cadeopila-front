import { applyDateMaskEdit, type DateMaskEdit } from './date-mask-edit';

describe('applyDateMaskEdit', () => {
  describe('digitacao e colagem', () => {
    it.each<[string, DateMaskEdit, string, number]>([
      [
        'terceiro digito empurra o caret para depois da barra',
        { previousValue: '30', rawValue: '301', caret: 3, inputType: 'insertText' },
        '30/1',
        4,
      ],
      [
        'segundo digito sem barra pendurada',
        { previousValue: '3', rawValue: '30', caret: 2, inputType: 'insertText' },
        '30',
        2,
      ],
      [
        'letra rejeitada mantem o caret apos o ultimo digito',
        { previousValue: '30', rawValue: '30a', caret: 3, inputType: 'insertText' },
        '30',
        2,
      ],
      [
        'so letras resulta em vazio e caret 0',
        { previousValue: '', rawValue: 'abc', caret: 3, inputType: 'insertText' },
        '',
        0,
      ],
      [
        'colagem completa',
        { previousValue: '', rawValue: '30122026', caret: 8, inputType: 'insertFromPaste' },
        '30/12/2026',
        10,
      ],
      [
        'colagem com excedente e truncada',
        { previousValue: '', rawValue: '30/12/2026999', caret: 13, inputType: 'insertFromPaste' },
        '30/12/2026',
        10,
      ],
    ])('%s', (_name, edit, value, caret) => {
      expect(applyDateMaskEdit(edit)).toEqual({ value, caret });
    });
  });

  describe('Backspace', () => {
    it('no fim: "30/1" -> "30/" vira "30" com caret 2', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '30/1',
          rawValue: '30/',
          caret: 3,
          inputType: 'deleteContentBackward',
        }),
      ).toEqual({ value: '30', caret: 2 });
    });

    it('sobre a barra remove tambem o digito anterior: "30/12" -> "31/2" caret 1', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '30/12',
          rawValue: '3012',
          caret: 2,
          inputType: 'deleteContentBackward',
        }),
      ).toEqual({ value: '31/2', caret: 1 });
    });

    it('sobre digito no meio preserva o caret', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '30/12/2026',
          rawValue: '30/1/2026',
          caret: 4,
          inputType: 'deleteContentBackward',
        }),
      ).toEqual({ value: '30/12/026', caret: 4 });
    });

    it('com caret 0 nao ajusta (guarda caret > 0)', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '/12',
          rawValue: '12',
          caret: 0,
          inputType: 'deleteContentBackward',
        }),
      ).toEqual({ value: '12', caret: 0 });
    });
  });

  describe('Delete', () => {
    it('sobre a barra remove tambem o digito seguinte: "30/12" -> "30/2" caret 2', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '30/12',
          rawValue: '3012',
          caret: 2,
          inputType: 'deleteContentForward',
        }),
      ).toEqual({ value: '30/2', caret: 2 });
    });

    it('sobre digito no meio: "30/12" -> "3/12" vira "31/2" caret 1', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '30/12',
          rawValue: '3/12',
          caret: 1,
          inputType: 'deleteContentForward',
        }),
      ).toEqual({ value: '31/2', caret: 1 });
    });

    it('no fim nao ajusta', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '30/12',
          rawValue: '30/12',
          caret: 5,
          inputType: 'deleteContentForward',
        }),
      ).toEqual({ value: '30/12', caret: 5 });
    });
  });

  describe('exclusividade por inputType', () => {
    it.each<[string, string | null | undefined]>([
      ['ausente', undefined],
      ['null', null],
      ['insertText', 'insertText'],
    ])('inputType %s nao aplica ajuste sobre a barra', (_name, inputType) => {
      expect(
        applyDateMaskEdit({ previousValue: '30/12', rawValue: '3012', caret: 2, inputType }),
      ).toEqual({ value: '30/12', caret: 2 });
    });

    it('sem a chave inputType tambem nao aplica ajuste', () => {
      expect(applyDateMaskEdit({ previousValue: '30/12', rawValue: '3012', caret: 2 })).toEqual({
        value: '30/12',
        caret: 2,
      });
    });

    it('deleteContentForward nao dispara a regra do Backspace', () => {
      const result = applyDateMaskEdit({
        previousValue: '30/12',
        rawValue: '3012',
        caret: 2,
        inputType: 'deleteContentForward',
      });
      expect(result).toEqual({ value: '30/2', caret: 2 });
      expect(result).not.toEqual({ value: '31/2', caret: 1 });
    });

    it('deleteContentBackward nao dispara a regra do Delete', () => {
      const result = applyDateMaskEdit({
        previousValue: '30/12',
        rawValue: '3012',
        caret: 2,
        inputType: 'deleteContentBackward',
      });
      expect(result).toEqual({ value: '31/2', caret: 1 });
      expect(result).not.toEqual({ value: '30/2', caret: 2 });
    });
  });

  describe('casos sem ajuste', () => {
    it('selecao multipla (raw.length < previous.length - 1) so aplica a mascara', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '30/12/2026',
          rawValue: '30/2026',
          caret: 3,
          inputType: 'deleteContentBackward',
        }),
      ).toEqual({ value: '30/20/26', caret: 2 });
    });

    it('previous vazio nao ajusta e nao lanca', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '',
          rawValue: '3012',
          caret: 2,
          inputType: 'deleteContentForward',
        }),
      ).toEqual({ value: '30/12', caret: 2 });
    });

    it('previous[caret] indefinido (caret alem de previous) nao ajusta', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '30',
          rawValue: '3012',
          caret: 4,
          inputType: 'deleteContentBackward',
        }),
      ).toEqual({ value: '30/12', caret: 5 });
    });

    it('fallback sem beforeinput previo: so mascara, caret apos o 2o digito', () => {
      expect(
        applyDateMaskEdit({
          previousValue: '',
          rawValue: '3012',
          caret: 2,
          inputType: 'deleteContentBackward',
        }),
      ).toEqual({ value: '30/12', caret: 2 });
    });
  });

  describe('clamp do caret', () => {
    it('caret negativo vira 0', () => {
      expect(applyDateMaskEdit({ previousValue: '', rawValue: '3012', caret: -5 })).toEqual({
        value: '30/12',
        caret: 0,
      });
    });

    it('caret maior que raw.length vira raw.length (fim do texto)', () => {
      expect(applyDateMaskEdit({ previousValue: '', rawValue: '3012', caret: 99 })).toEqual({
        value: '30/12',
        caret: 5,
      });
    });

    it.each([-5, 0, 3, 99])('resultado fica em [0, value.length] para caret %i', (caret) => {
      const result = applyDateMaskEdit({ previousValue: '', rawValue: 'a1b2', caret });
      expect(result.caret).toBeGreaterThanOrEqual(0);
      expect(result.caret).toBeLessThanOrEqual(result.value.length);
    });
  });

  describe('pureza', () => {
    it('nao muta a entrada e e deterministico', () => {
      const edit: DateMaskEdit = Object.freeze({
        previousValue: '30/12',
        rawValue: '3012',
        caret: 2,
        inputType: 'deleteContentBackward',
      });
      const first = applyDateMaskEdit(edit);
      const second = applyDateMaskEdit(edit);
      expect(first).toEqual({ value: '31/2', caret: 1 });
      expect(second).toEqual(first);
    });
  });
});
