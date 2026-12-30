import { chartToneBg, chartToneText, type ChartTone } from './chart-tone';

const tones: ChartTone[] = ['primary', 'secondary', 'accent', 'dark'];

describe('chart-tone', () => {
  it('mapeia bg para os 4 tons', () => {
    expect(chartToneBg).toEqual({
      primary: 'bg-primary',
      secondary: 'bg-secondary',
      accent: 'bg-accent',
      dark: 'bg-surface-dark',
    });
  });

  it('mapeia text para os 4 tons', () => {
    expect(chartToneText).toEqual({
      primary: 'text-primary',
      secondary: 'text-secondary',
      accent: 'text-accent',
      dark: 'text-surface-dark',
    });
  });

  it('cobre todos os tons em ambos os mapas', () => {
    for (const tone of tones) {
      expect(chartToneBg[tone]).toBeTruthy();
      expect(chartToneText[tone]).toBeTruthy();
    }
    expect(Object.keys(chartToneBg).sort()).toEqual([...tones].sort());
    expect(Object.keys(chartToneText).sort()).toEqual([...tones].sort());
  });
});
