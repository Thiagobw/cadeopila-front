import {
  CATEGORY_ICONS,
  TRANSACTION_CATEGORIES,
  resolveCategoryIcon,
} from './transaction-category';

const expectedIcons = [
  ['Alimentação', 'cart'],
  ['Depósito', 'arrow-in'],
  ['Transporte', 'car'],
  ['Lazer', 'cinema'],
  ['Serviços', 'briefcase'],
  ['Moradia', 'home'],
  ['Outros', 'box'],
] as const;

describe('transaction-category', () => {
  it('tem exatamente as 7 categorias do Figma', () => {
    expect(TRANSACTION_CATEGORIES.length).toBe(7);
    expect([...TRANSACTION_CATEGORIES].sort()).toEqual(expectedIcons.map(([c]) => c).sort());
  });

  it('todas as categorias possuem ícone no mapa', () => {
    for (const category of TRANSACTION_CATEGORIES) {
      expect(CATEGORY_ICONS[category]).toBeTruthy();
    }
    expect(Object.keys(CATEGORY_ICONS).length).toBe(7);
  });

  for (const [category, icon] of expectedIcons) {
    it(`resolve "${category}" para "${icon}"`, () => {
      expect(resolveCategoryIcon(category)).toBe(icon);
    });
  }

  it('aplica trim', () => {
    expect(resolveCategoryIcon('  Lazer ')).toBe('cinema');
  });

  it('usa fallback "box" para categoria desconhecida, vazia ou só espaços', () => {
    expect(resolveCategoryIcon('Saúde')).toBe('box');
    expect(resolveCategoryIcon('')).toBe('box');
    expect(resolveCategoryIcon('   ')).toBe('box');
  });

  it('não normaliza caixa nem acentos', () => {
    expect(resolveCategoryIcon('lazer')).toBe('box');
    expect(resolveCategoryIcon('Alimentacao')).toBe('box');
  });

  it('não resolve chaves herdadas do protótipo', () => {
    for (const key of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      expect(resolveCategoryIcon(key)).toBe('box');
    }
  });
});
